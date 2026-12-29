create function find_products(target_business_id uuid) returns table (
  id uuid,
  name text,
  price numeric,
  status public.product_status,
  enough_for_one boolean,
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
    with totals as materialized (select * from public.material_totals(target_business_id))
    select products.id, products.name, products.price::numeric, products.status, used.enough_for_one,
      case when is_owner then products.version end,
      case when is_owner then used.cost end,
      case when is_owner then used.materials end
    from public.products
    join lateral (
      select bool_and(totals.stock >= uses.quantity) as enough_for_one,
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

create function find_cost_rises(target_business_id uuid, target_purchase_id uuid) returns table (
  product_id uuid,
  name text,
  price numeric,
  previous_cost numeric,
  cost numeric,
  suggested_price numeric
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  perform public.require_owner_reader(target_business_id);

  return query
    with current as materialized (select * from public.material_totals(target_business_id)),
      earlier as materialized (select * from public.material_totals(target_business_id, target_purchase_id))
    select costs.id, costs.name, costs.price, costs.previous_cost, costs.cost,
      ceil((costs.price + costs.cost - costs.previous_cost) * 100) / 100
    from (
      select products.id, products.name, products.name_key, products.price::numeric as price,
        round(sum(uses.quantity * earlier.average_cost), 6) as previous_cost,
        round(sum(uses.quantity * current.average_cost), 6) as cost,
        bool_and(earlier.average_cost is not null and current.average_cost is not null) as comparable
      from public.products
      join public.product_materials as uses
        on uses.business_id = products.business_id and uses.product_id = products.id
      join current on current.material_id = uses.material_id
      join earlier on earlier.material_id = uses.material_id
      where products.business_id = target_business_id and products.status = 'active'
      group by products.id, products.name, products.name_key, products.price
    ) as costs
    where costs.comparable and costs.cost > costs.previous_cost
    order by costs.name_key;
end;
$$;

revoke all on function find_products, find_cost_rises from public, anon, authenticated;
grant execute on function find_products, find_cost_rises to authenticated;
