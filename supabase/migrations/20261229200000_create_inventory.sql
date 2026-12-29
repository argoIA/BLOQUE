create type material_measure as enum ('kg', 'unit');
create type packaging_kind as enum ('sack', 'box', 'loose', 'pack');
create type material_status as enum ('active', 'archived', 'undone');
create type movement_status as enum ('active', 'cancelled', 'undone');
create type currency_code as enum ('USD', 'VES');
create type rate_kind as enum ('bcv_usd', 'bcv_eur', 'custom');
create type stock_out_reason as enum ('damaged', 'returned', 'other');
create type stock_change_action as enum
  ('created', 'corrected', 'cancelled', 'undone', 'edited', 'archived', 'restored');

create domain positive_amount as numeric check (value > 0 and value < 1000000000000);

create function name_key(name text) returns text
language sql
immutable
strict
set search_path = ''
as $$
  select btrim(regexp_replace(
    regexp_replace(lower(normalize(name, NFD)), '[\u0300-\u036f]', '', 'g'),
    '\s+', ' ', 'g'
  ));
$$;

create table materials (
  business_id uuid not null references businesses (id),
  id uuid not null,
  name text not null check (btrim(name) <> ''),
  name_key text not null generated always as (public.name_key(name)) stored,
  measure material_measure not null,
  low_stock_at numeric check (low_stock_at >= 0 and low_stock_at < 1000000000000),
  status material_status not null default 'active',
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (business_id, id)
);

create unique index materials_one_per_name on materials (business_id, name_key) where status <> 'undone';

create table suppliers (
  business_id uuid not null references businesses (id),
  id uuid not null default gen_random_uuid(),
  name text not null check (btrim(name) <> ''),
  name_key text not null generated always as (public.name_key(name)) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (business_id, id),
  unique (business_id, name_key)
);

create table exchange_rates (
  kind rate_kind not null check (kind <> 'custom'),
  rate_on date not null,
  rate positive_amount not null,
  source text not null check (btrim(source) <> ''),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (kind, rate_on)
);

create table purchases (
  business_id uuid not null references businesses (id),
  id uuid not null,
  supplier_id uuid,
  purchased_on date not null,
  currency currency_code not null,
  rate_kind rate_kind,
  rate positive_amount,
  rate_on date,
  status movement_status not null default 'active',
  version integer not null default 1,
  position bigint generated always as identity,
  created_by uuid not null references users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (business_id, id),
  foreign key (business_id, supplier_id) references suppliers (business_id, id),
  check ((currency = 'VES') = (rate is not null)),
  check ((rate is null) = (rate_kind is null)),
  check ((rate_on is null) = (rate_kind is null or rate_kind = 'custom'))
);

create index purchases_by_supplier on purchases (business_id, supplier_id);

create table purchase_lines (
  business_id uuid not null,
  purchase_id uuid not null,
  material_id uuid not null,
  packaging packaging_kind not null,
  content positive_amount not null,
  packages positive_amount not null,
  price positive_amount not null,
  removed boolean not null default false,
  position smallint not null,
  primary key (business_id, purchase_id, material_id),
  foreign key (business_id, purchase_id) references purchases (business_id, id),
  foreign key (business_id, material_id) references materials (business_id, id),
  check (packaging <> 'loose' or content = 1)
);

create index purchase_lines_by_material on purchase_lines (business_id, material_id);

create table stock_outs (
  business_id uuid not null references businesses (id),
  id uuid not null,
  material_id uuid not null,
  taken_on date not null,
  quantity positive_amount not null,
  reason stock_out_reason not null,
  note text check (btrim(note) <> ''),
  status movement_status not null default 'active',
  version integer not null default 1,
  position bigint generated always as identity,
  created_by uuid not null references users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (business_id, id),
  foreign key (business_id, material_id) references materials (business_id, id),
  check (reason <> 'other' or note is not null)
);

create index stock_outs_by_material on stock_outs (business_id, material_id);

create table stock_changes (
  id bigint generated always as identity primary key,
  business_id uuid not null references businesses (id),
  material_id uuid,
  purchase_id uuid,
  stock_out_id uuid,
  action stock_change_action not null,
  before jsonb,
  changed_by uuid not null references users (id),
  changed_at timestamptz not null default now(),
  foreign key (business_id, material_id) references materials (business_id, id),
  foreign key (business_id, purchase_id) references purchases (business_id, id),
  foreign key (business_id, stock_out_id) references stock_outs (business_id, id),
  check (num_nonnulls(material_id, purchase_id, stock_out_id) = 1)
);

create index stock_changes_by_purchase on stock_changes (business_id, purchase_id, id);
create index stock_changes_by_stock_out on stock_changes (business_id, stock_out_id, id);

create trigger materials_set_updated_at before update on materials
  for each row execute function set_updated_at();
create trigger suppliers_set_updated_at before update on suppliers
  for each row execute function set_updated_at();
create trigger exchange_rates_set_updated_at before update on exchange_rates
  for each row execute function set_updated_at();
create trigger purchases_set_updated_at before update on purchases
  for each row execute function set_updated_at();
create trigger stock_outs_set_updated_at before update on stock_outs
  for each row execute function set_updated_at();

alter table materials enable row level security;
alter table suppliers enable row level security;
alter table exchange_rates enable row level security;
alter table purchases enable row level security;
alter table purchase_lines enable row level security;
alter table stock_outs enable row level security;
alter table stock_changes enable row level security;

revoke all on materials, suppliers, exchange_rates, purchases, purchase_lines, stock_outs, stock_changes
  from anon, authenticated;
revoke all on function name_key from public, anon, authenticated;
