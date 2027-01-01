drop function change_member;

create function change_member(
  target_business_id uuid,
  target_member_id uuid,
  new_role public.member_role default null,
  new_status public.member_status default null,
  clients_go_to uuid default null
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller public.members;
  target public.members;
  client public.clients;
begin
  perform public.require_active_owner(target_business_id);
  select * into caller from public.members
  where business_id = target_business_id and user_id = auth.uid();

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

  if new_status = 'inactive' then
    for client in
      select * from public.clients where business_id = target_business_id and seller_id = target.id order by id
    loop
      update public.clients
      set seller_id = public.choose_seller(caller, clients_go_to, caller.id), version = version + 1
      where business_id = target_business_id and id = client.id;
      perform public.record_client_change(client, 'edited', public.client_snapshot(client));
    end loop;
  end if;
end;
$$;

drop function find_members;

create function find_members(target_business_id uuid) returns table (
  id uuid,
  user_id uuid,
  first_name text,
  last_name text,
  profile_color public.profile_color,
  email text,
  role public.member_role,
  client_count integer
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
    select members.id, members.user_id, users.first_name, users.last_name, users.profile_color,
      accounts.email::text, members.role,
      case when is_owner then (select count(*)::integer from public.clients where clients.seller_id = members.id) end
    from public.members
    join public.users on users.id = members.user_id
    join auth.users as accounts on accounts.id = members.user_id
    where members.business_id = target_business_id and members.status = 'active'
    order by members.created_at, members.id;
end;
$$;

revoke all on function change_member, find_members from public, anon, authenticated;
grant execute on function change_member, find_members to authenticated;
