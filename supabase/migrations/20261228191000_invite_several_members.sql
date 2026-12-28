drop function invite_member;

create function save_invitation(
  target_business_id uuid,
  invitation_id uuid,
  invited_email text,
  invited_role public.member_role
) returns table (id uuid, expires_at timestamptz, outcome text)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  known public.invitations;
  week_from_now timestamptz := now() + interval '7 days';
begin
  select * into known from public.invitations where invitations.id = invitation_id;
  if found and (known.business_id <> target_business_id or known.email <> invited_email) then
    raise exception 'invitation_not_found' using errcode = 'BQ002';
  end if;
  if found and (known.status <> 'pending' or known.emailed_at is not null) then
    return query select known.id, known.expires_at, 'sent';
    return;
  end if;

  if exists (
    select 1 from public.members
    join auth.users on auth.users.id = members.user_id
    where members.business_id = target_business_id
      and members.status = 'active'
      and lower(auth.users.email) = invited_email
  ) then
    return query select invitation_id, null::timestamptz, 'already_member';
    return;
  end if;

  select * into known from public.invitations
  where invitations.business_id = target_business_id
    and invitations.email = invited_email
    and invitations.status = 'pending';

  if known.emailed_at is not null and known.expires_at > now() then
    return query select known.id, known.expires_at, 'already_invited';
  elsif known.id is not null and known.emailed_at is null then
    update public.invitations set role = invited_role, expires_at = week_from_now where invitations.id = known.id;
    return query select known.id, week_from_now, 'to_send';
  else
    update public.invitations set status = 'cancelled' where invitations.id = known.id;
    insert into public.invitations (id, business_id, email, role, invited_by, expires_at)
    values (invitation_id, target_business_id, invited_email, invited_role, auth.uid(), week_from_now);
    return query select invitation_id, week_from_now, 'to_send';
  end if;
end;
$$;

create function invite_members(target_business_id uuid, new_invitations jsonb) returns table (
  id uuid,
  email text,
  role public.member_role,
  expires_at timestamptz,
  outcome text,
  business_name text
)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  perform public.require_active_owner(target_business_id);

  return query
    select saved.id, lower(btrim(item.email)), item.role, saved.expires_at, saved.outcome, businesses.name
    from public.businesses
    cross join jsonb_to_recordset(new_invitations) as item(id uuid, email text, role public.member_role)
    cross join lateral public.save_invitation(target_business_id, item.id, lower(btrim(item.email)), item.role) as saved
    where businesses.id = target_business_id;
end;
$$;

create function mark_invitations_emailed(target_business_id uuid, invitation_ids uuid[]) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_active_owner(target_business_id);

  update public.invitations set emailed_at = now()
  where business_id = target_business_id and id = any (invitation_ids);
end;
$$;

revoke all on function save_invitation, invite_members, mark_invitations_emailed from public, anon, authenticated;
grant execute on function invite_members, mark_invitations_emailed to authenticated;
