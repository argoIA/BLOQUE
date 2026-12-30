create function find_saved_changes(target_business_id uuid) returns table (id uuid)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.require_owner_reader(target_business_id);

  return query
    select distinct coalesce(changes.purchase_id, changes.stock_out_id)
    from public.stock_changes as changes
    where changes.business_id = target_business_id
      and changes.changed_by = auth.uid()
      and changes.material_id is null
      and changes.changed_at > now() - interval '7 days';
end;
$$;

revoke all on function find_saved_changes from public, anon, authenticated;
grant execute on function find_saved_changes to authenticated;
