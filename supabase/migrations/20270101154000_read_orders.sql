create function find_orders(target_business_id uuid) returns table (
  id uuid,
  code text,
  client_id uuid,
  client_name text,
  status public.order_status,
  created_on date,
  delivered_on date,
  due_on date,
  cancelled_on date,
  total numeric,
  paid numeric,
  owed numeric,
  paid_on date,
  version integer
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
    select orders.id, orders.code, orders.client_id, clients.name, orders.status,
      (orders.created_at at time zone 'America/Caracas')::date, orders.delivered_on, orders.due_on, orders.cancelled_on,
      balances.total, balances.paid, balances.owed, balances.paid_on, orders.version
    from public.orders
    join public.clients on clients.business_id = orders.business_id and clients.id = orders.client_id
    join public.members on members.id = clients.seller_id
    join public.order_balances(target_business_id) as balances on balances.order_id = orders.id
    where orders.business_id = target_business_id
      and (is_owner or members.user_id = auth.uid())
    order by orders.number desc;
end;
$$;

create function find_order(target_business_id uuid, target_order_id uuid) returns table (
  ordered_total numeric,
  lines jsonb,
  events jsonb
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
  if not exists (
    select 1 from public.orders
    join public.clients on clients.business_id = orders.business_id and clients.id = orders.client_id
    join public.members on members.id = clients.seller_id
    where orders.business_id = target_business_id and orders.id = target_order_id
      and (is_owner or members.user_id = auth.uid())
  ) then
    raise exception 'order_not_found' using errcode = 'BQ002';
  end if;

  return query
    select sold.total, sold.lines, happened.events
    from (
      select sum(lines.price * lines.quantity) as total,
        jsonb_agg(jsonb_build_object('product_id', products.id, 'name', products.name, 'quantity', lines.quantity,
          'delivered', lines.delivered, 'price', lines.price::text) order by lines.position) as lines
      from public.order_lines as lines
      join public.products on products.business_id = lines.business_id and products.id = lines.product_id
      where lines.business_id = target_business_id and lines.order_id = target_order_id
    ) as sold
    cross join (
      select jsonb_agg(jsonb_build_object('id', events.id, 'kind', events.kind, 'total', events.total::text,
        'previous_total', events.previous_total::text, 'owed', events.owed::text, 'method', payments.method, 'note', events.note, 'happened_at', events.happened_at,
        'by', users.first_name || ' ' || users.last_name) order by events.id desc) as events
      from public.order_events as events
      join public.users on users.id = events.happened_by
      left join public.payments on payments.business_id = events.business_id and payments.id = events.payment_id
      where events.business_id = target_business_id and events.order_id = target_order_id
    ) as happened;
end;
$$;

drop function find_clients;

create function find_clients(target_business_id uuid) returns table (
  id uuid,
  name text,
  credit_days smallint,
  contact_name text,
  phone text,
  seller_id uuid,
  seller_name text,
  version integer,
  owed numeric,
  overdue numeric,
  overdue_count integer,
  last_order jsonb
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
    with debt as materialized (
      select orders.client_id, orders.due_on, balances.owed
      from public.order_balances(target_business_id) as balances
      join public.orders on orders.business_id = target_business_id and orders.id = balances.order_id
      where balances.owed > 0
    )
    select clients.id, clients.name, clients.credit_days, clients.contact_name, clients.phone,
      clients.seller_id, users.first_name || ' ' || users.last_name, clients.version,
      debts.owed, debts.overdue, debts.overdue_count, latest.sold
    from public.clients
    join public.members on members.id = clients.seller_id
    join public.users on users.id = members.user_id
    left join lateral (
      select jsonb_build_object('created_on', (orders.created_at at time zone 'America/Caracas')::date, 'lines', (
        select jsonb_agg(jsonb_build_object('product_id', lines.product_id, 'quantity', lines.quantity)
          order by lines.position)
        from public.order_lines as lines
        where lines.business_id = orders.business_id and lines.order_id = orders.id
      )) as sold
      from public.orders
      where orders.business_id = clients.business_id and orders.client_id = clients.id and orders.status <> 'cancelled'
      order by orders.number desc
      limit 1
    ) as latest on true
    cross join lateral (
      select coalesce(sum(debt.owed), 0) as owed,
        coalesce(sum(debt.owed) filter (where debt.due_on < public.venezuela_today()), 0) as overdue,
        (count(*) filter (where debt.due_on < public.venezuela_today()))::integer as overdue_count
      from debt where debt.client_id = clients.id
    ) as debts
    where clients.business_id = target_business_id
      and (is_owner or members.user_id = auth.uid())
    order by clients.name_key;
end;
$$;

create function find_payments(target_business_id uuid) returns table (
  id uuid,
  order_id uuid,
  code text,
  client_name text,
  value numeric,
  currency public.currency_code,
  amount numeric,
  rate_kind public.rate_kind,
  rate numeric,
  rate_on date,
  method public.payment_method,
  paid_on date,
  status public.payment_status,
  cancelled_on date,
  is_whole boolean,
  owed numeric,
  version integer,
  by_name text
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
    select payments.id, payments.order_id, orders.code, clients.name, payments.value::numeric, payments.currency,
      payments.amount::numeric, payments.rate_kind, payments.rate::numeric, payments.rate_on, payments.method,
      payments.paid_on, payments.status, payments.cancelled_on, payments.value >= balances.total, balances.owed,
      payments.version, users.first_name || ' ' || users.last_name
    from public.payments
    join public.orders on orders.business_id = payments.business_id and orders.id = payments.order_id
    join public.order_balances(target_business_id) as balances on balances.order_id = orders.id
    join public.clients on clients.business_id = orders.business_id and clients.id = orders.client_id
    join public.members on members.id = clients.seller_id
    join public.users on users.id = payments.created_by
    where payments.business_id = target_business_id
      and (is_owner or members.user_id = auth.uid())
    order by payments.paid_on desc, payments.created_at desc, payments.id;
end;
$$;

revoke all on function find_orders, find_order, find_clients, find_payments from public, anon, authenticated;
grant execute on function find_orders, find_order, find_clients, find_payments to authenticated;
