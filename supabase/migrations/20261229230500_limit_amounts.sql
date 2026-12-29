create function has_few_decimals(amount numeric) returns boolean
language sql
immutable
as $$
  select scale(trim_scale(amount)) <= 8;
$$;

alter domain positive_amount add constraint positive_amount_decimals check (public.has_few_decimals(value));

alter table materials
  add constraint materials_low_stock_decimals check (public.has_few_decimals(low_stock_at)),
  add constraint materials_name_length check (char_length(name) <= 120);
alter table suppliers add constraint suppliers_name_length check (char_length(name) <= 120);
alter table products add constraint products_name_length check (char_length(name) <= 120);
alter table stock_outs add constraint stock_outs_note_length check (char_length(note) <= 500);

revoke all on function has_few_decimals from public, anon, authenticated;
