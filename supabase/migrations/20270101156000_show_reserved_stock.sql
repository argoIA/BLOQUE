drop function find_materials(uuid);

create function find_materials(target_business_id uuid) returns table (
  id uuid,
  name text,
  measure public.material_measure,
  status public.material_status,
  stock numeric,
  stock_after_purchase numeric,
  is_low boolean,
  reserved numeric,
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
      coalesce(reserved.quantity, 0),
      case when is_owner then materials.version end,
      case when is_owner then materials.low_stock_at end,
      case when is_owner then totals.average_cost end,
      case when is_owner then round(totals.stock * coalesce(totals.average_cost, 0), 6) end,
      case when is_owner then latest.packaging end,
      case when is_owner then latest.content::numeric end
    from public.materials
    join public.material_totals(target_business_id) as totals on totals.material_id = materials.id
    left join public.reserved_materials(target_business_id) as reserved on reserved.material_id = materials.id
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

drop function find_material_movements;

create function find_material_movements(target_business_id uuid, target_material_id uuid) returns table (
  kind text,
  id uuid,
  moved_on date,
  status public.movement_status,
  version integer,
  quantity numeric,
  unit_cost numeric,
  movement_value numeric,
  packaging public.packaging_kind,
  content numeric,
  packages numeric,
  price numeric,
  currency public.currency_code,
  rate_kind public.rate_kind,
  rate numeric,
  supplier_id uuid,
  supplier_name text,
  reason public.stock_out_reason,
  note text,
  first_name text,
  last_name text,
  created_at timestamptz,
  last_change jsonb,
  client_name text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  perform public.require_owner_reader(target_business_id);
  if not exists (
    select 1 from public.materials
    where business_id = target_business_id and id = target_material_id and status <> 'undone'
  ) then
    raise exception 'material_not_found' using errcode = 'BQ002';
  end if;

  return query
    select moves.kind, moves.id, moves.moved_on, moves.status, moves.version, moves.quantity,
      moves.unit_cost, round(moves.quantity * moves.unit_cost, 6), moves.packaging, moves.content, moves.packages,
      moves.price, moves.currency, moves.rate_kind, moves.rate, moves.supplier_id, moves.supplier_name,
      moves.reason, moves.note, users.first_name, users.last_name, moves.created_at,
      public.find_last_change(target_business_id, moves.purchase_id, moves.stock_out_id), moves.client_name
    from (
      select 'purchase' as kind, purchases.id, purchases.id as purchase_id, null::uuid as stock_out_id,
        purchases.purchased_on as moved_on, 1 as turn, purchases.position,
        case when lines.removed then 'cancelled' else purchases.status end as status,
        purchases.version, lines.packages * lines.content as quantity,
        round(public.price_in_usd(lines.price, purchases.rate) / lines.content, 12) as unit_cost,
        lines.packaging, lines.content::numeric, lines.packages::numeric, lines.price::numeric,
        purchases.currency, purchases.rate_kind, purchases.rate::numeric, purchases.supplier_id,
        suppliers.name as supplier_name, null::public.stock_out_reason as reason, null as note,
        purchases.created_by, purchases.created_at, null as client_name
      from public.purchase_lines as lines
      join public.purchases on purchases.business_id = lines.business_id and purchases.id = lines.purchase_id
      left join public.suppliers
        on suppliers.business_id = purchases.business_id and suppliers.id = purchases.supplier_id
      where lines.business_id = target_business_id
        and lines.material_id = target_material_id
        and purchases.status <> 'undone'
      union all
      select 'stock_out', stock_outs.id, null, stock_outs.id, stock_outs.taken_on, 2, stock_outs.position,
        stock_outs.status, stock_outs.version, stock_outs.quantity, history.average_cost,
        null, null, null, null, null, null, null, null, null, stock_outs.reason, stock_outs.note,
        stock_outs.created_by, stock_outs.created_at, null
      from public.stock_outs
      left join public.material_history(target_business_id, target_material_id) as history
        on history.stock_out_id = stock_outs.id
      where stock_outs.business_id = target_business_id
        and stock_outs.material_id = target_material_id
        and stock_outs.status <> 'undone'
      union all
      select 'order', orders.id, null, null, orders.delivered_on, 3, orders.number, 'active', orders.version,
        sold.quantity, history.average_cost, null, null, null, null, null, null, null, null, null, null, orders.code,
        delivery.happened_by, delivery.happened_at, clients.name
      from public.sold_material(target_business_id, target_material_id) as sold
      join public.orders on orders.business_id = target_business_id and orders.id = sold.order_id
      join public.clients on clients.business_id = orders.business_id and clients.id = orders.client_id
      join public.order_events as delivery
        on delivery.business_id = orders.business_id and delivery.order_id = orders.id and delivery.kind = 'delivered'
      left join public.material_history(target_business_id, target_material_id) as history
        on history.stock_out_id = orders.id
      where sold.status = 'delivered' and sold.quantity > 0
    ) as moves
    join public.users on users.id = moves.created_by
    order by moves.moved_on desc, moves.turn desc, moves.position desc;
end;
$$;

create function find_reservations(target_business_id uuid, target_material_id uuid) returns table (
  order_id uuid,
  code text,
  client_name text,
  created_on date,
  quantity numeric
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
    select orders.id, orders.code, clients.name, (orders.created_at at time zone 'America/Caracas')::date, sold.quantity
    from public.sold_material(target_business_id, target_material_id) as sold
    join public.orders on orders.business_id = target_business_id and orders.id = sold.order_id
    join public.clients on clients.business_id = orders.business_id and clients.id = orders.client_id
    where sold.status = 'pending'
    order by orders.number;
end;
$$;

revoke all on function find_material_movements, find_reservations from public, anon, authenticated;
grant execute on function find_material_movements, find_reservations to authenticated;
