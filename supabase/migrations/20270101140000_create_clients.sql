create table clients (
  business_id uuid not null references businesses (id),
  id uuid not null,
  name text not null check (btrim(name) <> '' and length(name) <= 120),
  name_key text not null generated always as (public.name_key(name)) stored,
  credit_days smallint check (credit_days between 1 and 365),
  contact_name text check (btrim(contact_name) <> '' and length(contact_name) <= 120),
  phone text check (btrim(phone) <> '' and length(phone) <= 40),
  seller_id uuid not null references members (id),
  created_with jsonb not null,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (business_id, id),
  unique (business_id, name_key)
);

create index clients_by_seller on clients (seller_id);

create table client_changes (
  id bigint generated always as identity primary key,
  business_id uuid not null,
  client_id uuid not null,
  action stock_change_action not null check (action in ('created', 'edited')),
  before jsonb,
  changed_by uuid not null references users (id),
  changed_at timestamptz not null default now(),
  foreign key (business_id, client_id) references clients (business_id, id),
  check ((action = 'edited') = (before is not null))
);

create index client_changes_by_client on client_changes (business_id, client_id, id);

create trigger clients_set_updated_at before update on clients
  for each row execute function set_updated_at();

alter table clients enable row level security;
alter table client_changes enable row level security;
revoke all on clients, client_changes from anon, authenticated;

create function lock_as_member(target_business_id uuid) returns public.members
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller public.members;
begin
  perform 1 from public.businesses where id = target_business_id for update;

  select * into caller from public.members
  where business_id = target_business_id and user_id = auth.uid() and status = 'active';
  if not found then
    raise exception 'business_not_found' using errcode = 'BQ002';
  end if;
  return caller;
end;
$$;

create function choose_seller(caller public.members, chosen_id uuid, current_id uuid) returns uuid
language plpgsql
stable
set search_path = ''
as $$
declare
  seller uuid := coalesce(chosen_id, current_id);
begin
  if caller.role <> 'owner' and seller <> current_id then
    raise exception 'owner_required' using errcode = 'BQ003';
  end if;
  if not exists (
    select 1 from public.members
    where id = seller and business_id = caller.business_id and status = 'active'
  ) then
    raise exception 'seller_unavailable' using errcode = 'BQ023';
  end if;
  return seller;
end;
$$;

create function require_free_client_name(caller public.members, target_client_id uuid, new_name text) returns void
language plpgsql
stable
set search_path = ''
as $$
declare
  taken public.clients;
begin
  select * into taken from public.clients
  where business_id = caller.business_id and id <> target_client_id and name_key = public.name_key(new_name);
  if not found then
    return;
  end if;
  if caller.role = 'owner' or taken.seller_id = caller.id then
    raise exception 'name_taken' using errcode = 'BQ013',
      detail = jsonb_build_object('id', taken.id, 'name', taken.name)::text;
  end if;
  raise exception 'name_taken' using errcode = 'BQ013';
end;
$$;

create function client_snapshot(target public.clients) returns jsonb
language sql
immutable
set search_path = ''
as $$
  select jsonb_build_object('name', target.name, 'credit_days', target.credit_days,
    'contact_name', target.contact_name, 'phone', target.phone, 'seller_id', target.seller_id);
$$;

create function record_client_change(
  target public.clients,
  change_action public.stock_change_action,
  change_before jsonb default null
) returns void
language sql
set search_path = ''
as $$
  insert into public.client_changes (business_id, client_id, action, before, changed_by)
  values (target.business_id, target.id, change_action, change_before, auth.uid());
$$;

create function create_client(
  target_business_id uuid,
  new_client_id uuid,
  new_name text,
  new_credit_days integer default null,
  new_contact_name text default null,
  new_phone text default null,
  new_seller_id uuid default null
) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller public.members := public.lock_as_member(target_business_id);
  known public.clients;
  request jsonb := jsonb_build_object('name', new_name, 'credit_days', new_credit_days,
    'contact_name', new_contact_name, 'phone', new_phone, 'seller_id', new_seller_id);
begin
  select * into known from public.clients
  where business_id = target_business_id and id = new_client_id;
  if found then
    perform public.require_same_request(known.created_with, request);
    return known.version;
  end if;

  perform public.require_free_client_name(caller, new_client_id, new_name);
  insert into public.clients
    (business_id, id, name, credit_days, contact_name, phone, seller_id, created_with)
  values (target_business_id, new_client_id, btrim(new_name), new_credit_days,
    nullif(btrim(new_contact_name), ''), nullif(btrim(new_phone), ''),
    public.choose_seller(caller, new_seller_id, caller.id), request)
  returning * into known;
  perform public.record_client_change(known, 'created');
  return 1;
end;
$$;

create function update_client(
  target_business_id uuid,
  target_client_id uuid,
  expected_version integer,
  new_name text,
  new_credit_days integer default null,
  new_contact_name text default null,
  new_phone text default null,
  new_seller_id uuid default null
) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller public.members := public.lock_as_member(target_business_id);
  target public.clients;
begin
  select * into target from public.clients
  where business_id = target_business_id and id = target_client_id
    and (caller.role = 'owner' or seller_id = caller.id);
  if not found then
    raise exception 'client_not_found' using errcode = 'BQ002';
  end if;
  if target.version is distinct from expected_version then
    raise exception 'stale_version' using errcode = 'BQ011';
  end if;

  perform public.require_free_client_name(caller, target_client_id, new_name);
  update public.clients
  set name = btrim(new_name), credit_days = new_credit_days,
    contact_name = nullif(btrim(new_contact_name), ''), phone = nullif(btrim(new_phone), ''),
    seller_id = public.choose_seller(caller, new_seller_id, target.seller_id), version = version + 1
  where business_id = target_business_id and id = target_client_id;
  perform public.record_client_change(target, 'edited', public.client_snapshot(target));
  return target.version + 1;
end;
$$;

create function find_clients(target_business_id uuid) returns table (
  id uuid,
  name text,
  credit_days smallint,
  contact_name text,
  phone text,
  seller_id uuid,
  seller_name text,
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
    select clients.id, clients.name, clients.credit_days, clients.contact_name, clients.phone,
      clients.seller_id, users.first_name || ' ' || users.last_name, clients.version
    from public.clients
    join public.members on members.id = clients.seller_id
    join public.users on users.id = members.user_id
    where clients.business_id = target_business_id
      and (is_owner or members.user_id = auth.uid())
    order by clients.name_key;
end;
$$;

revoke all on function lock_as_member, choose_seller, require_free_client_name, client_snapshot, record_client_change,
  create_client, update_client, find_clients from public, anon, authenticated;
grant execute on function create_client, update_client, find_clients to authenticated;
