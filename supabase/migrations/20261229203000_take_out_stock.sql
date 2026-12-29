create function lock_stock_out(target_business_id uuid, target_stock_out_id uuid, expected_version integer)
returns public.stock_outs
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
  if target.status = 'cancelled' then
    raise exception 'already_cancelled' using errcode = 'BQ012';
  end if;
  return target;
end;
$$;

create function take_out_stock(
  target_business_id uuid,
  new_stock_out_id uuid,
  target_material_id uuid,
  new_quantity numeric,
  new_reason public.stock_out_reason,
  new_note text default null,
  new_taken_on date default null
) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  known_version integer;
  material_state public.material_status;
  day date := coalesce(new_taken_on, public.venezuela_today());
begin
  perform public.require_active_owner(target_business_id);

  select version into known_version from public.stock_outs
  where business_id = target_business_id and id = new_stock_out_id;
  if found then
    return known_version;
  end if;

  select status into material_state from public.materials
  where business_id = target_business_id and id = target_material_id and status <> 'undone';
  if not found then
    raise exception 'material_not_found' using errcode = 'BQ002';
  end if;
  if material_state = 'archived' then
    raise exception 'material_archived' using errcode = 'BQ016';
  end if;
  perform public.require_past_date(day);

  insert into public.stock_outs (business_id, id, material_id, taken_on, quantity, reason, note, created_by)
  values (target_business_id, new_stock_out_id, target_material_id, day, new_quantity, new_reason,
    nullif(btrim(new_note), ''), auth.uid());
  perform public.require_stock(target_business_id, target_material_id, new_quantity);
  perform public.record_stock_change(target_business_id, 'created', changed_stock_out_id => new_stock_out_id);
  return 1;
end;
$$;

create function correct_stock_out(
  target_business_id uuid,
  target_stock_out_id uuid,
  expected_version integer,
  new_quantity numeric
) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.stock_outs := public.lock_stock_out(target_business_id, target_stock_out_id, expected_version);
begin
  update public.stock_outs set quantity = new_quantity, version = version + 1
  where business_id = target_business_id and id = target_stock_out_id;
  perform public.require_stock(target_business_id, target.material_id, new_quantity);
  perform public.record_stock_change(target_business_id, 'corrected',
    jsonb_build_object('quantity', target.quantity), changed_stock_out_id => target_stock_out_id);
  return target.version + 1;
end;
$$;

create function cancel_stock_out(target_business_id uuid, target_stock_out_id uuid, expected_version integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.stock_outs := public.lock_stock_out(target_business_id, target_stock_out_id, expected_version);
begin
  update public.stock_outs set status = 'cancelled', version = version + 1
  where business_id = target_business_id and id = target_stock_out_id;
  perform public.record_stock_change(target_business_id, 'cancelled',
    jsonb_build_object('quantity', target.quantity), changed_stock_out_id => target_stock_out_id);
  return target.version + 1;
end;
$$;

create function undo_stock_out(target_business_id uuid, target_stock_out_id uuid, expected_version integer)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.stock_outs := public.lock_stock_out(target_business_id, target_stock_out_id, expected_version);
  last_change public.stock_changes;
begin
  select * into last_change from public.stock_changes
  where business_id = target_business_id and stock_out_id = target_stock_out_id
  order by id desc limit 1;

  if last_change.action not in ('created', 'corrected') then
    raise exception 'nothing_to_undo' using errcode = 'BQ019';
  end if;

  update public.stock_outs
  set status = case when last_change.action = 'created' then 'undone' else status end,
    quantity = coalesce((last_change.before ->> 'quantity')::numeric, quantity),
    version = version + 1
  where business_id = target_business_id and id = target_stock_out_id;
  perform public.require_stock(target_business_id, target.material_id);
  perform public.record_stock_change(target_business_id, 'undone',
    jsonb_build_object('quantity', target.quantity), changed_stock_out_id => target_stock_out_id);
  return target.version + 1;
end;
$$;

revoke all on function lock_stock_out, take_out_stock, correct_stock_out, cancel_stock_out, undo_stock_out
  from public, anon, authenticated;
grant execute on function take_out_stock, correct_stock_out, cancel_stock_out, undo_stock_out to authenticated;
