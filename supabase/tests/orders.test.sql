begin;
\ir setup.psql
create function tests.sale(variadic parts text[]) returns jsonb language sql as $$
  select jsonb_agg(jsonb_build_object('product_id', tests.id(split_part(part, ':', 1)),
    'quantity', split_part(part, ':', 2)::integer, 'price', split_part(part, ':', 3)::numeric) order by turn)
  from unnest(parts) with ordinality as sent(part, turn)
$$;
create function tests.sell(order_name text, client text, variadic parts text[]) returns text language sql as $$
  select public.create_order(tests.id('caracas'), tests.id(order_name), tests.id(client), tests.sale(variadic parts)) ->> 'code'
$$;
create function tests.deliver(order_name text, version integer, variadic parts text[]) returns integer language sql as $$
  select public.deliver_order(tests.id('caracas'), tests.id(order_name), version, tests.sale(variadic parts))
$$;
create function tests.left_to_sell(product text) returns integer language sql as $$
  select available from public.find_products(tests.id('caracas')) where id = tests.id(product)
$$;
create function tests.order_row(order_name text) returns jsonb language sql as $$
  select to_jsonb(found) from public.find_orders(tests.id('caracas')) as found where id = tests.id(order_name)
$$;
grant execute on all functions in schema tests to public;
select no_plan();

select tests.act_as('maria');
select tests.buy('p1', tests.today() - 5, jsonb_build_array(tests.line('ajo', 10, 10, 40)));
select public.create_product(tests.id('caracas'), tests.id('chica'), 'Malla chica', 1.2, jsonb_build_array(jsonb_build_object('material_id', tests.id('ajo'), 'quantity', 0.1)));
select public.create_product(tests.id('caracas'), tests.id('grande'), 'Malla grande', 5, jsonb_build_array(jsonb_build_object('material_id', tests.id('ajo'), 'quantity', 0.5)));
select public.create_client(tests.id('caracas'), tests.id('colina'), 'Mercado La Colina', 8);
select tests.act_as('luis');
select public.create_client(tests.id('caracas'), tests.id('avila'), 'Supermercado El Ávila', 15);

select is(tests.sell('o1', 'avila', 'chica:500:1.2', 'grande:40:5'), 'SEA-1', 'ORD-07: the number has the initials of the client');
select is(tests.sell('o1', 'avila', 'chica:500:1.2', 'grande:40:5'), 'SEA-1', 'ORD-09: a repeated send is accepted');
select throws_ok($$select tests.sell('o1', 'avila', 'chica:1:1.2')$$, 'BQ022', null, 'ORD-09: the same id with other content is refused');
select is(tests.stock('ajo'), 100::numeric, 'ORD-05: what is set apart is still in the warehouse');
select is(tests.left_to_sell('grande'), 60, 'ORD-05: and it is not available to sell');
select is(tests.order_row('o1') ->> 'total', '800.0', 'ORD-04: the total is what was agreed');
select is(tests.detail($$select tests.sell('o2', 'avila', 'chica:200:1.2', 'grande:40:5')$$),
  jsonb_build_object('lines', jsonb_build_array(
    jsonb_build_object('product_id', tests.id('chica'), 'name', 'Malla chica', 'max', 100),
    jsonb_build_object('product_id', tests.id('grande'), 'name', 'Malla grande', 'max', 20))), 'ORD-06: it says how many there are of each');
select is(tests.order_row('o2'), null, 'ORD-06: and the order is not created');
select is(tests.detail($$select tests.sell('o2', 'avila', 'chica:10:1')$$) #>> '{lines,0,price}', '1.2', 'ORD-04: a price that changed is told');
select throws_ok($$select public.create_order(tests.id('caracas'), tests.id('x'), tests.id('avila'), '[]')$$, 'BQ020', null, 'ORD-01: an order has a product');
select throws_ok($$select tests.sell('x', 'avila', 'chica:1:1.2', 'chica:2:1.2')$$, 'BQ021', null, 'ORD-01: only once each');
select throws_ok($$select tests.sell('x', 'avila', 'chica:0:1.2')$$, '23514', null, 'ORD-01: the quantity is more than zero');
select throws_ok($$select tests.sell('x', 'colina', 'chica:1:1.2')$$, 'BQ002', null, 'ORD-18: a seller does not sell to the client of another');
select results_eq($$select last_order #>> '{lines,0,quantity}' from public.find_clients(tests.id('caracas'))$$, $$values ('500')$$, 'ORD-02: the last order of the client is known');

select tests.act_as('maria');
select is(tests.sell('o3', 'colina', 'grande:10:5'), 'MLC-2', 'ORD-07: the number is shared by the whole business');
select is((select count(*)::int from public.find_orders(tests.id('caracas'))), 2, 'ORD-18: an owner sees them all');
select tests.act_as('luis');
select is((select count(*)::int from public.find_orders(tests.id('caracas'))), 1, 'ORD-18: a seller sees those of their clients');
select throws_ok($$select * from public.find_order(tests.id('caracas'), tests.id('o3'))$$, 'BQ002', null, 'ORD-18: another is not found');
select throws_ok($$select public.cancel_order(tests.id('caracas'), tests.id('o3'), 1, 'x')$$, 'BQ002', null, 'ORD-18: nor cancelled');
select tests.act_as('rosa');
select throws_ok($$select * from public.find_orders(tests.id('caracas'))$$, 'BQ002', null, 'ORD-18: another business does not see them');

select tests.act_as('maria');
select public.update_product(tests.id('caracas'), tests.id('chica'), 1, 'Malla chica', 2, jsonb_build_array(jsonb_build_object('material_id', tests.id('ajo'), 'quantity', 0.2)));
select is(public.update_order(tests.id('caracas'), tests.id('o1'), 1, tests.sale('chica:100:2')), 2, 'ORD-10: an order is corrected');
select is(tests.order_row('o1') ->> 'total', '120.0', 'ORD-10: what it had keeps its price');
select is(tests.left_to_sell('grande'), 170, 'ORD-04 and ORD-10: and what it took');
select throws_ok($$select public.update_order(tests.id('caracas'), tests.id('o1'), 1, tests.sale('chica:1:2'))$$, 'BQ011', null, 'ORD-14: the second change is refused');
select throws_ok($$select public.archive_material(tests.id('caracas'), tests.id('ajo'), 1)$$, 'BQ015', null, 'ORD-05: what is sold is not retired');

select throws_ok($$select tests.deliver('o1', 2, 'chica:0:0')$$, 'BQ027', null, 'ORD-12: nothing is not a delivery');
select throws_ok($$select tests.deliver('o1', 2, 'chica:101:0')$$, '23514', null, 'ORD-12: nobody receives more than they asked for');
select is(tests.deliver('o1', 2, 'chica:80:0'), 3, 'ORD-12: an order is delivered in part');
select is(tests.stock('ajo'), 92::numeric, 'ORD-11: the delivery leaves the warehouse');
select is(tests.left_to_sell('grande'), 174, 'ORD-12: the rest is available again');
select results_eq($$select total::numeric, delivered_on, due_on from public.find_orders(tests.id('caracas')) where id = tests.id('o1')$$,
  $$values (96::numeric, tests.today(), tests.today() + 15)$$, 'ORD-11 and ORD-12: it is due for what was received');
select public.update_client(tests.id('caracas'), tests.id('avila'), 1, 'El Ávila', 30);
select is(tests.order_row('o1') ->> 'due_on', (tests.today() + 15)::text, 'CLI-03: a new term does not touch what was delivered');
select is(tests.order_row('o1') ->> 'code', 'SEA-1', 'ORD-07: nor does a new name');
select throws_ok($$select public.update_order(tests.id('caracas'), tests.id('o1'), 3, tests.sale('chica:1:2'))$$, 'BQ011', null, 'ORD-10: a delivered order is not corrected');
select throws_ok($$select public.cancel_order(tests.id('caracas'), tests.id('o1'), 3, 'x')$$, 'BQ011', null, 'ORD-13: nor cancelled');
select is(tests.detail($$select public.cancel_purchase(tests.id('caracas'), tests.id('p1'), 1)$$) ->> 'reason', 'already_out', 'INV-19: what was delivered counts as gone');

select throws_ok($$select public.cancel_order(tests.id('caracas'), tests.id('o3'), 1, ' ')$$, '23514', null, 'ORD-13: cancelling needs a reason');
select is(tests.take('dano', 'ajo', 90), 1, 'ORD-19: what was set apart can be taken out');
select is(tests.detail($$select tests.deliver('o3', 1, 'grande:10:0')$$) #>> '{lines,0,max}', '4', 'ORD-19: then the delivery says how many there are');
select is(public.cancel_order(tests.id('caracas'), tests.id('o3'), 1, 'No lo quiso'), 2, 'ORD-13: an order is cancelled');
select is(tests.left_to_sell('grande'), 4, 'ORD-13: and its goods are available again');
select results_eq($$select event ->> 'kind', event ->> 'note', event ->> 'by' from public.find_order(tests.id('caracas'), tests.id('o3')), jsonb_array_elements(events) as event$$,
  $$values ('cancelled', 'No lo quiso', 'Maria Prueba'), ('created', null, 'Maria Prueba')$$, 'ORD-15: everything is in its history');
select is((select string_agg(event ->> 'kind', ',') from public.find_order(tests.id('caracas'), tests.id('o1')), jsonb_array_elements(events) as event), 'delivered,edited,created', 'ORD-15: with every change');

select public.create_client(tests.id('caracas'), tests.id('makro'), 'Makro');
select is(tests.sell('o4', 'makro', 'grande:1:5'), 'MA-3', 'ORD-07: one word gives two letters');
select is(tests.detail($$select public.archive_product(tests.id('caracas'), tests.id('grande'), 1)$$), null, 'a product with orders can be archived');
select public.archive_product(tests.id('caracas'), tests.id('chica'), 2);
select is(tests.detail($$select public.archive_material(tests.id('caracas'), tests.id('ajo'), 1)$$) ->> 'products', null, 'the product is not in use');
select throws_ok($$select tests.sell('o5', 'makro', 'chica:1:2')$$, 'BQ026', null, 'ORD-01: what is not sold any more cannot be ordered');

reset role;
select ok(relrowsecurity, 'RLS is on in ' || relname) from pg_class where relname in ('orders', 'order_lines', 'order_line_materials', 'order_events');
select ok(not has_table_privilege(who, 'public.' || name, 'select, insert, update, delete'), who || ' cannot touch ' || name)
  from unnest(array['anon', 'authenticated']) as who, unnest(array['orders', 'order_lines', 'order_line_materials', 'order_events', 'clients', 'client_changes']) as name;
select * from finish();
rollback;
