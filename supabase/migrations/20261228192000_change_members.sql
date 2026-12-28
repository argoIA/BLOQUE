create function change_member(
  target_business_id uuid,
  target_member_id uuid,
  new_role public.member_role default null,
  new_status public.member_status default null
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.members;
begin
  perform public.require_active_owner(target_business_id);

  select * into target from public.members
  where id = target_member_id and business_id = target_business_id;

  if not found then
    raise exception 'member_not_found' using errcode = 'BQ002';
  end if;
  if coalesce(new_role, target.role) = target.role and coalesce(new_status, target.status) = target.status then
    return;
  end if;
  if target.status = 'inactive' or new_status = 'active' then
    raise exception 'member_not_found' using errcode = 'BQ002';
  end if;
  if target.role = 'owner' then
    if target.user_id <> auth.uid() then
      raise exception 'owner_protected' using errcode = 'BQ008';
    end if;
    if not exists (
      select 1 from public.members
      where business_id = target_business_id and id <> target.id and role = 'owner' and status = 'active'
    ) then
      raise exception 'last_owner' using errcode = 'BQ009';
    end if;
  end if;

  update public.members
  set role = coalesce(new_role, role), status = coalesce(new_status, status)
  where id = target.id;
end;
$$;

revoke all on function change_member from public, anon, authenticated;
grant execute on function change_member to authenticated;
