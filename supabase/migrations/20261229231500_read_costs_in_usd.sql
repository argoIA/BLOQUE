create or replace function find_material_movements(target_business_id uuid, target_material_id uuid) returns table (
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
  last_change jsonb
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
      public.find_last_change(target_business_id, moves.purchase_id, moves.stock_out_id)
    from (
      select 'purchase' as kind, purchases.id, purchases.id as purchase_id, null::uuid as stock_out_id,
        purchases.purchased_on as moved_on, 1 as turn, purchases.position,
        case when lines.removed then 'cancelled' else purchases.status end as status,
        purchases.version, lines.packages * lines.content as quantity,
        round(public.price_in_usd(lines.price, purchases.rate) / lines.content, 12) as unit_cost,
        lines.packaging, lines.content::numeric, lines.packages::numeric, lines.price::numeric,
        purchases.currency, purchases.rate_kind, purchases.rate::numeric, purchases.supplier_id,
        suppliers.name as supplier_name, null::public.stock_out_reason as reason, null as note,
        purchases.created_by, purchases.created_at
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
        stock_outs.created_by, stock_outs.created_at
      from public.stock_outs
      left join public.material_history(target_business_id, target_material_id) as history
        on history.stock_out_id = stock_outs.id
      where stock_outs.business_id = target_business_id
        and stock_outs.material_id = target_material_id
        and stock_outs.status <> 'undone'
    ) as moves
    join public.users on users.id = moves.created_by
    order by moves.moved_on desc, moves.turn desc, moves.position desc;
end;
$$;

create or replace function find_price_history(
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
        purchases.position, round(public.price_in_usd(lines.price, purchases.rate) / lines.content, 12) as unit_cost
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
