revoke all on businesses, members, invitations from anon, authenticated;
grant select on businesses, members to authenticated;

create policy "Users read their own memberships" on members
  for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Active members read their business" on businesses
  for select to authenticated
  using (
    exists (
      select 1 from members
      where members.business_id = businesses.id
        and members.user_id = (select auth.uid())
        and members.status = 'active'
    )
  );

create function create_business(
  business_id uuid,
  business_name text,
  business_legal_name text default null,
  business_tax_id text default null,
  business_fiscal_address text default null
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
begin
  if not exists (
    select 1 from public.users
    where id = owner_id and first_name is not null and last_name is not null
  ) then
    raise exception 'profile_required' using errcode = 'BQ001';
  end if;

  insert into public.businesses (id, name, legal_name, tax_id, fiscal_address)
  values (business_id, business_name, business_legal_name, business_tax_id, business_fiscal_address)
  on conflict (id) do nothing;

  if found then
    insert into public.members (user_id, business_id, role)
    values (owner_id, create_business.business_id, 'owner');
  elsif not exists (
    select 1 from public.members
    where members.business_id = create_business.business_id
      and members.user_id = owner_id
      and members.status = 'active'
  ) then
    raise exception 'business_not_found' using errcode = 'BQ002';
  end if;
end;
$$;

revoke all on function create_business from public, anon;
grant execute on function create_business to authenticated;
