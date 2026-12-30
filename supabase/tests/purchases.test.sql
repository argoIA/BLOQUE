begin;
\ir setup.psql
select no_plan();
delete from public.exchange_rates;
select public.save_exchange_rate('bcv_usd', tests.today() - 3, 400, 'BCV');
select public.save_exchange_rate('bcv_usd', tests.today() - 1, 500, 'BCV');
select tests.act_as('maria');

select tests.buy('p1', tests.today() - 10, jsonb_build_array(tests.line('ajo', 10, 10, 40, 'Ajo Criollo')), 'Agro Mérida');
select is(tests.cost('ajo'), 4.0000, 'INV-04: the first purchase sets the cost');
select tests.take('s1', 'ajo', 50, tests.today() - 8);
select is(tests.cost('ajo'), 4.0000, 'INV-04: taking out does not change the cost');
select tests.buy('p2', tests.today() - 5, jsonb_build_array(tests.line('ajo', 5, 10, 60)), 'agro  merida');
select is(tests.stock('ajo'), 100::numeric, 'INV-04: stock comes from the movements');
select is(tests.cost('ajo'), 5.0000, 'INV-04: a purchase is averaged with what was left');
select tests.buy('p3', tests.today() - 9, jsonb_build_array(tests.line('ajo', 10, 10, 20)), 'Finca');
select is(tests.cost('ajo'), 3.7500, 'INV-04: a purchase with an earlier date counts on its date');
select tests.buy('p4', tests.today() - 8, jsonb_build_array(tests.line('ajo', 10, 10, 60)));
select is(tests.cost('ajo'), 4.3333, 'INV-04: on the same day purchases count before what was taken out');

select is((select count(*)::int from public.find_materials(tests.id('caracas'))), 1, 'INV-01: one material per name');
select is(public.add_purchase(tests.id('caracas'), tests.id('p5'), tests.today(), 'USD',
  jsonb_build_array(tests.line('otro', 1, 10, 36, ' AJÓ  criollo ')))
  #- '{materials,0,id}', jsonb_build_object('version', 1, 'materials', jsonb_build_array(jsonb_build_object('sent_id', tests.id('otro')))), 'INV-01: a known name without accents is accepted');
select is(tests.stock('ajo'), 310::numeric, 'INV-01: it adds to the known material');
select results_eq($$select name from public.find_suppliers(tests.id('caracas'))$$, array['Agro Mérida', 'Finca'],
  'INV-03: suppliers do not repeat');
select is(tests.buy('p5', tests.today(), jsonb_build_array(tests.line('otro', 1, 10.0, 36, ' AJÓ  criollo '))), 1, 'INV-14: a repeated send is accepted');
select is((select public.add_purchase(tests.id('caracas'), tests.id('p5'), tests.today(), 'USD',
  jsonb_build_array(tests.line('otro', 1, 10, 36, ' AJÓ  criollo '))) -> 'materials' -> 0 ->> 'id'), tests.id('ajo')::text,
  'INV-14: and it says again under which id the material is saved');
select throws_ok($$select tests.buy('p5', tests.today(), jsonb_build_array(tests.line('ajo', 99, 10, 36)))$$, 'BQ022', 'id_reused',
  'INV-14: the same id with other content is refused');
select is(tests.stock('ajo'), 310::numeric, 'INV-14: and it does not load twice');

select throws_ok($$select public.add_purchase(tests.id('caracas'), tests.id('e1'), tests.today(), 'USD',
  jsonb_build_array(tests.line('ajo', 1, 1, 1) || '{"measure":"unit"}'))$$, 'BQ014', 'measure_mismatch', 'INV-02: the measure does not change');
select throws_ok($$select tests.buy('e1', tests.today(), jsonb_build_array(tests.line('ajo', 0, 1, 1)))$$, '23514', null, 'INV-07: zero is refused');
select throws_ok($$select tests.buy('e1', tests.today(), jsonb_build_array(tests.line('ajo', 1, 1, -1)))$$, '23514', null, 'INV-07: a negative price is refused');
select throws_ok($$select tests.buy('e1', tests.today(), jsonb_build_array(tests.line('ajo', 'NaN', 1, 1)))$$, '23514', null, 'INV-07: what is not a number is refused');
select throws_ok($$select tests.buy('e1', tests.today(), jsonb_build_array(tests.line('ajo', 1, 1, 0.123456789)))$$, '23514', null, 'INV-05: no more than 8 decimals');
select throws_ok($$select tests.buy('e1', tests.today(), jsonb_build_array(tests.line('ajo', 1000000000000, 1, 1)))$$, '23514', null, 'INV-05: nor a million millions');
select throws_ok($$select tests.buy('e1', tests.today(), jsonb_build_array(tests.line('largo', 1, 1, 1, repeat('a', 121))))$$, '23514', null, 'INV-01: nor a name longer than 120');
select throws_ok($$select tests.buy('e1', tests.today(), '[]')$$, 'BQ020', 'lines_required', 'INV-07: at least one material arrives');
select throws_ok($$select tests.buy('e1', tests.today(), jsonb_build_array(tests.line('ajo', 1, 1, 1), tests.line('ajo', 1, 1, 1)))$$,
  'BQ021', 'repeated_material', 'a material appears once in a purchase');
select throws_ok($$select tests.buy('e1', tests.today() + 1, jsonb_build_array(tests.line('ajo', 1, 1, 1)))$$, 'BQ017', 'future_date', 'INV-08: tomorrow is refused');

select public.add_purchase(tests.id('caracas'), tests.id('bs'), tests.today() - 2, 'VES',
  jsonb_build_array(tests.line('laurel', 1, 10, 8000)), 'Hierbas', 'bcv_usd');
select is(tests.cost('laurel'), 2.0000, 'INV-05/10: bolívares use the last rate published before that day');
select is((select content ->> 'rate_on' from public.find_purchase(tests.id('caracas'), tests.id('bs'))), (tests.today() - 3)::text,
  'INV-10: the day of the rate is kept');
select is((select content -> 'lines' -> 0 -> 'price' from public.find_purchase(tests.id('caracas'), tests.id('bs'))), '8000'::jsonb,
  'INV-05: the price paid is kept');
select throws_ok($$select public.add_purchase(tests.id('caracas'), tests.id('e2'), tests.today() - 9, 'VES',
  jsonb_build_array(tests.line('laurel', 1, 1, 1)), null, 'bcv_usd')$$, 'BQ018', 'rate_missing', 'INV-10: without an earlier rate it has to be written');
select is(public.add_purchase(tests.id('caracas'), tests.id('own'), tests.today() - 9, 'VES',
  jsonb_build_array(tests.line('oregano', 1, 10, 7000)), null, 'custom', 700) -> 'version', '1'::jsonb, 'INV-09: another rate can be written');
select is(tests.cost('oregano'), 1.0000, 'INV-09: and it sets the cost in dollars');
select results_eq($$select last_currency::text, last_rate_kind::text, (materials -> 0 ->> 'price_usd')::numeric
  from public.find_suppliers(tests.id('caracas')) where name = 'Hierbas'$$, $$values ('VES', 'bcv_usd', 20::numeric)$$,
  'INV-11: a supplier remembers currency, rate and last price in dollars');

select results_eq($$select round(unit_cost, 2), round(previous_unit_cost, 2), is_latest, trim_scale(packages * content) * round(unit_cost, 2) = trim_scale(packages * price)
  from public.find_price_history(tests.id('caracas'), (select id from public.find_suppliers(tests.id('caracas')) where name = 'Agro Mérida'))$$,
  $$values (6.00, 4.00, true, true), (4.00, null, false, true)$$, 'INV-26: each price is compared with the previous one of that supplier');

reset role;
select public.save_exchange_rate('bcv_usd', tests.today() - 3, 410, 'BCV');
select tests.act_as('maria');
select is(public.correct_purchase(tests.id('caracas'), tests.id('bs'), 1, tests.today() - 2, 'VES',
  jsonb_build_array(tests.line('laurel', 2, 10, 8000)), 'Hierbas', 'bcv_usd'), 2, 'INV-18: a purchase is corrected');
select is(tests.cost('laurel'), 2.0000, 'INV-05: the purchase keeps its rate when neither day nor rate change');
select is(tests.stock('laurel'), 20::numeric, 'INV-18: the quantity changes');
select is(public.correct_purchase(tests.id('caracas'), tests.id('bs'), 2, tests.today(), 'USD',
  jsonb_build_array(tests.line('laurel', 2, 5, 15) || '{"removed":true}')), 3, 'INV-18: supplier, date, currency and content change');
select results_eq($$select round(average_cost, 2), trim_scale(stock) from public.find_materials(tests.id('caracas')) where name = 'laurel'$$,
  $$values (3.00, 10::numeric)$$, 'INV-18: the inventory follows, and a client cannot hide a line');
select throws_ok($$select public.correct_purchase(tests.id('caracas'), tests.id('bs'), 2, tests.today(), 'USD',
  jsonb_build_array(tests.line('laurel', 1, 1, 1)))$$, 'BQ011', 'stale_version', 'INV-23: the second correction is refused');
select throws_ok($$select public.correct_purchase(tests.id('caracas'), tests.id('bs'), 3, tests.today(), 'USD',
  jsonb_build_array(tests.line('ajo', 1, 1, 1)))$$, 'BQ002', 'material_not_found', 'INV-18: a correction does not add materials');

select tests.buy('two', tests.today(), jsonb_build_array(tests.line('malla', 1, 100, 5), tests.line('etiqueta', 1, 100, 5)));
select public.correct_purchase(tests.id('caracas'), tests.id('two'), 1, tests.today(), 'USD', jsonb_build_array(tests.line('malla', 1, 100, 5)));
select is(tests.stock('etiqueta'), 0::numeric, 'INV-18: a material is taken off a purchase');
select is((select status::text from public.find_material_movements(tests.id('caracas'), tests.id('etiqueta'))), 'cancelled',
  'INV-20: and it stays crossed out');

reset role;
select is((select jsonb_agg(action order by id) from public.stock_changes where purchase_id = tests.id('bs')),
  '["created", "corrected", "corrected"]', 'INV-22: every change is kept');
select is((select before ->> 'supplier_name' from public.stock_changes where purchase_id = tests.id('bs') order by id desc limit 1),
  'Hierbas', 'INV-22: with what it said before');
select is((select changed_by from public.stock_changes where purchase_id = tests.id('bs') limit 1), tests.id('maria'), 'INV-22: and who did it');

select * from finish();
rollback;
