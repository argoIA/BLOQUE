begin;
\ir setup.psql
select no_plan();

select tests.act_as('maria');
select is(tests.buy('p1', tests.today(), jsonb_build_array(tests.line('ajo', 10, 10, 42)), 'Agro Mérida'), 1, 'INV-30: an owner loads a purchase');
select is(tests.take('s1', 'ajo', 2), 1, 'INV-30: an owner takes stock out');
select is(public.create_product(tests.id('caracas'), tests.id('malla'), 'Malla de ajo 100 g', 0.70,
  jsonb_build_array(jsonb_build_object('material_id', tests.id('ajo'), 'quantity', 0.105))), 1, 'PROD-09: an owner creates a product');

create temporary table owner_calls (name text, query text);
grant select on owner_calls to public;
insert into owner_calls values
  ('add_purchase', $$select tests.buy('px', tests.today(), jsonb_build_array(tests.line('ajo', 1, 1, 1)))$$),
  ('correct_purchase', $$select public.correct_purchase(tests.id('caracas'), tests.id('p1'), 1, tests.today(), 'USD', '[{}]')$$),
  ('cancel_purchase', $$select public.cancel_purchase(tests.id('caracas'), tests.id('p1'), 1)$$),
  ('undo_purchase', $$select public.undo_purchase(tests.id('caracas'), tests.id('p1'), 1)$$),
  ('take_out_stock', $$select tests.take('sx', 'ajo', 1)$$),
  ('correct_stock_out', $$select public.correct_stock_out(tests.id('caracas'), tests.id('s1'), 1, 1)$$),
  ('cancel_stock_out', $$select public.cancel_stock_out(tests.id('caracas'), tests.id('s1'), 1)$$),
  ('undo_stock_out', $$select public.undo_stock_out(tests.id('caracas'), tests.id('s1'), 1)$$),
  ('update_material', $$select public.update_material(tests.id('caracas'), tests.id('ajo'), 1, 'x')$$),
  ('archive_material', $$select public.archive_material(tests.id('caracas'), tests.id('ajo'), 1)$$),
  ('restore_material', $$select public.restore_material(tests.id('caracas'), tests.id('ajo'), 1)$$),
  ('create_product', $$select public.create_product(tests.id('caracas'), tests.id('x'), 'x', 1, '[{}]')$$),
  ('update_product', $$select public.update_product(tests.id('caracas'), tests.id('malla'), 1, 'x', 1, '[{}]')$$),
  ('archive_product', $$select public.archive_product(tests.id('caracas'), tests.id('malla'), 1)$$),
  ('restore_product', $$select public.restore_product(tests.id('caracas'), tests.id('malla'), 1)$$),
  ('find_material_movements', $$select * from public.find_material_movements(tests.id('caracas'), tests.id('ajo'))$$),
  ('find_purchase', $$select * from public.find_purchase(tests.id('caracas'), tests.id('p1'))$$),
  ('find_price_history', $$select * from public.find_price_history(tests.id('caracas'))$$),
  ('find_saved_changes', $$select * from public.find_saved_changes(tests.id('caracas'))$$),
  ('find_suppliers', $$select * from public.find_suppliers(tests.id('caracas'))$$),
  ('find_cost_rises', $$select * from public.find_cost_rises(tests.id('caracas'), tests.id('p1'))$$);
create temporary table member_calls (name text, query text);
grant select on member_calls to public;
insert into member_calls values
  ('find_materials', $$select * from public.find_materials(tests.id('caracas'))$$),
  ('find_products', $$select * from public.find_products(tests.id('caracas'))$$);

select tests.act_as('luis');
select throws_ok(query, 'BQ003', 'owner_required', 'INV-30/PROD-09: a seller is refused by ' || name) from owner_calls;
select results_eq(
  $$select name, trim_scale(stock), trim_scale(stock_after_purchase), is_low from public.find_materials(tests.id('caracas'))$$,
  $$values ('ajo', 98::numeric, 100::numeric, false)$$, 'INV-31: a seller sees what is left');
select ok((select num_nonnulls(version, low_stock_at, average_cost, stock_value, packaging, content) = 0
  from public.find_materials(tests.id('caracas'))), 'INV-31: a seller receives no costs');
select results_eq(
  $$select name, price, enough_for_one from public.find_products(tests.id('caracas'))$$,
  $$values ('Malla de ajo 100 g', 0.70, true)$$, 'PROD-10: a seller sees name, price and whether one can be made');
select ok((select num_nonnulls(version, cost, materials) = 0 from public.find_products(tests.id('caracas'))),
  'PROD-10: a seller receives no costs, materials or suppliers');

select tests.act_as('pedro');
select throws_ok(query, 'BQ002', 'business_not_found', 'an inactive owner is refused by ' || name)
  from (table owner_calls union all table member_calls) as calls;
select tests.act_as('rosa');
select throws_ok(query, 'BQ002', 'business_not_found', 'an owner of another business is refused by ' || name)
  from (table owner_calls union all table member_calls) as calls;
select tests.act_as_anonymous();
select throws_ok(query, '42501', null, 'without a session nobody uses ' || name)
  from (table owner_calls union all table member_calls) as calls;
select throws_ok($$select * from public.find_exchange_rates()$$, '42501', null, 'without a session nobody reads rates');

create temporary table inventory_tables as select unnest(array['materials', 'suppliers', 'purchases', 'purchase_lines',
  'stock_outs', 'stock_changes', 'products', 'product_materials', 'product_changes', 'exchange_rates']) as name;
reset role;
select ok(relrowsecurity, 'RLS is on in ' || relname) from pg_class
  where relnamespace = 'public'::regnamespace and relname in (select name from inventory_tables);
select ok(not has_table_privilege(who, 'public.' || name, what), who || ' cannot ' || what || ' ' || name)
  from inventory_tables, unnest(array['anon', 'authenticated']) as who,
    unnest(array['select', 'insert', 'update', 'delete', 'truncate']) as what;
select ok(not has_function_privilege('authenticated', 'public.save_exchange_rate(public.rate_kind, date, numeric, text)', 'execute'),
  'INV-10: people cannot write the rate');
select ok(has_function_privilege('service_role', 'public.save_exchange_rate(public.rate_kind, date, numeric, text)', 'execute'),
  'INV-10: the server can write the rate');
select is(array_agg(proname::text order by proname::text), array[
  'add_purchase', 'archive_material', 'archive_product', 'cancel_order', 'cancel_payment', 'cancel_purchase',
  'cancel_stock_out', 'correct_purchase', 'correct_stock_out', 'create_client', 'create_order', 'create_product',
  'deliver_order', 'find_clients', 'find_cost_rises', 'find_exchange_rates', 'find_material_movements',
  'find_materials', 'find_order', 'find_orders', 'find_payments', 'find_price_history', 'find_products',
  'find_purchase', 'find_reservations', 'find_saved_changes', 'find_suppliers', 'register_payment',
  'restore_material', 'restore_product', 'take_out_stock', 'undo_purchase', 'undo_stock_out', 'update_client',
  'update_material', 'update_order', 'update_product'], 'only the public operations are callable')
from pg_proc where pronamespace = 'public'::regnamespace and has_function_privilege('authenticated', oid, 'execute')
  and proname not in ('create_business', 'cancel_invitation', 'find_received_invitations', 'accept_invitation',
    'preview_invitation', 'find_members', 'find_invitations', 'invite_members', 'mark_invitations_emailed',
    'change_member', 'set_updated_at');

select tests.act_as('rosa');
select is(tests.buy('p1', tests.today(), jsonb_build_array(tests.line('ajo', 3, 1, 5)), 'Agro Mérida', 'merida'), 1,
  'the same ids in another business are free and reveal nothing');
select is((select count(*)::int from public.find_suppliers(tests.id('merida'))), 1, 'each business has its own suppliers');
select throws_ok($$select public.create_product(tests.id('merida'), tests.id('y'), 'Y', 1,
  jsonb_build_array(jsonb_build_object('material_id', tests.id('cebolla'), 'quantity', 1)))$$, 'BQ002', 'material_not_found',
  'a product cannot use a material that is not in its business');
select tests.act_as('maria');
select is(tests.stock('ajo'), 98::numeric, 'another business does not change this stock');

select * from finish();
rollback;
