drop function find_products;

create function find_products(target_business_id uuid) returns table (
  id uuid,
  name text,
  price numeric,
  status public.product_status,
  enough_for_one boolean,
  available integer,
  version integer,
  cost numeric,
  materials jsonb
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  is_owner boolean := public.require_active_member(target_business_id) = 'owner';
begin
  return query
    with totals as materialized (
      select totals.material_id, totals.average_cost,
        greatest(totals.stock - coalesce(reserved.quantity, 0), 0) as free
      from public.material_totals(target_business_id) as totals
      left join public.reserved_materials(target_business_id) as reserved on reserved.material_id = totals.material_id
    )
    select products.id, products.name, products.price::numeric, products.status, used.available >= 1, used.available,
      case when is_owner then products.version end,
      case when is_owner then used.cost end,
      case when is_owner then used.materials end
    from public.products
    join lateral (
      select least(min(floor(totals.free / uses.quantity)), 1000000)::integer as available,
        round(sum(uses.quantity * totals.average_cost), 6) as cost,
        jsonb_agg(jsonb_build_object(
          'material_id', materials.id, 'name', materials.name, 'measure', materials.measure,
          'quantity', uses.quantity, 'cost', round(uses.quantity * totals.average_cost, 6),
          'suppliers', (
            select coalesce(jsonb_agg(distinct suppliers.name), '[]')
            from public.purchase_lines as lines
            join public.purchases on purchases.business_id = lines.business_id and purchases.id = lines.purchase_id
            join public.suppliers
              on suppliers.business_id = purchases.business_id and suppliers.id = purchases.supplier_id
            where lines.business_id = target_business_id
              and lines.material_id = materials.id
              and purchases.status = 'active'
              and not lines.removed
          )
        ) order by uses.position) as materials
      from public.product_materials as uses
      join public.materials on materials.business_id = uses.business_id and materials.id = uses.material_id
      join totals on totals.material_id = uses.material_id
      where uses.business_id = target_business_id and uses.product_id = products.id
    ) as used on true
    where products.business_id = target_business_id
      and (is_owner or products.status = 'active')
    order by products.name_key;
end;
$$;

create or replace function require_unused_material(target_business_id uuid, target_material_id uuid) returns void
language plpgsql
stable
set search_path = ''
as $$
declare
  users_of_it jsonb;
  waiting jsonb;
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

  select jsonb_agg(orders.code order by orders.number) into waiting
  from public.sold_material(target_business_id, target_material_id) as sold
  join public.orders on orders.business_id = target_business_id and orders.id = sold.order_id
  where sold.status = 'pending';
  if waiting is not null then
    raise exception 'material_reserved' using errcode = 'BQ028', detail = jsonb_build_object('orders', waiting)::text;
  end if;
end;
$$;

revoke all on function find_products from public, anon, authenticated;
grant execute on function find_products to authenticated;
