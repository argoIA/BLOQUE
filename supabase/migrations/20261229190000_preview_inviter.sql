drop function preview_invitation;

create function preview_invitation(invitation_id uuid) returns table (
  id uuid,
  business_name text,
  invited_by_name text,
  email text,
  role public.member_role,
  status public.invitation_status
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  return query
    select
      invitations.id,
      businesses.name,
      nullif(concat_ws(' ', btrim(users.first_name), btrim(users.last_name)), ''),
      invitations.email,
      invitations.role,
      invitations.status
    from public.invitations
    join public.businesses on businesses.id = invitations.business_id
    left join public.users on users.id = invitations.invited_by
    where invitations.id = invitation_id
      and (
        invitations.status = 'accepted'
        or (invitations.status = 'pending' and invitations.expires_at > now())
      );

  if found then
    return;
  end if;
  if exists (select 1 from public.invitations where invitations.id = invitation_id) then
    raise exception 'invitation_not_valid' using errcode = 'BQ007';
  end if;
  raise exception 'invitation_not_found' using errcode = 'BQ002';
end;
$$;

revoke all on function preview_invitation from public, anon, authenticated;
grant execute on function preview_invitation to anon, authenticated;
