create function find_price_history(
  target_business_id uuid,
  target_supplier_id uuid default null,
  target_material_id uuid default null
) returns table (
  supplier_id uuid,
  supplier_name text,
  material_id uuid,
  material_name text,
  measure public.material_measure,
  purchase_id uuid,
  purchased_on date,
  unit_cost numeric,
  previous_unit_cost numeric,
  is_latest boolean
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
    select prices.supplier_id, suppliers.name, prices.material_id, materials.name, materials.measure,
      prices.purchase_id, prices.purchased_on, prices.unit_cost,
      lag(prices.unit_cost) over by_date,
      lead(prices.purchase_id) over by_date is null
    from (
      select purchases.supplier_id, lines.material_id, purchases.id as purchase_id, purchases.purchased_on,
        purchases.position, round(lines.price / coalesce(purchases.rate, 1) / lines.content, 12) as unit_cost
      from public.purchase_lines as lines
      join public.purchases on purchases.business_id = lines.business_id and purchases.id = lines.purchase_id
      where lines.business_id = target_business_id
        and purchases.status = 'active'
        and not lines.removed
        and purchases.supplier_id is not null
        and purchases.supplier_id = coalesce(target_supplier_id, purchases.supplier_id)
        and lines.material_id = coalesce(target_material_id, lines.material_id)
    ) as prices
    join public.suppliers on suppliers.business_id = target_business_id and suppliers.id = prices.supplier_id
    join public.materials on materials.business_id = target_business_id and materials.id = prices.material_id
    window by_date as (
      partition by prices.supplier_id, prices.material_id order by prices.purchased_on, prices.position
    )
    order by materials.name_key, suppliers.name_key, prices.purchased_on desc, prices.position desc;
end;
$$;

create function find_suppliers(target_business_id uuid) returns table (
  id uuid,
  name text,
  last_purchased_on date,
  last_currency public.currency_code,
  last_rate_kind public.rate_kind,
  materials jsonb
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
    select suppliers.id, suppliers.name, latest.purchased_on, latest.currency, latest.rate_kind,
      coalesce(bought.materials, '[]')
    from public.suppliers
    join lateral (
      select purchases.purchased_on, purchases.currency, purchases.rate_kind
      from public.purchases
      where purchases.business_id = target_business_id
        and purchases.supplier_id = suppliers.id
        and purchases.status = 'active'
      order by purchases.purchased_on desc, purchases.position desc
      limit 1
    ) as latest on true
    left join lateral (
      select jsonb_agg(jsonb_build_object(
        'material_id', lines.material_id, 'name', lines.name, 'measure', lines.measure,
        'packaging', lines.packaging, 'content', lines.content, 'price_usd', lines.price_usd
      ) order by lines.name_key) as materials
      from (
        select distinct on (lines.material_id) lines.material_id, materials.name, materials.name_key,
          materials.measure, lines.packaging, lines.content,
          round(lines.price / coalesce(purchases.rate, 1), 6) as price_usd
        from public.purchase_lines as lines
        join public.purchases on purchases.business_id = lines.business_id and purchases.id = lines.purchase_id
        join public.materials on materials.business_id = lines.business_id and materials.id = lines.material_id
        where lines.business_id = target_business_id
          and purchases.supplier_id = suppliers.id
          and purchases.status = 'active'
          and materials.status = 'active'
          and not lines.removed
        order by lines.material_id, purchases.purchased_on desc, purchases.position desc
      ) as lines
    ) as bought on true
    where suppliers.business_id = target_business_id
    order by suppliers.name_key;
end;
$$;

revoke all on function find_price_history, find_suppliers from public, anon, authenticated;
grant execute on function find_price_history, find_suppliers to authenticated;
