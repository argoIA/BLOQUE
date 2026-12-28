alter table invitations add column emailed_at timestamptz;
update invitations set emailed_at = created_at;

create function require_active_member(target_business_id uuid) returns public.member_role
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  caller_role public.member_role;
begin
  select members.role into caller_role from public.members
  where members.business_id = target_business_id
    and members.user_id = auth.uid()
    and members.status = 'active';

  if caller_role is null then
    raise exception 'business_not_found' using errcode = 'BQ002';
  end if;
  return caller_role;
end;
$$;

create function find_members(target_business_id uuid) returns table (
  id uuid,
  user_id uuid,
  first_name text,
  last_name text,
  profile_color public.profile_color,
  email text,
  role public.member_role
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  perform public.require_active_member(target_business_id);

  return query
    select members.id, members.user_id, users.first_name, users.last_name, users.profile_color,
      accounts.email::text, members.role
    from public.members
    join public.users on users.id = members.user_id
    join auth.users as accounts on accounts.id = members.user_id
    where members.business_id = target_business_id and members.status = 'active'
    order by members.created_at, members.id;
end;
$$;

create function find_invitations(target_business_id uuid) returns table (
  id uuid,
  email text,
  role public.member_role,
  expires_at timestamptz,
  emailed_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  if public.require_active_member(target_business_id) <> 'owner' then
    raise exception 'owner_required' using errcode = 'BQ003';
  end if;

  return query
    select invitations.id, invitations.email, invitations.role, invitations.expires_at, invitations.emailed_at
    from public.invitations
    where invitations.business_id = target_business_id and invitations.status = 'pending'
    order by invitations.expires_at desc, invitations.email;
end;
$$;

revoke all on function require_active_member, find_members, find_invitations from public, anon, authenticated;
grant execute on function find_members, find_invitations to authenticated;
