begin;
\ir setup.psql
create function tests.pay(payment text, order_name text, amount numeric, is_whole boolean default false, day date default tests.today(),
  currency text default 'USD', kind text default null, rate numeric default null) returns jsonb language sql as $$
  select public.register_payment(tests.id('caracas'), tests.id(payment), tests.id(order_name), is_whole, amount,
    currency::public.currency_code, 'transfer', day, kind::public.rate_kind, rate) - 'version'
$$;
create function tests.order_for(order_name text, client text, quantity integer) returns integer language sql as $$
  select (public.create_order(tests.id('caracas'), tests.id(order_name), tests.id(client),
    jsonb_build_array(jsonb_build_object('product_id', tests.id('malla'), 'quantity', quantity, 'price', 2.5))) ->> 'version')::integer
$$;
create function tests.hand(order_name text, quantity integer, method text default null) returns integer language sql as $$
  select public.deliver_order(tests.id('caracas'), tests.id(order_name), 1,
    jsonb_build_array(jsonb_build_object('product_id', tests.id('malla'), 'quantity', quantity)), method::public.payment_method)
$$;
create function tests.money(order_name text) returns text language sql as $$
  select concat_ws(' ', trim_scale(total), trim_scale(paid), trim_scale(owed), paid_on = tests.today())
  from public.find_orders(tests.id('caracas')) where id = tests.id(order_name)
$$;
grant execute on all functions in schema tests to public;
select no_plan();

select tests.act_as('maria');
select tests.buy('p1', tests.today() - 5, jsonb_build_array(tests.line('ajo', 10, 100, 40)));
select public.create_product(tests.id('caracas'), tests.id('malla'), 'Malla', 2.5, jsonb_build_array(jsonb_build_object('material_id', tests.id('ajo'), 'quantity', 0.1)));
select public.create_client(tests.id('caracas'), tests.id('colina'), 'Mercado La Colina', 8);
select tests.act_as('luis');
select public.create_client(tests.id('caracas'), tests.id('avila'), 'El Ávila', 15);
select public.create_client(tests.id('caracas'), tests.id('flor'), 'Doña Flor');

select tests.order_for('o1', 'avila', 40), tests.order_for('o2', 'flor', 10), tests.order_for('o3', 'avila', 4);
select throws_ok($$select tests.pay('x', 'o1', 10)$$, 'BQ011', null, 'PAY-01: an order that is not delivered is not paid');
select throws_ok($$select tests.hand('o1', 40, 'cash')$$, 'BQ011', null, 'PAY-09: who has a term does not pay when it is delivered');
select tests.hand('o1', 40);
select is(tests.money('o1'), '100 0 100', 'PAY-02: it is owed since it is delivered');
select is(tests.pay('a', 'o1', 60), '{"value": "60.00", "owed": "40.00"}', 'PAY-02: a part is paid');
select is(tests.pay('a', 'o1', 60), '{"value": "60.00", "owed": "40.00"}', 'PAY-06: a repeated send is accepted');
select is(tests.money('o1'), '100 60 40', 'PAY-06: and counts once');
select throws_ok($$select tests.pay('a', 'o1', 30)$$, 'BQ022', null, 'PAY-06: the same id with other content is refused');
select is(tests.detail($$select tests.pay('b', 'o1', 40.01)$$) ->> 'owed', '40.00', 'PAY-02: never more than what is owed');
select is(tests.detail($$select tests.pay('b', 'o1', 100, true)$$) ->> 'owed', '40.00', 'PAY-02: a whole payment is for what is owed now');
select throws_ok($$select tests.pay('b', 'o1', 0)$$, '23514', null, 'PAY-02: a payment is more than zero');
select throws_ok($$select tests.pay('b', 'o1', 1, day => tests.today() + 1)$$, 'BQ017', null, 'PAY-03: not in the future');
select throws_ok($$select tests.pay('b', 'o1', 1, currency => 'VES', kind => 'bcv_usd')$$, 'BQ018', null, 'PAY-04: bolivars need a rate');
select is(tests.pay('b', 'o1', 1000, currency => 'VES', kind => 'custom', rate => 300), '{"value": "3.33", "owed": "36.67"}', 'PAY-04: bolivars are turned into dollars');
select is(tests.pay('c', 'o1', 36.67, true, tests.today() - 1, 'VES', 'custom', 297.13), '{"value": "36.67", "owed": "0.00"}', 'PAY-04: a whole payment in bolivars leaves nothing');
select results_eq($$select amount, currency::text, is_whole from public.find_payments(tests.id('caracas')) where id = tests.id('c')$$,
  $$values (10895.76, 'VES', false)$$, 'PAY-04: and it keeps what was paid');
select is(tests.money('o1'), '100 100 0 t', 'PAY-05: then the order is paid');
select is(tests.detail($$select tests.pay('d', 'o1', 1)$$) ->> 'owed', '0.00', 'PAY-02: and it does not take more');

select throws_ok($$select tests.hand('o2', 10)$$, 'BQ011', null, 'PAY-09: who pays when it is delivered says how');
select tests.hand('o2', 8, 'mobile_payment');
select is(tests.money('o2'), '20 20 0 t', 'PAY-09: and the payment is registered with the delivery');
select is((select string_agg(event ->> 'kind' || coalesce(':' || (event ->> 'method'), ''), ',')
  from public.find_order(tests.id('caracas'), tests.id('o2')), jsonb_array_elements(events) as event),
  'paid:mobile_payment,delivered,created', 'PAY-07: it is in the history of the order');
select throws_ok($$select public.cancel_payment(tests.id('caracas'), tests.id('a'), 1)$$, 'BQ003', null, 'PAY-07: a seller does not cancel payments');

select tests.act_as('maria');
select tests.order_for('o4', 'colina', 10), tests.hand('o4', 10);
select is(tests.pay('m', 'o4', 25, true), '{"value": "25", "owed": "0.0"}', 'PAY-08: an owner registers any payment');
select tests.act_as('luis');
select throws_ok($$select tests.pay('n', 'o4', 1)$$, 'BQ002', null, 'PAY-08: a seller only those of their clients');
select throws_ok($$select public.cancel_payment(tests.id('caracas'), tests.id('m'), 1)$$, 'BQ002', null, 'PAY-08: another does not exist');
select is((select count(*)::int from public.find_payments(tests.id('caracas'))), 4, 'PAY-08: nor is it seen');
select tests.act_as('rosa');
select throws_ok($$select * from public.find_payments(tests.id('caracas'))$$, 'BQ002', null, 'PAY-08: nor from another business');

select tests.act_as('maria');
select is((select count(*)::int from public.find_payments(tests.id('caracas'))), 5, 'PAY-08: an owner sees them all');
select is(public.cancel_payment(tests.id('caracas'), tests.id('a'), 1), 2, 'PAY-07: an owner cancels a payment');
select is(tests.money('o1'), '100 40 60', 'PAY-07: and it is owed again');
select throws_ok($$select public.cancel_payment(tests.id('caracas'), tests.id('a'), 2)$$, 'BQ011', null, 'PAY-07: only once');
select is((select status::text from public.find_payments(tests.id('caracas')) where id = tests.id('a')), 'cancelled', 'PAY-07: it is still in the list');
select is((select events -> 0 ->> 'kind' from public.find_order(tests.id('caracas'), tests.id('o1'))), 'payment_cancelled', 'PAY-07: and in the history');

select results_eq($$select name, trim_scale(owed), trim_scale(overdue), overdue_count from public.find_clients(tests.id('caracas'))$$,
  $$values ('Doña Flor', 0::numeric, 0::numeric, 0), ('El Ávila', 60, 0, 0), ('Mercado La Colina', 0, 0, 0)$$, 'PAY-10: each client says what they owe');
reset role;
update public.orders set delivered_on = tests.today() - 16 where id = tests.id('o1');
select tests.act_as('maria');
select results_eq($$select trim_scale(overdue), overdue_count from public.find_clients(tests.id('caracas')) where id = tests.id('avila')$$,
  $$values (60::numeric, 1)$$, 'PAY-10: and what is overdue');

select results_eq($$select code, trim_scale(quantity) from public.find_reservations(tests.id('caracas'), tests.id('ajo'))$$,
  $$values ('EA-3', 0.4)$$, 'INV-36: the orders that hold a material are known');
select is((select trim_scale(reserved) from public.find_materials(tests.id('caracas'))), 0.4, 'INV-36: and how much they hold');
select results_eq($$select note, client_name, trim_scale(quantity), trim_scale(unit_cost) from public.find_material_movements(tests.id('caracas'), tests.id('ajo')) where kind = 'order' and note <> 'EA-1' order by note$$,
  $$values ('DF-2', 'Doña Flor', 0.8, 0.4), ('MLC-4', 'Mercado La Colina', 1, 0.4)$$, 'INV-04: a delivery is a movement');
select tests.act_as('luis');
select throws_ok($$select * from public.find_reservations(tests.id('caracas'), tests.id('ajo'))$$, 'BQ003', null, 'INV-36: only for an owner');

reset role;
select ok(relrowsecurity, 'RLS is on in payments') from pg_class where relname = 'payments';
select ok(not has_table_privilege(who, 'public.payments', 'select, insert, update, delete'), who || ' cannot touch payments')
  from unnest(array['anon', 'authenticated']) as who;
select * from finish();
rollback;
