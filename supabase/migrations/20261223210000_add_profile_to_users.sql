create type profile_color as enum ('violet', 'indigo', 'teal', 'plum', 'fuchsia', 'orange');

alter table users add column profile_color profile_color;

revoke all on users from anon, authenticated;
grant select, insert, update on users to authenticated;

create policy "Users read their own profile" on users
  for select to authenticated
  using (id = (select auth.uid()));

create policy "Users create their own profile" on users
  for insert to authenticated
  with check (id = (select auth.uid()));

create policy "Users edit their own profile" on users
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));
