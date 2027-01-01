create or replace function material_history(
  target_business_id uuid,
  target_material_id uuid,
  ignored_purchase_id uuid default null
) returns table (
  purchase_id uuid,
  stock_out_id uuid,
  moved_on date,
  quantity numeric,
  unit_cost numeric,
  balance numeric,
  average_cost numeric
)
language plpgsql
stable
set search_path = ''
as $$
#variable_conflict use_column
declare
  kept numeric;
begin
  balance := 0;

  for purchase_id, stock_out_id, moved_on, quantity, unit_cost in
    select moves.purchase_id, moves.stock_out_id, moves.moved_on, moves.quantity, moves.unit_cost
    from (
      select purchases.id as purchase_id, null::uuid as stock_out_id, purchases.purchased_on as moved_on,
        1 as turn, purchases.position,
        lines.packages * lines.content as quantity,
        round(public.price_in_usd(lines.price, purchases.rate) / lines.content, 12) as unit_cost
      from public.purchase_lines as lines
      join public.purchases on purchases.business_id = lines.business_id and purchases.id = lines.purchase_id
      where lines.business_id = target_business_id
        and lines.material_id = target_material_id
        and not lines.removed
        and purchases.status = 'active'
        and purchases.id is distinct from ignored_purchase_id
      union all
      select null, stock_outs.id, stock_outs.taken_on, 2, stock_outs.position, -stock_outs.quantity, null
      from public.stock_outs
      where stock_outs.business_id = target_business_id
        and stock_outs.material_id = target_material_id
        and stock_outs.status = 'active'
      union all
      select null, sold.order_id, sold.delivered_on, 3, sold.number, -sold.quantity, null
      from public.sold_material(target_business_id, target_material_id) as sold
      where sold.status = 'delivered' and sold.quantity > 0
    ) as moves
    order by moves.moved_on, moves.turn, moves.position
  loop
    if purchase_id is not null then
      kept := greatest(balance, 0);
      average_cost := round((kept * coalesce(average_cost, 0) + quantity * unit_cost) / (kept + quantity), 12);
    end if;
    balance := balance + quantity;
    return next;
  end loop;
end;
$$;

create function sold_material(target_business_id uuid, target_material_id uuid) returns table (
  order_id uuid,
  number integer,
  status public.order_status,
  delivered_on date,
  quantity numeric
)
language sql
stable
set search_path = ''
as $$
  select orders.id, orders.number, orders.status, orders.delivered_on,
    sum(uses.quantity * coalesce(lines.delivered, lines.quantity::integer))
  from public.order_line_materials as uses
  join public.order_lines as lines
    on lines.business_id = uses.business_id and lines.order_id = uses.order_id and lines.product_id = uses.product_id
  join public.orders on orders.business_id = uses.business_id and orders.id = uses.order_id
  where uses.business_id = target_business_id
    and uses.material_id = target_material_id
    and orders.status <> 'cancelled'
  group by orders.id, orders.number, orders.status, orders.delivered_on;
$$;

create function reserved_materials(target_business_id uuid, ignored_order_id uuid default null)
returns table (material_id uuid, quantity numeric)
language sql
stable
set search_path = ''
as $$
  select uses.material_id, sum(uses.quantity * lines.quantity)
  from public.orders
  join public.order_lines as lines on lines.business_id = orders.business_id and lines.order_id = orders.id
  join public.order_line_materials as uses
    on uses.business_id = lines.business_id and uses.order_id = lines.order_id and uses.product_id = lines.product_id
  where orders.business_id = target_business_id
    and orders.status = 'pending'
    and orders.id is distinct from ignored_order_id
  group by uses.material_id;
$$;

create function require_order_stock(target_business_id uuid, target_order_id uuid, is_delivery boolean) returns void
language plpgsql
stable
set search_path = ''
as $$
declare
  short jsonb;
begin
  with needs as (
    select lines.product_id, lines.position, uses.material_id, uses.quantity as each,
      uses.quantity * coalesce(lines.delivered, lines.quantity::integer) as needed
    from public.order_lines as lines
    join public.order_line_materials as uses
      on uses.business_id = lines.business_id and uses.order_id = lines.order_id and uses.product_id = lines.product_id
    where lines.business_id = target_business_id and lines.order_id = target_order_id
  ), free as materialized (
    select needed.material_id, needed.quantity as needed, coalesce(stock.balance, 0)
      - case when is_delivery then 0 else coalesce(reserved.quantity, 0) end as quantity
    from (select material_id, sum(needs.needed) as quantity from needs group by material_id) as needed
    left join lateral (
      select sum(history.quantity) as balance
      from public.material_history(target_business_id, needed.material_id) as history
    ) as stock on true
    left join public.reserved_materials(target_business_id, target_order_id) as reserved
      on reserved.material_id = needed.material_id
  )
  select jsonb_agg(jsonb_build_object('product_id', products.id, 'name', products.name, 'max', lines.max)
    order by lines.position)
  into short
  from (
    select needs.product_id, needs.position,
      greatest(min(floor((free.quantity - free.needed + needs.needed) / needs.each)), 0) as max
    from needs
    join free on free.material_id = needs.material_id
    where free.needed > free.quantity and needs.needed > 0
    group by needs.product_id, needs.position
  ) as lines
  join public.products on products.business_id = target_business_id and products.id = lines.product_id;

  if short is not null then
    raise exception 'not_enough_for_order' using errcode = 'BQ024', detail = jsonb_build_object('lines', short)::text;
  end if;
end;
$$;

revoke all on function sold_material, reserved_materials, require_order_stock from public, anon, authenticated;
