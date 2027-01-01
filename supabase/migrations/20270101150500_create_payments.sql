create type payment_method as enum ('cash', 'transfer', 'mobile_payment', 'zelle');
create type payment_status as enum ('active', 'cancelled');

create table payments (
  business_id uuid not null,
  id uuid not null,
  order_id uuid not null,
  value positive_amount not null check (value = round(value, 2)),
  currency currency_code not null,
  amount positive_amount not null check (amount = round(amount, 2)),
  rate_kind rate_kind,
  rate positive_amount,
  rate_on date,
  method payment_method not null,
  paid_on date not null,
  status payment_status not null default 'active',
  cancelled_on date,
  created_with jsonb not null,
  version integer not null default 1,
  created_by uuid not null references users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (business_id, id),
  foreign key (business_id, order_id) references orders (business_id, id),
  check ((currency = 'VES') = (rate is not null)),
  check ((rate is null) = (rate_kind is null)),
  check ((rate_on is null) = (rate_kind is null or rate_kind = 'custom')),
  check (currency = 'VES' or amount = value),
  check ((status = 'cancelled') = (cancelled_on is not null))
);

create index payments_by_order on payments (business_id, order_id);

alter table order_events add foreign key (business_id, payment_id) references payments (business_id, id);

create trigger payments_set_updated_at before update on payments
  for each row execute function set_updated_at();

alter table payments enable row level security;
revoke all on payments from anon, authenticated;

create function order_balances(target_business_id uuid) returns table (
  order_id uuid,
  total numeric,
  paid numeric,
  owed numeric,
  paid_on date
)
language sql
stable
set search_path = ''
as $$
  select orders.id, sold.total, received.paid,
    case when orders.status = 'delivered' then sold.total - received.paid else 0 end,
    case when orders.status = 'delivered' and sold.total = received.paid then received.paid_on end
  from public.orders
  join (
    select lines.order_id, sum(lines.price * coalesce(lines.delivered, lines.quantity::integer)) as total
    from public.order_lines as lines
    where lines.business_id = target_business_id
    group by lines.order_id
  ) as sold on sold.order_id = orders.id
  cross join lateral (
    select coalesce(sum(payments.value), 0) as paid, max(payments.paid_on) as paid_on
    from public.payments
    where payments.business_id = orders.business_id and payments.order_id = orders.id and payments.status = 'active'
  ) as received
  where orders.business_id = target_business_id;
$$;

revoke all on function order_balances from public, anon, authenticated;
