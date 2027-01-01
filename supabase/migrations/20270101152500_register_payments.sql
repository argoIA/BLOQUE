create function save_payment(new_payment public.payments) returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  left_over numeric;
begin
  new_payment.status := 'active';
  new_payment.version := 1;
  new_payment.created_by := auth.uid();
  new_payment.created_at := now();
  new_payment.updated_at := now();
  insert into public.payments values (new_payment.*);

  select owed into left_over from public.order_balances(new_payment.business_id)
  where order_id = new_payment.order_id;
  insert into public.order_events (business_id, order_id, kind, total, owed, payment_id, happened_by)
  values (new_payment.business_id, new_payment.order_id, 'paid', new_payment.value, left_over, new_payment.id, auth.uid());
  return jsonb_build_object('version', 1, 'value', new_payment.value::text, 'owed', left_over::text);
end;
$$;

create function register_payment(
  target_business_id uuid,
  new_payment_id uuid,
  target_order_id uuid,
  is_whole boolean,
  paid_amount numeric,
  paid_currency public.currency_code,
  paid_with public.payment_method,
  paid_day date,
  chosen_rate_kind public.rate_kind default null,
  custom_rate numeric default null
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  target public.orders := public.find_own_order(public.lock_as_member(target_business_id), target_order_id);
  known public.payments;
  new_payment public.payments;
  left_before numeric;
  request jsonb := jsonb_build_object('order_id', target_order_id, 'is_whole', is_whole, 'amount', trim_scale(paid_amount),
    'currency', paid_currency, 'method', paid_with, 'paid_on', paid_day, 'rate_kind', chosen_rate_kind,
    'rate', trim_scale(custom_rate));
begin
  select owed into left_before from public.order_balances(target_business_id) where order_id = target.id;
  select * into known from public.payments where business_id = target_business_id and id = new_payment_id;
  if found then
    perform public.require_same_request(known.created_with, request);
    return jsonb_build_object('version', known.version, 'value', known.value::text, 'owed', left_before::text);
  end if;

  if target.status <> 'delivered' then
    raise exception 'stale_version' using errcode = 'BQ011';
  end if;
  perform public.require_past_date(paid_day);

  new_payment.business_id := target_business_id;
  new_payment.id := new_payment_id;
  new_payment.order_id := target.id;
  new_payment.currency := paid_currency;
  new_payment.method := paid_with;
  new_payment.paid_on := paid_day;
  new_payment.created_with := request;
  select kind, rate, rate_on into new_payment.rate_kind, new_payment.rate, new_payment.rate_on
  from public.choose_rate(paid_currency, chosen_rate_kind, custom_rate, paid_day);

  if is_whole then
    new_payment.value := paid_amount;
    new_payment.amount := round(paid_amount * coalesce(new_payment.rate, 1), 2);
  else
    new_payment.value := round(paid_amount / coalesce(new_payment.rate, 1), 2);
    new_payment.amount := paid_amount;
  end if;
  if new_payment.value > left_before or (is_whole and new_payment.value <> left_before) then
    raise exception 'more_than_owed' using errcode = 'BQ029', detail = jsonb_build_object('owed', left_before::text)::text;
  end if;
  return public.save_payment(new_payment);
end;
$$;

create function cancel_payment(target_business_id uuid, target_payment_id uuid, expected_version integer) returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller public.members := public.lock_as_member(target_business_id);
  target public.payments;
  left_over numeric;
begin
  select * into target from public.payments where business_id = target_business_id and id = target_payment_id;
  if not found then
    raise exception 'payment_not_found' using errcode = 'BQ002';
  end if;
  perform public.find_own_order(caller, target.order_id);
  if caller.role <> 'owner' then
    raise exception 'owner_required' using errcode = 'BQ003';
  end if;
  if target.version is distinct from expected_version or target.status <> 'active' then
    raise exception 'stale_version' using errcode = 'BQ011';
  end if;

  update public.payments set status = 'cancelled', cancelled_on = public.venezuela_today(), version = version + 1
  where business_id = target_business_id and id = target_payment_id;
  select owed into left_over from public.order_balances(target_business_id) where order_id = target.order_id;
  insert into public.order_events (business_id, order_id, kind, total, owed, payment_id, happened_by)
  values (target_business_id, target.order_id, 'payment_cancelled', target.value, left_over, target.id, auth.uid());
  return target.version + 1;
end;
$$;

revoke all on function save_payment, register_payment, cancel_payment from public, anon, authenticated;
grant execute on function register_payment, cancel_payment to authenticated;
