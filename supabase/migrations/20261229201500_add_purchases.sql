create function resolve_supplier(target_business_id uuid, supplier_name text) returns uuid
language plpgsql
set search_path = ''
as $$
declare
  clean_name text := nullif(btrim(supplier_name), '');
  known_id uuid;
begin
  if clean_name is null then
    return null;
  end if;

  insert into public.suppliers (business_id, name) values (target_business_id, clean_name)
  on conflict (business_id, name_key) do nothing;

  select id into known_id from public.suppliers
  where business_id = target_business_id and name_key = public.name_key(clean_name);
  return known_id;
end;
$$;

create function resolve_material(
  target_business_id uuid,
  device_id uuid,
  material_name text,
  wanted_measure public.material_measure
) returns public.materials
language plpgsql
set search_path = ''
as $$
declare
  known public.materials;
begin
  select * into known from public.materials
  where business_id = target_business_id
    and status <> 'undone'
    and (id = device_id or name_key = public.name_key(material_name))
  order by (id = device_id) is true desc
  limit 1;

  if known.id is not null then
    if known.measure <> wanted_measure then
      raise exception 'measure_mismatch' using errcode = 'BQ014',
        detail = jsonb_build_object('material_id', known.id, 'name', known.name, 'measure', known.measure)::text;
    end if;
    return known;
  end if;

  if nullif(btrim(material_name), '') is null then
    raise exception 'material_not_found' using errcode = 'BQ002';
  end if;

  if device_id is null or exists (
    select 1 from public.materials where business_id = target_business_id and id = device_id
  ) then
    device_id := gen_random_uuid();
  end if;

  insert into public.materials (business_id, id, name, measure)
  values (target_business_id, device_id, btrim(material_name), wanted_measure)
  returning * into known;
  return known;
end;
$$;

create function add_purchase(
  target_business_id uuid,
  new_purchase_id uuid,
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
  known_version integer;
  chosen record;
  line record;
  material public.materials;
  restored uuid[] := '{}';
begin
  perform public.require_active_owner(target_business_id);

  select version into known_version from public.purchases
  where business_id = target_business_id and id = new_purchase_id;
  if found then
    return known_version;
  end if;

  if jsonb_array_length(new_lines) = 0 then
    raise exception 'lines_required' using errcode = 'BQ020';
  end if;
  perform public.require_past_date(new_purchased_on);
  chosen := public.choose_rate(new_currency, new_rate_kind, custom_rate, new_purchased_on);

  insert into public.purchases
    (business_id, id, supplier_id, purchased_on, currency, rate_kind, rate, rate_on, created_by)
  values (target_business_id, new_purchase_id, public.resolve_supplier(target_business_id, supplier_name),
    new_purchased_on, new_currency, chosen.kind, chosen.rate, chosen.rate_on, auth.uid());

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
  return 1;
end;
$$;

revoke all on function resolve_supplier, resolve_material, add_purchase from public, anon, authenticated;
grant execute on function add_purchase to authenticated;
