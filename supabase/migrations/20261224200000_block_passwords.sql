create function discard_password() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.encrypted_password = null;
  return new;
end;
$$;

revoke all on function discard_password from public, anon, authenticated;

create trigger users_discard_password before insert or update on auth.users
  for each row when (new.encrypted_password is not null)
  execute function discard_password();

update auth.users set encrypted_password = null where encrypted_password is not null;
