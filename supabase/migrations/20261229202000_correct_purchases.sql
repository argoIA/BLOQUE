create function lock_purchase(target_business_id uuid, target_purchase_id uuid, expected_version integer)
returns public.purchases
language plpgsql
set search_path = ''
as $$
declare
  target public.purchases;
begin
  perform public.require_active_owner(target_business_id);

  select * into target from public.purchases
  where business_id = target_business_id and id = target_purchase_id and status <> 'undone';

  if not found then
    raise exception 'purchase_not_found' using errcode = 'BQ002';
  end if;
  if target.version is distinct from expected_version then
    raise exception 'stale_version' using errcode = 'BQ011';
  end if;
  if target.status = 'cancelled' then
    raise exception 'already_cancelled' using errcode = 'BQ012';
  end if;
  return target;
end;
$$;

create function purchase_snapshot(target_business_id uuid, target_purchase_id uuid) returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'supplier_id', purchases.supplier_id,
    'supplier_name', suppliers.name,
    'purchased_on', purchases.purchased_on,
    'currency', purchases.currency,
    'rate_kind', purchases.rate_kind,
    'rate', purchases.rate,
    'rate_on', purchases.rate_on,
    'lines', (
      select jsonb_agg(jsonb_build_object(
        'material_id', lines.material_id, 'packaging', lines.packaging, 'content', lines.content,
        'packages', lines.packages, 'price', lines.price, 'removed', lines.removed
      ) order by lines.position)
      from public.purchase_lines as lines
      where lines.business_id = purchases.business_id and lines.purchase_id = purchases.id
    )
  )
  from public.purchases
  left join public.suppliers
    on suppliers.business_id = purchases.business_id and suppliers.id = purchases.supplier_id
  where purchases.business_id = target_business_id and purchases.id = target_purchase_id;
$$;

create function write_purchase(target_business_id uuid, target_purchase_id uuid, content jsonb) returns void
language plpgsql
set search_path = ''
as $$
declare
  line record;
begin
  update public.purchases
  set supplier_id = (content ->> 'supplier_id')::uuid,
    purchased_on = (content ->> 'purchased_on')::date,
    currency = (content ->> 'currency')::public.currency_code,
    rate_kind = (content ->> 'rate_kind')::public.rate_kind,
    rate = (content ->> 'rate')::numeric,
    rate_on = (content ->> 'rate_on')::date,
    version = version + 1
  where business_id = target_business_id and id = target_purchase_id;

  update public.purchase_lines set removed = true
  where business_id = target_business_id and purchase_id = target_purchase_id;

  for line in
    select * from jsonb_to_recordset(content -> 'lines') as item(
      material_id uuid, packaging public.packaging_kind, content numeric, packages numeric, price numeric,
      removed boolean
    )
  loop
    update public.purchase_lines
    set packaging = line.packaging, content = line.content, packages = line.packages, price = line.price,
      removed = coalesce(line.removed, false)
    where business_id = target_business_id
      and purchase_id = target_purchase_id
      and material_id = line.material_id;
    if not found then
      raise exception 'material_not_found' using errcode = 'BQ002';
    end if;
  end loop;

  perform public.require_stock(target_business_id, lines.material_id)
  from public.purchase_lines as lines
  where lines.business_id = target_business_id and lines.purchase_id = target_purchase_id;
end;
$$;

create function correct_purchase(
  target_business_id uuid,
  target_purchase_id uuid,
  expected_version integer,
  new_purchased_on date,
  new_currency public.currency_code,
  new_lines jsonb,
  supplier_name text default null,
  new_rate_kind public.rate_kind default null,
  custom_rate numeric default null
) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.purchases;
  before jsonb;
  chosen record;
begin
  target := public.lock_purchase(target_business_id, target_purchase_id, expected_version);
  before := public.purchase_snapshot(target_business_id, target_purchase_id);

  if jsonb_array_length(new_lines) = 0 then
    raise exception 'lines_required' using errcode = 'BQ020';
  end if;
  if (select count(*) <> count(distinct item ->> 'material_id') from jsonb_array_elements(new_lines) as item) then
    raise exception 'repeated_material' using errcode = 'BQ021';
  end if;
  perform public.require_past_date(new_purchased_on);

  if new_currency = 'VES' and new_rate_kind <> 'custom' and new_rate_kind = target.rate_kind
    and new_purchased_on = target.purchased_on
  then
    select target.rate_kind as kind, target.rate as rate, target.rate_on as rate_on into chosen;
  else
    chosen := public.choose_rate(new_currency, new_rate_kind, custom_rate, new_purchased_on);
  end if;

  perform public.write_purchase(target_business_id, target_purchase_id, jsonb_build_object(
    'supplier_id', public.resolve_supplier(target_business_id, supplier_name),
    'purchased_on', new_purchased_on,
    'currency', new_currency,
    'rate_kind', chosen.kind,
    'rate', chosen.rate,
    'rate_on', chosen.rate_on,
    'lines', (select jsonb_agg(item - 'removed') from jsonb_array_elements(new_lines) as item)
  ));
  perform public.record_stock_change(target_business_id, 'corrected', before,
    changed_purchase_id => target_purchase_id);
  return target.version + 1;
end;
$$;

revoke all on function lock_purchase, purchase_snapshot, write_purchase, correct_purchase
  from public, anon, authenticated;
grant execute on function correct_purchase to authenticated;
