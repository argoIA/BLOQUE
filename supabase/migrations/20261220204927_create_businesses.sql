create type business_type as enum ('distributor');
create type member_role as enum ('owner', 'seller');
create type member_status as enum ('active', 'inactive');
create type invitation_status as enum ('pending', 'accepted', 'cancelled');

create function set_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table users (
  id uuid primary key references auth.users (id),
  first_name text check (btrim(first_name) <> ''),
  last_name text check (btrim(last_name) <> ''),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table businesses (
  id uuid primary key,
  name text not null check (btrim(name) <> ''),
  type business_type not null default 'distributor',
  legal_name text,
  tax_id text check (tax_id ~ '^[VEJPGC]-[0-9]{8}-[0-9]$'),
  fiscal_address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users (id),
  business_id uuid not null references businesses (id),
  role member_role not null,
  status member_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, business_id)
);

create table invitations (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses (id),
  email text not null check (email = lower(email)),
  role member_role not null,
  status invitation_status not null default 'pending',
  invited_by uuid not null references users (id),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create unique index invitations_one_pending_per_email
  on invitations (business_id, email)
  where status = 'pending';

create trigger users_set_updated_at before update on users
  for each row execute function set_updated_at();
create trigger businesses_set_updated_at before update on businesses
  for each row execute function set_updated_at();
create trigger members_set_updated_at before update on members
  for each row execute function set_updated_at();

alter table users enable row level security;
alter table businesses enable row level security;
alter table members enable row level security;
alter table invitations enable row level security;
