drop function lock_purchase;
drop function lock_stock_out;

create function lock_purchase(
  target_business_id uuid,
  target_purchase_id uuid,
  expected_version integer,
  accept_cancelled boolean default false
) returns public.purchases
language plpgsql
set search_path = ''
as $$
declare
  target public.purchases;
begin
  perform public.require_active_owner(target_business_id);

  select * into target from public.purchases
  where business_id = target_business_id and id = target_purchase_id and status <> 'undone';

  if not found then
    raise exception 'purchase_not_found' using errcode = 'BQ002';
  end if;
  if target.version is distinct from expected_version then
    raise exception 'stale_version' using errcode = 'BQ011';
  end if;
  if target.status = 'cancelled' and not accept_cancelled then
    raise exception 'already_cancelled' using errcode = 'BQ012';
  end if;
  return target;
end;
$$;

create function lock_stock_out(
  target_business_id uuid,
  target_stock_out_id uuid,
  expected_version integer,
  accept_cancelled boolean default false
) returns public.stock_outs
language plpgsql
set search_path = ''
as $$
declare
  target public.stock_outs;
begin
  perform public.require_active_owner(target_business_id);

  select * into target from public.stock_outs
  where business_id = target_business_id and id = target_stock_out_id and status <> 'undone';

  if not found then
    raise exception 'stock_out_not_found' using errcode = 'BQ002';
  end if;
  if target.version is distinct from expected_version then
    raise exception 'stale_version' using errcode = 'BQ011';
  end if;
  if target.status = 'cancelled' and not accept_cancelled then
    raise exception 'already_cancelled' using errcode = 'BQ012';
  end if;
  return target;
end;
$$;

create function require_last_change(
  target_business_id uuid,
  target_purchase_id uuid default null,
  target_stock_out_id uuid default null
) returns public.stock_changes
language plpgsql
stable
set search_path = ''
as $$
declare
  last_change public.stock_changes;
begin
  select * into last_change from public.stock_changes
  where business_id = target_business_id and changed_by = auth.uid()
  order by id desc limit 1;

  if not found
    or last_change.action = 'undone'
    or last_change.purchase_id is distinct from target_purchase_id
    or last_change.stock_out_id is distinct from target_stock_out_id
  then
    raise exception 'nothing_to_undo' using errcode = 'BQ019';
  end if;
  return last_change;
end;
$$;

create or replace function undo_purchase(
  target_business_id uuid,
  target_purchase_id uuid,
  expected_version integer
) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  last_change public.stock_changes;
  before jsonb;
begin
  perform public.lock_purchase(target_business_id, target_purchase_id, expected_version, true);
  last_change := public.require_last_change(target_business_id, target_purchase_id => target_purchase_id);
  before := public.purchase_snapshot(target_business_id, target_purchase_id);

  if last_change.action = 'created' then
    perform public.undo_new_purchase(target_business_id, target_purchase_id, last_change.before);
  elsif last_change.action = 'corrected' then
    perform public.write_purchase(target_business_id, target_purchase_id, last_change.before);
  else
    perform public.close_purchase(target_business_id, target_purchase_id, 'active');
  end if;

  perform public.record_stock_change(target_business_id, 'undone', before,
    changed_purchase_id => target_purchase_id);
  return expected_version + 1;
end;
$$;

create or replace function undo_stock_out(
  target_business_id uuid,
  target_stock_out_id uuid,
  expected_version integer
) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.stock_outs :=
    public.lock_stock_out(target_business_id, target_stock_out_id, expected_version, true);
  last_change public.stock_changes :=
    public.require_last_change(target_business_id, target_stock_out_id => target_stock_out_id);
begin
  update public.stock_outs
  set status = case when last_change.action = 'created' then 'undone' else 'active' end::public.movement_status,
    quantity = coalesce((last_change.before ->> 'quantity')::numeric, quantity),
    version = version + 1
  where business_id = target_business_id and id = target_stock_out_id;
  perform public.require_stock(target_business_id, target.material_id);
  perform public.record_stock_change(target_business_id, 'undone',
    jsonb_build_object('quantity', target.quantity), changed_stock_out_id => target_stock_out_id);
  return target.version + 1;
end;
$$;

create index stock_changes_by_person on stock_changes (business_id, changed_by, id);

revoke all on function lock_purchase, lock_stock_out, require_last_change from public, anon, authenticated;
