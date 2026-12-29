drop function find_materials(uuid);

create function find_materials(target_business_id uuid) returns table (
  id uuid,
  name text,
  measure public.material_measure,
  status public.material_status,
  stock numeric,
  stock_after_purchase numeric,
  is_low boolean,
  version integer,
  low_stock_at numeric,
  average_cost numeric,
  stock_value numeric,
  packaging public.packaging_kind,
  content numeric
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
    select materials.id, materials.name, materials.measure, materials.status, totals.stock, totals.stock_after_purchase,
      totals.stock <= coalesce(materials.low_stock_at, totals.stock_after_purchase / 5, 0) as is_low,
      case when is_owner then materials.version end,
      case when is_owner then materials.low_stock_at end,
      case when is_owner then totals.average_cost end,
      case when is_owner then round(totals.stock * coalesce(totals.average_cost, 0), 6) end,
      case when is_owner then latest.packaging end,
      case when is_owner then latest.content::numeric end
    from public.materials
    join public.material_totals(target_business_id) as totals on totals.material_id = materials.id
    left join lateral (
      select lines.packaging, lines.content
      from public.purchase_lines as lines
      join public.purchases on purchases.business_id = lines.business_id and purchases.id = lines.purchase_id
      where lines.business_id = target_business_id
        and lines.material_id = materials.id
        and purchases.status <> 'undone'
      order by purchases.status, lines.removed, purchases.purchased_on desc, purchases.position desc
      limit 1
    ) as latest on true
    where materials.business_id = target_business_id
      and (is_owner or materials.status = 'active')
    order by is_low desc, materials.name_key;
end;
$$;

revoke all on function find_materials from public, anon, authenticated;
grant execute on function find_materials to authenticated;
