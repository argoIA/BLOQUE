create function price_in_usd(price numeric, rate numeric) returns numeric
language sql
immutable
as $$
  select price / coalesce(rate, 1);
$$;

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

create or replace function find_suppliers(target_business_id uuid) returns table (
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
          round(public.price_in_usd(lines.price, purchases.rate), 6) as price_usd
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

revoke all on function price_in_usd from public, anon, authenticated;
