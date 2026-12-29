begin;
\ir setup.psql
create function tests.uses(material text, quantity numeric) returns jsonb language sql as $$
  select jsonb_build_array(jsonb_build_object('material_id', tests.id(material), 'quantity', quantity))
$$;
select no_plan();
select tests.act_as('maria');
select tests.buy('p1', tests.today() - 2, jsonb_build_array(tests.line('ajo', 10, 10, 42), tests.line('malla', 1, 10, 5)), 'Agro');

select is(public.create_product(tests.id('caracas'), tests.id('m'), 'Malla de ajo', 0.70, tests.uses('ajo', 0.105)), 1, 'PROD-01: a product is created');
select is(public.create_product(tests.id('caracas'), tests.id('m'), 'Malla de ajo', 0.7, tests.uses('ajo', 0.105)), 1, 'PROD-12: a repeated send is accepted');
select throws_ok($$select public.create_product(tests.id('caracas'), tests.id('m'), 'Otra', 9, tests.uses('ajo', 1))$$, 'BQ022', 'id_reused', 'PROD-12: the same id with other content is refused');
select results_eq($$select name, price, cost, enough_for_one from public.find_products(tests.id('caracas'))$$,
  $$values ('Malla de ajo', 0.70, 0.441000, true)$$, 'PROD-03/12: there is one, and its cost comes from the average');
select is((select materials -> 0 -> 'suppliers' from public.find_products(tests.id('caracas'))), '["Agro"]', 'PROD-05: its suppliers are shown');
select throws_ok($$select public.create_product(tests.id('caracas'), tests.id('n'), 'MALLA de ájo', 1, tests.uses('ajo', 1))$$, 'BQ013', null, 'PROD-01: names do not repeat');
select throws_ok($$select public.create_product(tests.id('caracas'), tests.id('n'), 'N', 0, tests.uses('ajo', 1))$$, '23514', null, 'PROD-01: the price is above zero');
select throws_ok($$select public.create_product(tests.id('caracas'), tests.id('n'), 'N', 1, '[]')$$, 'BQ020', null, 'PROD-01: at least one material');
select throws_ok($$select public.create_product(tests.id('caracas'), tests.id('n'), 'N', 1, tests.uses('ajo', 0))$$, '23514', null, 'PROD-02: the quantity is above zero');
select throws_ok($$select public.create_product(tests.id('caracas'), tests.id('n'), 'N', 1, tests.uses('ajo', 1) || tests.uses('ajo', 2))$$, 'BQ021', null, 'PROD-02: a material does not repeat');
select is(public.create_product(tests.id('caracas'), tests.id('caro'), 'Saco', 1, tests.uses('ajo', 101)), 1, 'PROD-04: selling below cost is allowed');
select is((select enough_for_one from public.find_products(tests.id('caracas')) where name = 'Saco'), false, 'PROD-06: it says there is not enough for one');

select throws_ok($$select public.archive_material(tests.id('caracas'), tests.id('ajo'), 1)$$, 'BQ015', null, 'INV-28: a material in use cannot be put away');
select is(public.archive_product(tests.id('caracas'), tests.id('caro'), 1), 2, 'PROD-08: a product is no longer sold');
select tests.act_as('luis');
select results_eq($$select name from public.find_products(tests.id('caracas'))$$, array['Malla de ajo'], 'PROD-08: a seller does not see it');
select tests.act_as('maria');
select is(public.restore_product(tests.id('caracas'), tests.id('caro'), 2), 3, 'PROD-08: and it can be brought back');

select is(public.update_product(tests.id('caracas'), tests.id('caro'), 3, 'Mallas', 2, tests.uses('malla', 1)), 4, 'PROD-09: a product is edited');
select throws_ok($$select public.update_product(tests.id('caracas'), tests.id('caro'), 3, 'Z', 2, tests.uses('malla', 1))$$, 'BQ011', null, 'PROD-13: the second change is refused');
select public.archive_product(tests.id('caracas'), tests.id('caro'), 4);
select public.archive_material(tests.id('caracas'), tests.id('malla'), 1);
select throws_ok($$select public.create_product(tests.id('caracas'), tests.id('n'), 'N', 1, tests.uses('malla', 1))$$, 'BQ016', null, 'PROD-02: a material that is not used cannot be chosen');
select throws_ok($$select public.restore_product(tests.id('caracas'), tests.id('caro'), 5)$$, 'BQ016', null, 'PROD-08: nor brought back with one');

select tests.buy('p2', tests.today(), jsonb_build_array(tests.line('ajo', 10, 10, 80)), 'Agro');
select results_eq($$select name, previous_cost, cost, suggested_price from public.find_cost_rises(tests.id('caracas'), tests.id('p2'))$$,
  $$values ('Malla de ajo', 0.441000, 0.640500, 0.90)$$, 'INV-27/PROD-07: it says what costs more and proposes a price');
select is((select price from public.find_products(tests.id('caracas')) where name = 'Malla de ajo'), 0.70, 'PROD-07: the price does not change alone');
select is((select count(*)::int from public.find_cost_rises(tests.id('caracas'), tests.id('p1'))), 0, 'INV-27: a first purchase is not a rise');

reset role;
select is((select jsonb_agg(action order by id) from public.product_changes where product_id = tests.id('caro')),
  '["created", "archived", "restored", "edited", "archived"]', 'PROD-14: every change of a product is kept');
select results_eq($$select before ->> 'name', (before ->> 'price')::numeric, before #>> '{materials,0,material_id}', changed_by
  from public.product_changes where product_id = tests.id('caro') and action = 'edited'$$,
  $$values ('Saco', 1.0, tests.id('ajo')::text, tests.id('maria'))$$, 'PROD-14: with what it said before and who did it');

select * from finish();
rollback;
