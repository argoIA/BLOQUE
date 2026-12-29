create function lock_product(target_business_id uuid, target_product_id uuid, expected_version integer)
returns public.products
language plpgsql
set search_path = ''
as $$
declare
  target public.products;
begin
  perform public.require_active_owner(target_business_id);

  select * into target from public.products
  where business_id = target_business_id and id = target_product_id;

  if not found then
    raise exception 'product_not_found' using errcode = 'BQ002';
  end if;
  if target.version is distinct from expected_version then
    raise exception 'stale_version' using errcode = 'BQ011';
  end if;
  return target;
end;
$$;

create function require_free_product_name(target_business_id uuid, target_product_id uuid, new_name text)
returns void
language plpgsql
stable
set search_path = ''
as $$
declare
  taken public.products;
begin
  select * into taken from public.products
  where business_id = target_business_id
    and id <> target_product_id
    and name_key = public.name_key(new_name);
  if found then
    raise exception 'name_taken' using errcode = 'BQ013',
      detail = jsonb_build_object('id', taken.id, 'name', taken.name, 'status', taken.status)::text;
  end if;
end;
$$;

create function require_active_materials(target_business_id uuid, target_product_id uuid) returns void
language plpgsql
stable
set search_path = ''
as $$
declare
  archived jsonb;
begin
  select jsonb_agg(jsonb_build_object('material_id', materials.id, 'name', materials.name) order by materials.name)
  into archived
  from public.product_materials
  join public.materials
    on materials.business_id = product_materials.business_id and materials.id = product_materials.material_id
  where product_materials.business_id = target_business_id
    and product_materials.product_id = target_product_id
    and materials.status <> 'active';

  if archived is not null then
    raise exception 'material_archived' using errcode = 'BQ016',
      detail = jsonb_build_object('materials', archived)::text;
  end if;
end;
$$;

create function write_product_materials(target_business_id uuid, target_product_id uuid, new_materials jsonb)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if jsonb_array_length(new_materials) = 0 then
    raise exception 'lines_required' using errcode = 'BQ020';
  end if;
  if (select count(*) <> count(distinct item ->> 'material_id') from jsonb_array_elements(new_materials) as item) then
    raise exception 'repeated_material' using errcode = 'BQ021';
  end if;
  if exists (
    select 1 from jsonb_to_recordset(new_materials) as item(material_id uuid)
    where not exists (
      select 1 from public.materials
      where materials.business_id = target_business_id
        and materials.id = item.material_id
        and materials.status <> 'undone'
    )
  ) then
    raise exception 'material_not_found' using errcode = 'BQ002';
  end if;

  delete from public.product_materials
  where business_id = target_business_id and product_id = target_product_id;

  insert into public.product_materials (business_id, product_id, material_id, quantity, position)
  select target_business_id, target_product_id, item.material_id, item.quantity, item.turn
  from rows from (jsonb_to_recordset(new_materials) as (material_id uuid, quantity numeric))
    with ordinality as item(material_id, quantity, turn);

  perform public.require_active_materials(target_business_id, target_product_id);
end;
$$;

create function create_product(
  target_business_id uuid,
  new_product_id uuid,
  new_name text,
  new_price numeric,
  new_materials jsonb
) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  known_version integer;
begin
  perform public.require_active_owner(target_business_id);

  select version into known_version from public.products
  where business_id = target_business_id and id = new_product_id;
  if found then
    return known_version;
  end if;

  perform public.require_free_product_name(target_business_id, new_product_id, new_name);
  insert into public.products (business_id, id, name, price)
  values (target_business_id, new_product_id, btrim(new_name), new_price);
  perform public.write_product_materials(target_business_id, new_product_id, new_materials);
  return 1;
end;
$$;

create function update_product(
  target_business_id uuid,
  target_product_id uuid,
  expected_version integer,
  new_name text,
  new_price numeric,
  new_materials jsonb
) returns integer
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.lock_product(target_business_id, target_product_id, expected_version);
  perform public.require_free_product_name(target_business_id, target_product_id, new_name);

  update public.products set name = btrim(new_name), price = new_price, version = version + 1
  where business_id = target_business_id and id = target_product_id;
  perform public.write_product_materials(target_business_id, target_product_id, new_materials);
  return expected_version + 1;
end;
$$;

revoke all on function lock_product, require_free_product_name, require_active_materials, write_product_materials,
  create_product, update_product from public, anon, authenticated;
grant execute on function create_product, update_product to authenticated;
