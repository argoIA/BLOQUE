drop function find_price_history(uuid, uuid, uuid);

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
  is_latest boolean,
  packaging public.packaging_kind,
  content numeric,
  packages numeric,
  price numeric,
  currency public.currency_code,
  rate numeric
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
      lead(prices.purchase_id) over by_date is null,
      prices.packaging, prices.content::numeric, prices.packages::numeric, prices.price::numeric, prices.currency,
      prices.rate::numeric
    from (
      select purchases.supplier_id, lines.material_id, purchases.id as purchase_id, purchases.purchased_on,
        purchases.position, round(public.price_in_usd(lines.price, purchases.rate) / lines.content, 12) as unit_cost,
        lines.packaging, lines.content, lines.packages, lines.price, purchases.currency, purchases.rate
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

revoke all on function find_price_history from public, anon, authenticated;
grant execute on function find_price_history to authenticated;
