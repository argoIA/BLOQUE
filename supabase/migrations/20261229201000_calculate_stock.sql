create function venezuela_today() returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'America/Caracas')::date;
$$;

create function require_past_date(moved_on date) returns void
language plpgsql
stable
set search_path = ''
as $$
begin
  if moved_on > public.venezuela_today() then
    raise exception 'future_date' using errcode = 'BQ017';
  end if;
end;
$$;

create function material_history(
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
        round(lines.price / coalesce(purchases.rate, 1) / lines.content, 12) as unit_cost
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

create function material_totals(target_business_id uuid, ignored_purchase_id uuid default null) returns table (
  material_id uuid,
  stock numeric,
  average_cost numeric,
  stock_after_purchase numeric
)
language sql
stable
set search_path = ''
as $$
  select materials.id, coalesce(totals.stock, 0), totals.average_cost, totals.stock_after_purchase
  from public.materials
  cross join lateral (
    select
      (array_agg(history.balance order by history.turn desc))[1] as stock,
      (array_agg(history.average_cost order by history.turn desc))[1] as average_cost,
      (array_agg(history.balance order by history.turn desc)
        filter (where history.purchase_id is not null))[1] as stock_after_purchase
    from public.material_history(target_business_id, materials.id, ignored_purchase_id) with ordinality
      as history(purchase_id, stock_out_id, moved_on, quantity, unit_cost, balance, average_cost, turn)
  ) as totals
  where materials.business_id = target_business_id and materials.status <> 'undone';
$$;

create function require_stock(
  target_business_id uuid,
  target_material_id uuid,
  wanted numeric default null
) returns void
language plpgsql
stable
set search_path = ''
as $$
declare
  missing numeric;
  came numeric;
  gone numeric;
  short_on date;
  material public.materials;
begin
  select -min(balance), coalesce(sum(quantity) filter (where quantity > 0), 0),
    coalesce(-sum(quantity) filter (where quantity < 0), 0), min(moved_on) filter (where balance < 0)
  into missing, came, gone, short_on
  from public.material_history(target_business_id, target_material_id);

  if missing is null or missing <= 0 then
    return;
  end if;

  select * into material from public.materials
  where business_id = target_business_id and id = target_material_id;

  raise exception 'not_enough_stock' using errcode = 'BQ010', detail = jsonb_build_object(
    'material_id', material.id,
    'name', material.name,
    'measure', material.measure,
    'reason', case when wanted is not null then 'not_enough' when came >= gone then 'not_yet' else 'already_out' end,
    'available', greatest(wanted - missing, 0),
    'gone', gone,
    'short_on', short_on
  )::text;
end;
$$;

create function record_stock_change(
  target_business_id uuid,
  change_action public.stock_change_action,
  change_before jsonb default null,
  changed_purchase_id uuid default null,
  changed_stock_out_id uuid default null,
  changed_material_id uuid default null
) returns void
language sql
set search_path = ''
as $$
  insert into public.stock_changes
    (business_id, action, before, purchase_id, stock_out_id, material_id, changed_by)
  values (target_business_id, change_action, change_before, changed_purchase_id, changed_stock_out_id,
    changed_material_id, auth.uid());
$$;

revoke all on function venezuela_today, require_past_date, material_history, material_totals, require_stock,
  record_stock_change from public, anon, authenticated;
