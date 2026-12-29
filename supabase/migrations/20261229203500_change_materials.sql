create function lock_material(target_business_id uuid, target_material_id uuid, expected_version integer)
returns public.materials
language plpgsql
set search_path = ''
as $$
declare
  target public.materials;
begin
  perform public.require_active_owner(target_business_id);

  select * into target from public.materials
  where business_id = target_business_id and id = target_material_id and status <> 'undone';

  if not found then
    raise exception 'material_not_found' using errcode = 'BQ002';
  end if;
  if target.version is distinct from expected_version then
    raise exception 'stale_version' using errcode = 'BQ011';
  end if;
  return target;
end;
$$;

create function update_material(
  target_business_id uuid,
  target_material_id uuid,
  expected_version integer,
  new_name text,
  new_low_stock_at numeric default null
) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.materials := public.lock_material(target_business_id, target_material_id, expected_version);
  taken public.materials;
begin
  select * into taken from public.materials
  where business_id = target_business_id
    and id <> target_material_id
    and status <> 'undone'
    and name_key = public.name_key(new_name);
  if found then
    raise exception 'name_taken' using errcode = 'BQ013',
      detail = jsonb_build_object('id', taken.id, 'name', taken.name, 'status', taken.status)::text;
  end if;

  update public.materials
  set name = btrim(new_name), low_stock_at = new_low_stock_at, version = version + 1
  where business_id = target_business_id and id = target_material_id;
  perform public.record_stock_change(target_business_id, 'edited',
    jsonb_build_object('name', target.name, 'low_stock_at', target.low_stock_at),
    changed_material_id => target_material_id);
  return target.version + 1;
end;
$$;

create function archive_material(target_business_id uuid, target_material_id uuid, expected_version integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.materials := public.lock_material(target_business_id, target_material_id, expected_version);
begin
  if target.status = 'archived' then
    return target.version;
  end if;
  perform public.require_unused_material(target_business_id, target_material_id);

  update public.materials set status = 'archived', version = version + 1
  where business_id = target_business_id and id = target_material_id;
  perform public.record_stock_change(target_business_id, 'archived', changed_material_id => target_material_id);
  return target.version + 1;
end;
$$;

create function restore_material(target_business_id uuid, target_material_id uuid, expected_version integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.materials := public.lock_material(target_business_id, target_material_id, expected_version);
begin
  if target.status = 'active' then
    return target.version;
  end if;

  update public.materials set status = 'active', version = version + 1
  where business_id = target_business_id and id = target_material_id;
  perform public.record_stock_change(target_business_id, 'restored', changed_material_id => target_material_id);
  return target.version + 1;
end;
$$;

revoke all on function lock_material, update_material, archive_material, restore_material
  from public, anon, authenticated;
grant execute on function update_material, archive_material, restore_material to authenticated;
