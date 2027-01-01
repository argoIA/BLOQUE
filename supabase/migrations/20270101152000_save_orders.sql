create function record_order_event(
  target public.orders,
  event_kind public.order_event_kind,
  total_before numeric default null,
  event_note text default null,
  event_before jsonb default null
) returns void
language sql
set search_path = ''
as $$
  insert into public.order_events (business_id, order_id, kind, total, previous_total, note, before, happened_by)
  values (target.business_id, target.id, event_kind, public.order_total(target.business_id, target.id),
    total_before, nullif(btrim(event_note), ''), event_before, auth.uid());
$$;

create function find_own_order(caller public.members, target_order_id uuid) returns public.orders
language plpgsql
set search_path = ''
as $$
declare
  target public.orders;
begin
  select orders.* into target from public.orders
  join public.clients on clients.business_id = orders.business_id and clients.id = orders.client_id
  where orders.business_id = caller.business_id and orders.id = target_order_id
    and (caller.role = 'owner' or clients.seller_id = caller.id);
  if not found then
    raise exception 'order_not_found' using errcode = 'BQ002';
  end if;
  return target;
end;
$$;

create function lock_order(target_business_id uuid, target_order_id uuid, expected_version integer)
returns public.orders
language plpgsql
set search_path = ''
as $$
declare
  target public.orders := public.find_own_order(public.lock_as_member(target_business_id), target_order_id);
begin
  if target.version is distinct from expected_version or target.status <> 'pending' then
    raise exception 'stale_version' using errcode = 'BQ011';
  end if;
  return target;
end;
$$;

create function write_order_lines(target_business_id uuid, target_order_id uuid, new_lines jsonb) returns void
language plpgsql
set search_path = ''
as $$
declare
  line record;
  kept public.order_lines;
  product public.products;
  changed jsonb := '[]';
begin
  if jsonb_typeof(new_lines) is distinct from 'array' or jsonb_array_length(new_lines) = 0 then
    raise exception 'lines_required' using errcode = 'BQ020';
  end if;
  if (select count(*) <> count(distinct value ->> 'product_id') from jsonb_array_elements(new_lines)) then
    raise exception 'repeated_product' using errcode = 'BQ021';
  end if;

  delete from public.order_lines
  where business_id = target_business_id and order_id = target_order_id
    and product_id not in (select (value ->> 'product_id')::uuid from jsonb_array_elements(new_lines));

  for line in
    select (value ->> 'product_id')::uuid as product_id, (value ->> 'quantity')::integer as quantity,
      (value ->> 'price')::numeric as price, turn
    from jsonb_array_elements(new_lines) with ordinality as sent(value, turn)
  loop
    update public.order_lines set quantity = line.quantity, position = line.turn
    where business_id = target_business_id and order_id = target_order_id and product_id = line.product_id
    returning * into kept;
    continue when found;

    select * into product from public.products
    where business_id = target_business_id and id = line.product_id;
    if not found then
      raise exception 'product_not_found' using errcode = 'BQ002';
    end if;
    if product.status <> 'active' then
      raise exception 'product_archived' using errcode = 'BQ026',
        detail = jsonb_build_object('product_id', product.id, 'name', product.name)::text;
    end if;
    if product.price is distinct from line.price then
      changed := changed || jsonb_build_object('product_id', product.id, 'name', product.name, 'price', product.price::text);
    end if;
    insert into public.order_lines (business_id, order_id, product_id, quantity, price, position)
    values (target_business_id, target_order_id, product.id, line.quantity, product.price, line.turn);
    insert into public.order_line_materials (business_id, order_id, product_id, material_id, quantity)
    select business_id, target_order_id, product_id, material_id, quantity from public.product_materials
    where business_id = target_business_id and product_id = product.id;
  end loop;

  if changed <> '[]' then
    raise exception 'price_changed' using errcode = 'BQ025', detail = jsonb_build_object('lines', changed)::text;
  end if;
  perform public.require_order_stock(target_business_id, target_order_id, false);
end;
$$;

create function create_order(target_business_id uuid, new_order_id uuid, target_client_id uuid, new_lines jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller public.members := public.lock_as_member(target_business_id);
  client public.clients;
  known public.orders;
  request jsonb := jsonb_build_object('client_id', target_client_id, 'lines', new_lines);
  next_number integer;
begin
  select * into client from public.clients
  where business_id = target_business_id and id = target_client_id
    and (caller.role = 'owner' or seller_id = caller.id);
  if not found then
    raise exception 'client_not_found' using errcode = 'BQ002';
  end if;

  select * into known from public.orders where business_id = target_business_id and id = new_order_id;
  if found then
    perform public.require_same_request(known.created_with, request);
    return jsonb_build_object('version', known.version, 'code', known.code);
  end if;

  select coalesce(max(number), 0) + 1 into next_number from public.orders where business_id = target_business_id;
  insert into public.orders (business_id, id, number, code, client_id, created_with, created_by)
  values (target_business_id, new_order_id, next_number, public.order_code(client.name, next_number),
    client.id, request, auth.uid())
  returning * into known;
  perform public.write_order_lines(target_business_id, new_order_id, new_lines);
  perform public.record_order_event(known, 'created');
  return jsonb_build_object('version', 1, 'code', known.code);
end;
$$;

create function update_order(target_business_id uuid, target_order_id uuid, expected_version integer, new_lines jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.orders := public.lock_order(target_business_id, target_order_id, expected_version);
  total_before numeric := public.order_total(target_business_id, target_order_id);
  lines_before jsonb;
begin
  select jsonb_agg(jsonb_build_object('product_id', product_id, 'quantity', quantity, 'price', price) order by position)
  into lines_before from public.order_lines
  where business_id = target_business_id and order_id = target_order_id;

  perform public.write_order_lines(target_business_id, target_order_id, new_lines);
  update public.orders set version = version + 1
  where business_id = target_business_id and id = target_order_id;
  perform public.record_order_event(target, 'edited', total_before, event_before => lines_before);
  return target.version + 1;
end;
$$;

revoke all on function record_order_event, find_own_order, lock_order, write_order_lines, create_order, update_order
  from public, anon, authenticated;
grant execute on function create_order, update_order to authenticated;
