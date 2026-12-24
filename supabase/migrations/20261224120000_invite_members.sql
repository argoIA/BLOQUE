create function require_active_owner(target_business_id uuid) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller_role public.member_role;
begin
  perform 1 from public.businesses where id = target_business_id for update;

  select members.role into caller_role from public.members
  where members.business_id = target_business_id
    and members.user_id = auth.uid()
    and members.status = 'active';

  if caller_role is null then
    raise exception 'business_not_found' using errcode = 'BQ002';
  end if;
  if caller_role <> 'owner' then
    raise exception 'owner_required' using errcode = 'BQ003';
  end if;
end;
$$;

create function invite_member(
  target_business_id uuid,
  invited_email text,
  invited_role public.member_role
) returns table (
  id uuid,
  email text,
  role public.member_role,
  expires_at timestamptz,
  business_name text,
  renewed boolean
)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  clean_email text := lower(btrim(invited_email));
  saved public.invitations;
  was_renewed boolean;
begin
  perform public.require_active_owner(target_business_id);

  if exists (
    select 1 from public.members
    join auth.users on auth.users.id = members.user_id
    where members.business_id = target_business_id
      and members.status = 'active'
      and lower(auth.users.email) = clean_email
  ) then
    raise exception 'already_member' using errcode = 'BQ004';
  end if;

  update public.invitations set status = 'cancelled'
  where business_id = target_business_id
    and email = clean_email
    and status = 'pending'
    and expires_at <= now();

  update public.invitations set expires_at = now() + interval '7 days'
  where business_id = target_business_id
    and email = clean_email
    and status = 'pending'
  returning * into saved;

  was_renewed := found;

  if not was_renewed then
    insert into public.invitations (business_id, email, role, invited_by, expires_at)
    values (target_business_id, clean_email, invited_role, auth.uid(), now() + interval '7 days')
    returning * into saved;
  end if;

  return query
    select saved.id, saved.email, saved.role, saved.expires_at, businesses.name, was_renewed
    from public.businesses
    where businesses.id = target_business_id;
end;
$$;

create function cancel_invitation(target_business_id uuid, invitation_id uuid) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_status public.invitation_status;
begin
  perform public.require_active_owner(target_business_id);

  select status into current_status from public.invitations
  where id = invitation_id and business_id = target_business_id
  for update;

  if not found then
    raise exception 'invitation_not_found' using errcode = 'BQ002';
  end if;
  if current_status = 'accepted' then
    raise exception 'already_accepted' using errcode = 'BQ005';
  end if;

  update public.invitations set status = 'cancelled' where id = invitation_id;
end;
$$;

revoke all on function require_active_owner, invite_member, cancel_invitation from public, anon, authenticated;
grant execute on function invite_member, cancel_invitation to authenticated;
