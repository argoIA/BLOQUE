create function read_received_invitation(invitation_id uuid) returns public.invitations
language plpgsql
security definer
set search_path = ''
as $$
declare
  received public.invitations;
begin
  select * into received from public.invitations where id = invitation_id;

  if not found then
    raise exception 'invitation_not_found' using errcode = 'BQ002';
  end if;
  if not exists (
    select 1 from auth.users
    where users.id = auth.uid()
      and users.email_confirmed_at is not null
      and lower(users.email) = received.email
  ) then
    raise exception 'wrong_email' using errcode = 'BQ006';
  end if;
  if received.status = 'cancelled'
    or (received.status = 'pending' and received.expires_at <= now())
    or (received.status = 'accepted' and not exists (
      select 1 from public.members
      where members.business_id = received.business_id
        and members.user_id = auth.uid()
        and members.status = 'active'
    ))
  then
    raise exception 'invitation_not_valid' using errcode = 'BQ007';
  end if;

  return received;
end;
$$;

create function find_received_invitation(invitation_id uuid) returns table (
  id uuid,
  business_name text,
  role public.member_role,
  status public.invitation_status,
  expires_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  received public.invitations := public.read_received_invitation(invitation_id);
begin
  return query
    select received.id, businesses.name, received.role, received.status, received.expires_at
    from public.businesses
    where businesses.id = received.business_id;
end;
$$;

create function find_received_invitations() returns table (
  id uuid,
  business_name text,
  role public.member_role,
  status public.invitation_status,
  expires_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select invitations.id, businesses.name, invitations.role, invitations.status, invitations.expires_at
  from public.invitations
  join public.businesses on businesses.id = invitations.business_id
  join auth.users on lower(users.email) = invitations.email
  where users.id = auth.uid()
    and users.email_confirmed_at is not null
    and invitations.status = 'pending'
    and invitations.expires_at > now()
  order by invitations.created_at desc;
$$;

create function accept_invitation(invitation_id uuid) returns table (
  business_id uuid,
  role public.member_role
)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  received public.invitations;
begin
  perform 1 from public.businesses
  where id = (select invitations.business_id from public.invitations where invitations.id = invitation_id)
  for update;

  received := public.read_received_invitation(invitation_id);

  if not exists (
    select 1 from public.users
    where id = auth.uid() and first_name is not null and last_name is not null
  ) then
    raise exception 'profile_required' using errcode = 'BQ001';
  end if;

  if received.status = 'pending' then
    insert into public.members (user_id, business_id, role)
    values (auth.uid(), received.business_id, received.role)
    on conflict (user_id, business_id) do update
      set role = excluded.role, status = 'active'
      where members.status = 'inactive';

    update public.invitations set status = 'accepted' where id = received.id;
  end if;

  return query
    select members.business_id, members.role from public.members
    where members.business_id = received.business_id and members.user_id = auth.uid();
end;
$$;

revoke all on function read_received_invitation, find_received_invitation, find_received_invitations, accept_invitation
  from public, anon, authenticated;
grant execute on function find_received_invitation, find_received_invitations, accept_invitation to authenticated;
