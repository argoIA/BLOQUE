alter table purchases add column created_with jsonb not null;
alter table stock_outs add column created_with jsonb not null;

create function require_same_request(known jsonb, sent jsonb) returns void
language plpgsql
immutable
set search_path = ''
as $$
begin
  if known <> sent then
    raise exception 'id_reused' using errcode = 'BQ022';
  end if;
end;
$$;

create function purchase_receipt(target_business_id uuid, target_purchase_id uuid) returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('version', purchases.version, 'materials', (
    select jsonb_agg(jsonb_build_object('sent_id', sent.line ->> 'material_id', 'id', lines.material_id)
      order by sent.turn)
    from jsonb_array_elements(purchases.created_with -> 'lines') with ordinality as sent(line, turn)
    join public.purchase_lines as lines
      on lines.business_id = purchases.business_id
      and lines.purchase_id = purchases.id
      and lines.position = sent.turn
  ))
  from public.purchases
  where purchases.business_id = target_business_id and purchases.id = target_purchase_id;
$$;

drop function add_purchase;

create function add_purchase(
  target_business_id uuid,
  new_purchase_id uuid,
  new_purchased_on date,
  new_currency public.currency_code,
  new_lines jsonb,
  supplier_name text default null,
  new_rate_kind public.rate_kind default null,
  custom_rate numeric default null
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  known public.purchases;
  request jsonb := jsonb_build_object('purchased_on', new_purchased_on, 'currency', new_currency,
    'lines', new_lines, 'supplier', supplier_name, 'rate_kind', new_rate_kind, 'rate', custom_rate);
  chosen record;
  line record;
  material public.materials;
  restored uuid[] := '{}';
begin
  perform public.require_active_owner(target_business_id);

  select * into known from public.purchases
  where business_id = target_business_id and id = new_purchase_id;
  if found then
    perform public.require_same_request(known.created_with, request);
    return public.purchase_receipt(target_business_id, new_purchase_id);
  end if;

  if jsonb_array_length(new_lines) = 0 then
    raise exception 'lines_required' using errcode = 'BQ020';
  end if;
  perform public.require_past_date(new_purchased_on);
  chosen := public.choose_rate(new_currency, new_rate_kind, custom_rate, new_purchased_on);

  insert into public.purchases
    (business_id, id, supplier_id, purchased_on, currency, rate_kind, rate, rate_on, created_by, created_with)
  values (target_business_id, new_purchase_id, public.resolve_supplier(target_business_id, supplier_name),
    new_purchased_on, new_currency, chosen.kind, chosen.rate, chosen.rate_on, auth.uid(), request);

  for line in
    select * from rows from (jsonb_to_recordset(new_lines) as (
      material_id uuid, name text, measure public.material_measure,
      packaging public.packaging_kind, content numeric, packages numeric, price numeric
    )) with ordinality as item(material_id, name, measure, packaging, content, packages, price, turn)
  loop
    material := public.resolve_material(target_business_id, line.material_id, line.name, line.measure);

    if material.status = 'archived' then
      update public.materials set status = 'active', version = version + 1
      where business_id = target_business_id and id = material.id;
      restored := restored || material.id;
    end if;

    insert into public.purchase_lines
      (business_id, purchase_id, material_id, packaging, content, packages, price, position)
    values (target_business_id, new_purchase_id, material.id, line.packaging, line.content, line.packages,
      line.price, line.turn)
    on conflict do nothing;
    if not found then
      raise exception 'repeated_material' using errcode = 'BQ021';
    end if;
  end loop;

  perform public.record_stock_change(target_business_id, 'created',
    jsonb_build_object('restored_materials', restored), changed_purchase_id => new_purchase_id);
  return public.purchase_receipt(target_business_id, new_purchase_id);
end;
$$;

create or replace function take_out_stock(
  target_business_id uuid,
  new_stock_out_id uuid,
  target_material_id uuid,
  new_quantity numeric,
  new_reason public.stock_out_reason,
  new_note text default null,
  new_taken_on date default null
) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  known public.stock_outs;
  request jsonb := jsonb_build_object('material_id', target_material_id, 'quantity', new_quantity,
    'reason', new_reason, 'note', new_note, 'taken_on', new_taken_on);
  material_state public.material_status;
  day date := coalesce(new_taken_on, public.venezuela_today());
begin
  perform public.require_active_owner(target_business_id);

  select * into known from public.stock_outs
  where business_id = target_business_id and id = new_stock_out_id;
  if found then
    perform public.require_same_request(known.created_with, request);
    return known.version;
  end if;

  select status into material_state from public.materials
  where business_id = target_business_id and id = target_material_id and status <> 'undone';
  if not found then
    raise exception 'material_not_found' using errcode = 'BQ002';
  end if;
  if material_state = 'archived' then
    raise exception 'material_archived' using errcode = 'BQ016';
  end if;
  perform public.require_past_date(day);

  insert into public.stock_outs
    (business_id, id, material_id, taken_on, quantity, reason, note, created_by, created_with)
  values (target_business_id, new_stock_out_id, target_material_id, day, new_quantity, new_reason,
    nullif(btrim(new_note), ''), auth.uid(), request);
  perform public.require_stock(target_business_id, target_material_id, new_quantity);
  perform public.record_stock_change(target_business_id, 'created', changed_stock_out_id => new_stock_out_id);
  return 1;
end;
$$;

revoke all on function require_same_request, purchase_receipt, add_purchase from public, anon, authenticated;
grant execute on function add_purchase to authenticated;
