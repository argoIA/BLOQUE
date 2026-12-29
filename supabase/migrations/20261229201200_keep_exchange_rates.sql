create function save_exchange_rate(
  published_kind public.rate_kind,
  published_on date,
  published_rate numeric,
  published_source text
) returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.exchange_rates (kind, rate_on, rate, source)
  values (published_kind, published_on, published_rate, published_source)
  on conflict (kind, rate_on) do update set rate = excluded.rate, source = excluded.source;
$$;

create function find_exchange_rates(on_date date default null) returns table (
  kind public.rate_kind,
  rate numeric,
  rate_on date,
  source text
)
language sql
stable
security definer
set search_path = ''
as $$
  select distinct on (exchange_rates.kind)
    exchange_rates.kind, exchange_rates.rate, exchange_rates.rate_on, exchange_rates.source
  from public.exchange_rates
  where exchange_rates.rate_on <= coalesce(on_date, public.venezuela_today())
  order by exchange_rates.kind, exchange_rates.rate_on desc;
$$;

create function choose_rate(
  paid_currency public.currency_code,
  chosen_kind public.rate_kind,
  custom_rate numeric,
  on_date date,
  out kind public.rate_kind,
  out rate numeric,
  out rate_on date
)
language plpgsql
stable
set search_path = ''
as $$
begin
  if paid_currency = 'USD' then
    return;
  end if;

  kind := chosen_kind;
  if chosen_kind = 'custom' then
    rate := custom_rate;
  else
    select found_rates.rate, found_rates.rate_on into rate, rate_on
    from public.find_exchange_rates(on_date) as found_rates
    where found_rates.kind = chosen_kind;
  end if;

  if rate is null then
    raise exception 'rate_missing' using errcode = 'BQ018';
  end if;
end;
$$;

revoke all on function save_exchange_rate, find_exchange_rates, choose_rate from public, anon, authenticated;
grant execute on function save_exchange_rate to service_role;
grant execute on function find_exchange_rates to authenticated;
