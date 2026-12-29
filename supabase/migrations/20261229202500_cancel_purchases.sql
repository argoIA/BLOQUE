create function close_purchase(
  target_business_id uuid,
  target_purchase_id uuid,
  new_status public.movement_status
) returns void
language plpgsql
set search_path = ''
as $$
begin
  update public.purchases set status = new_status, version = version + 1
  where business_id = target_business_id and id = target_purchase_id;

  perform public.require_stock(target_business_id, lines.material_id)
  from public.purchase_lines as lines
  where lines.business_id = target_business_id and lines.purchase_id = target_purchase_id;
end;
$$;

create function cancel_purchase(target_business_id uuid, target_purchase_id uuid, expected_version integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  before jsonb;
begin
  perform public.lock_purchase(target_business_id, target_purchase_id, expected_version);
  before := public.purchase_snapshot(target_business_id, target_purchase_id);
  perform public.close_purchase(target_business_id, target_purchase_id, 'cancelled');
  perform public.record_stock_change(target_business_id, 'cancelled', before,
    changed_purchase_id => target_purchase_id);
  return expected_version + 1;
end;
$$;

create function require_unused_material(target_business_id uuid, target_material_id uuid) returns void
language plpgsql
stable
set search_path = ''
as $$
declare
  users_of_it jsonb;
begin
  select jsonb_agg(jsonb_build_object('product_id', products.id, 'name', products.name) order by products.name)
  into users_of_it
  from public.product_materials
  join public.products
    on products.business_id = product_materials.business_id and products.id = product_materials.product_id
  where product_materials.business_id = target_business_id
    and product_materials.material_id = target_material_id
    and products.status = 'active';

  if users_of_it is not null then
    raise exception 'material_in_use' using errcode = 'BQ015',
      detail = jsonb_build_object('material_id', target_material_id, 'products', users_of_it)::text;
  end if;
end;
$$;

create function undo_new_purchase(target_business_id uuid, target_purchase_id uuid, created jsonb) returns void
language plpgsql
set search_path = ''
as $$
declare
  born_here uuid;
  restored_here uuid;
begin
  perform public.close_purchase(target_business_id, target_purchase_id, 'undone');

  for born_here in
    select lines.material_id from public.purchase_lines as lines
    where lines.business_id = target_business_id
      and lines.purchase_id = target_purchase_id
      and not exists (
        select 1 from public.purchase_lines as others
        join public.purchases on purchases.business_id = others.business_id and purchases.id = others.purchase_id
        where others.business_id = lines.business_id
          and others.material_id = lines.material_id
          and purchases.status <> 'undone'
      )
  loop
    perform public.require_unused_material(target_business_id, born_here);
    update public.materials set status = 'undone', version = version + 1
    where business_id = target_business_id and id = born_here;
  end loop;

  for restored_here in
    select materials.id from public.materials
    where materials.business_id = target_business_id
      and materials.status = 'active'
      and created -> 'restored_materials' ? materials.id::text
      and not exists (
        select 1 from public.purchase_lines as others
        join public.purchases on purchases.business_id = others.business_id and purchases.id = others.purchase_id
        where others.business_id = target_business_id
          and others.material_id = materials.id
          and purchases.status = 'active'
          and purchases.position > (
            select undone.position from public.purchases as undone
            where undone.business_id = target_business_id and undone.id = target_purchase_id
          )
      )
  loop
    perform public.require_unused_material(target_business_id, restored_here);
    update public.materials set status = 'archived', version = version + 1
    where business_id = target_business_id and id = restored_here;
  end loop;
end;
$$;

create function undo_purchase(target_business_id uuid, target_purchase_id uuid, expected_version integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  last_change public.stock_changes;
  before jsonb;
begin
  perform public.lock_purchase(target_business_id, target_purchase_id, expected_version);
  before := public.purchase_snapshot(target_business_id, target_purchase_id);

  select * into last_change from public.stock_changes
  where business_id = target_business_id and purchase_id = target_purchase_id
  order by id desc limit 1;

  if last_change.action = 'created' then
    perform public.undo_new_purchase(target_business_id, target_purchase_id, last_change.before);
  elsif last_change.action = 'corrected' then
    perform public.write_purchase(target_business_id, target_purchase_id, last_change.before);
  else
    raise exception 'nothing_to_undo' using errcode = 'BQ019';
  end if;

  perform public.record_stock_change(target_business_id, 'undone', before,
    changed_purchase_id => target_purchase_id);
  return expected_version + 1;
end;
$$;

revoke all on function close_purchase, cancel_purchase, require_unused_material, undo_new_purchase, undo_purchase
  from public, anon, authenticated;
grant execute on function cancel_purchase, undo_purchase to authenticated;
