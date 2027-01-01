create function deliver_order(
  target_business_id uuid,
  target_order_id uuid,
  expected_version integer,
  received jsonb
) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.orders := public.lock_order(target_business_id, target_order_id, expected_version);
  total_before numeric := public.order_total(target_business_id, target_order_id);
begin
  update public.order_lines as lines set delivered = coalesce((
    select (value ->> 'quantity')::integer from jsonb_array_elements(received)
    where (value ->> 'product_id')::uuid = lines.product_id
  ), 0)
  where lines.business_id = target_business_id and lines.order_id = target_order_id;

  if public.order_total(target_business_id, target_order_id) = 0 then
    raise exception 'nothing_delivered' using errcode = 'BQ027';
  end if;
  perform public.require_order_stock(target_business_id, target_order_id, true);

  update public.orders
  set status = 'delivered', delivered_on = public.venezuela_today(), version = version + 1,
    credit_days = (select credit_days from public.clients where business_id = target_business_id and id = target.client_id)
  where business_id = target_business_id and id = target_order_id;
  perform public.record_order_event(target, 'delivered', total_before);
  return target.version + 1;
end;
$$;

create function cancel_order(
  target_business_id uuid,
  target_order_id uuid,
  expected_version integer,
  reason text
) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.orders := public.lock_order(target_business_id, target_order_id, expected_version);
begin
  update public.orders
  set status = 'cancelled', cancelled_on = public.venezuela_today(), version = version + 1
  where business_id = target_business_id and id = target_order_id;
  perform public.record_order_event(target, 'cancelled', event_note => reason);
  return target.version + 1;
end;
$$;

revoke all on function deliver_order, cancel_order from public, anon, authenticated;
grant execute on function deliver_order, cancel_order to authenticated;
