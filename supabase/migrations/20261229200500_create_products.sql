create type product_status as enum ('active', 'archived');

create table products (
  business_id uuid not null references businesses (id),
  id uuid not null,
  name text not null check (btrim(name) <> ''),
  name_key text not null generated always as (public.name_key(name)) stored,
  price positive_amount not null check (price = round(price, 2)),
  status product_status not null default 'active',
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (business_id, id),
  unique (business_id, name_key)
);

create table product_materials (
  business_id uuid not null,
  product_id uuid not null,
  material_id uuid not null,
  quantity positive_amount not null,
  position smallint not null,
  primary key (business_id, product_id, material_id),
  foreign key (business_id, product_id) references products (business_id, id),
  foreign key (business_id, material_id) references materials (business_id, id)
);

create index product_materials_by_material on product_materials (business_id, material_id);

create trigger products_set_updated_at before update on products
  for each row execute function set_updated_at();

alter table products enable row level security;
alter table product_materials enable row level security;

revoke all on products, product_materials from anon, authenticated;
