create type order_status as enum ('pending', 'delivered', 'cancelled');
create type order_event_kind as enum ('created', 'edited', 'delivered', 'cancelled', 'paid', 'payment_cancelled');

create domain unit_count as integer check (value between 1 and 1000000);

create table orders (
  business_id uuid not null references businesses (id),
  id uuid not null,
  number integer not null,
  code text not null,
  client_id uuid not null,
  status order_status not null default 'pending',
  credit_days smallint check (credit_days between 1 and 365),
  delivered_on date,
  due_on date generated always as (delivered_on + coalesce(credit_days, 0)::integer) stored,
  cancelled_on date,
  created_with jsonb not null,
  version integer not null default 1,
  created_by uuid not null references users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (business_id, id),
  unique (business_id, number),
  foreign key (business_id, client_id) references clients (business_id, id),
  check ((status = 'delivered') = (delivered_on is not null)),
  check ((status = 'cancelled') = (cancelled_on is not null)),
  check (credit_days is null or status = 'delivered')
);

create index orders_by_client on orders (business_id, client_id, number desc);

create table order_lines (
  business_id uuid not null,
  order_id uuid not null,
  product_id uuid not null,
  quantity unit_count not null,
  delivered integer check (delivered between 0 and quantity),
  price positive_amount not null check (price = round(price, 2)),
  position smallint not null,
  primary key (business_id, order_id, product_id),
  foreign key (business_id, order_id) references orders (business_id, id),
  foreign key (business_id, product_id) references products (business_id, id)
);

create index order_lines_by_product on order_lines (business_id, product_id);

create table order_line_materials (
  business_id uuid not null,
  order_id uuid not null,
  product_id uuid not null,
  material_id uuid not null,
  quantity positive_amount not null,
  primary key (business_id, order_id, product_id, material_id),
  foreign key (business_id, order_id, product_id)
    references order_lines (business_id, order_id, product_id) on delete cascade,
  foreign key (business_id, material_id) references materials (business_id, id)
);

create index order_line_materials_by_material on order_line_materials (business_id, material_id);

create table order_events (
  id bigint generated always as identity primary key,
  business_id uuid not null,
  order_id uuid not null,
  kind order_event_kind not null,
  total numeric not null,
  previous_total numeric,
  owed numeric,
  payment_id uuid,
  note text check (btrim(note) <> '' and length(note) <= 500),
  before jsonb,
  happened_by uuid not null references users (id),
  happened_at timestamptz not null default now(),
  foreign key (business_id, order_id) references orders (business_id, id),
  check (kind <> 'cancelled' or note is not null),
  check ((kind in ('paid', 'payment_cancelled')) = (payment_id is not null and owed is not null))
);

create index order_events_by_order on order_events (business_id, order_id, id);

create trigger orders_set_updated_at before update on orders
  for each row execute function set_updated_at();

alter table orders enable row level security;
alter table order_lines enable row level security;
alter table order_line_materials enable row level security;
alter table order_events enable row level security;
revoke all on orders, order_lines, order_line_materials, order_events from anon, authenticated;

create function order_code(client_name text, order_number integer) returns text
language sql
immutable
set search_path = ''
as $$
  with words as (
    select word, row_number() over (order by turn) as place
    from regexp_split_to_table(upper(public.name_key(client_name)), '[^A-Z0-9]+') with ordinality as split(word, turn)
    where word <> ''
  )
  select coalesce(
    case when count(*) = 1 then left(min(word), 2)
      else string_agg(left(word, 1), '' order by place) filter (where place <= 3) end, 'P') || '-' || order_number
  from words;
$$;

create function order_total(target_business_id uuid, target_order_id uuid) returns numeric
language sql
stable
set search_path = ''
as $$
  select coalesce(sum(price * coalesce(delivered, quantity)), 0) from public.order_lines
  where business_id = target_business_id and order_id = target_order_id;
$$;

revoke all on function order_code, order_total from public, anon, authenticated;
