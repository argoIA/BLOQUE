create function require_owner_reader(target_business_id uuid) returns void
language plpgsql
stable
set search_path = ''
as $$
begin
  if public.require_active_member(target_business_id) <> 'owner' then
    raise exception 'owner_required' using errcode = 'BQ003';
  end if;
end;
$$;

create function find_materials(target_business_id uuid) returns table (
  id uuid,
  name text,
  measure public.material_measure,
  status public.material_status,
  stock numeric,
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
    select materials.id, materials.name, materials.measure, materials.status, totals.stock,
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

create function find_last_change(
  target_business_id uuid,
  target_purchase_id uuid,
  target_stock_out_id uuid
) returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('action', kept.action, 'changed_at', kept.changed_at, 'before', kept.before,
    'first_name', users.first_name, 'last_name', users.last_name)
  from (
    select changes.*, lead(changes.action) over (order by changes.id) as next_action
    from public.stock_changes as changes
    where changes.business_id = target_business_id
      and (changes.purchase_id = target_purchase_id or changes.stock_out_id = target_stock_out_id)
  ) as kept
  join public.users on users.id = kept.changed_by
  where kept.action in ('corrected', 'cancelled') and kept.next_action is distinct from 'undone'
  order by kept.id desc
  limit 1;
$$;

revoke all on function require_owner_reader, find_materials, find_last_change from public, anon, authenticated;
grant execute on function find_materials to authenticated;
