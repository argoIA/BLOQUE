create or replace function archive_product(target_business_id uuid, target_product_id uuid, expected_version integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.products := public.lock_product(target_business_id, target_product_id, expected_version);
begin
  if target.status = 'archived' then
    return target.version;
  end if;

  update public.products set status = 'archived', version = version + 1
  where business_id = target_business_id and id = target_product_id;
  perform public.record_product_change(target_business_id, target_product_id, 'archived');
  return target.version + 1;
end;
$$;

create or replace function restore_product(target_business_id uuid, target_product_id uuid, expected_version integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.products := public.lock_product(target_business_id, target_product_id, expected_version);
begin
  if target.status = 'active' then
    return target.version;
  end if;
  perform public.require_active_materials(target_business_id, target_product_id);

  update public.products set status = 'active', version = version + 1
  where business_id = target_business_id and id = target_product_id;
  perform public.record_product_change(target_business_id, target_product_id, 'restored');
  return target.version + 1;
end;
$$;
