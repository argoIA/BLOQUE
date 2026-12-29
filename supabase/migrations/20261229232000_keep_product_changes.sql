alter table products add column created_with jsonb not null;

create table product_changes (
  id bigint generated always as identity primary key,
  business_id uuid not null,
  product_id uuid not null,
  action stock_change_action not null check (action in ('created', 'edited', 'archived', 'restored')),
  before jsonb,
  changed_by uuid not null references users (id),
  changed_at timestamptz not null default now(),
  foreign key (business_id, product_id) references products (business_id, id),
  check ((action = 'edited') = (before is not null))
);

create index product_changes_by_product on product_changes (business_id, product_id, id);

alter table product_changes enable row level security;
revoke all on product_changes from anon, authenticated;

create function product_snapshot(target_business_id uuid, target_product_id uuid) returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object('name', products.name, 'price', products.price, 'materials', (
    select jsonb_agg(jsonb_build_object('material_id', uses.material_id, 'quantity', uses.quantity)
      order by uses.position)
    from public.product_materials as uses
    where uses.business_id = products.business_id and uses.product_id = products.id
  ))
  from public.products
  where products.business_id = target_business_id and products.id = target_product_id;
$$;

create function record_product_change(
  target_business_id uuid,
  target_product_id uuid,
  change_action public.stock_change_action,
  change_before jsonb default null
) returns void
language sql
set search_path = ''
as $$
  insert into public.product_changes (business_id, product_id, action, before, changed_by)
  values (target_business_id, target_product_id, change_action, change_before, auth.uid());
$$;

create or replace function create_product(
  target_business_id uuid,
  new_product_id uuid,
  new_name text,
  new_price numeric,
  new_materials jsonb
) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  known public.products;
  request jsonb := jsonb_build_object('name', new_name, 'price', new_price, 'materials', new_materials);
begin
  perform public.require_active_owner(target_business_id);

  select * into known from public.products
  where business_id = target_business_id and id = new_product_id;
  if found then
    perform public.require_same_request(known.created_with, request);
    return known.version;
  end if;

  perform public.require_free_product_name(target_business_id, new_product_id, new_name);
  insert into public.products (business_id, id, name, price, created_with)
  values (target_business_id, new_product_id, btrim(new_name), new_price, request);
  perform public.write_product_materials(target_business_id, new_product_id, new_materials);
  perform public.record_product_change(target_business_id, new_product_id, 'created');
  return 1;
end;
$$;

create or replace function update_product(
  target_business_id uuid,
  target_product_id uuid,
  expected_version integer,
  new_name text,
  new_price numeric,
  new_materials jsonb
) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  before jsonb;
begin
  perform public.lock_product(target_business_id, target_product_id, expected_version);
  perform public.require_free_product_name(target_business_id, target_product_id, new_name);

  before := public.product_snapshot(target_business_id, target_product_id);
  update public.products set name = btrim(new_name), price = new_price, version = version + 1
  where business_id = target_business_id and id = target_product_id;
  perform public.write_product_materials(target_business_id, target_product_id, new_materials);
  perform public.record_product_change(target_business_id, target_product_id, 'edited', before);
  return expected_version + 1;
end;
$$;

revoke all on function product_snapshot, record_product_change from public, anon, authenticated;
