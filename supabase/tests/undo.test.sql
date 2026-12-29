begin;
\ir setup.psql
select no_plan();
insert into public.members (user_id, business_id, role) values (tests.id('rosa'), tests.id('caracas'), 'owner');
create function tests.undo_purchase(purchase text, version integer) returns integer language sql as $$
  select public.undo_purchase(tests.id('caracas'), tests.id(purchase), version)
$$;
create function tests.undo_out(stock_out text, version integer) returns integer language sql as $$
  select public.undo_stock_out(tests.id('caracas'), tests.id(stock_out), version)
$$;
grant execute on all functions in schema tests to public;
select tests.act_as('maria');

select tests.buy('p1', tests.today() - 5, jsonb_build_array(tests.line('ajo', 10, 10, 40), tests.line('malla', 1, 10, 5)), 'Agro');
select public.correct_purchase(tests.id('caracas'), tests.id('p1'), 1, tests.today() - 2, 'VES',
  jsonb_build_array(tests.line('ajo', 5, 10, 9000)), 'Finca', 'custom', 100);
select is(tests.undo_purchase('p1', 2), 3, 'INV-21: a correction of a purchase is undone');
select results_eq($$select content ->> 'supplier_name', (content ->> 'purchased_on')::date, content ->> 'currency', content ->> 'rate',
  jsonb_array_length(content -> 'lines') from public.find_purchase(tests.id('caracas'), tests.id('p1'))$$,
  $$values ('Agro', tests.today() - 5, 'USD', null::text, 2)$$, 'INV-21: the purchase stays, with everything it said before');
select is(tests.stock('ajo'), 100::numeric, 'INV-21: with its quantity');
select is(tests.cost('ajo'), 4.0000, 'INV-21: with its price');
select is(tests.stock('malla'), 10::numeric, 'INV-21: and with the material that was taken off');
select throws_ok($$select tests.undo_purchase('p1', 3)$$, 'BQ019', 'nothing_to_undo', 'INV-21: what was undone is not undone again');

select public.cancel_purchase(tests.id('caracas'), tests.id('p1'), 3);
select is(tests.stock('ajo'), 0::numeric, 'INV-20: a cancelled purchase does not count');
select throws_ok($$select tests.undo_purchase('p1', 3)$$, 'BQ011', null, 'INV-23: undoing asks for the current version');
select is(tests.undo_purchase('p1', 4), 5, 'INV-20: it comes back if it is undone right after');
select is(tests.stock('ajo'), 100::numeric, 'INV-20: and it counts again');
select results_eq($$select status::text, last_change from public.find_material_movements(tests.id('caracas'), tests.id('ajo'))$$,
  $$values ('active', null::jsonb)$$, 'INV-21: the movement stays as it was');
select public.cancel_purchase(tests.id('caracas'), tests.id('p1'), 5);
select tests.buy('p2', tests.today(), jsonb_build_array(tests.line('ajo', 1, 10, 40)));
select throws_ok($$select tests.undo_purchase('p1', 6)$$, 'BQ019', null, 'INV-20: a cancelled purchase does not come back later');

select tests.take('s1', 'ajo', 6);
select public.cancel_stock_out(tests.id('caracas'), tests.id('s1'), 1);
select is(tests.undo_out('s1', 2), 3, 'INV-20: a cancelled stock out comes back');
select is(tests.stock('ajo'), 4::numeric, 'INV-20: and it counts again');
select public.cancel_stock_out(tests.id('caracas'), tests.id('s1'), 3);
select tests.act_as('rosa');
select throws_ok($$select tests.undo_out('s1', 4)$$, 'BQ019', null, 'INV-21: each person undoes what they saved');
select tests.take('s2', 'ajo', 8);
select tests.act_as('maria');
select throws_ok($$select tests.undo_out('s1', 4)$$, 'BQ010', null, 'INV-21: not if a later change by someone else depends on it');

select tests.act_as('luis');
select throws_ok($$select tests.undo_out('s1', 4)$$, 'BQ003', null, 'INV-30: a seller does not undo');
select tests.act_as('maria');

select public.archive_material(tests.id('caracas'), tests.id('malla'), 1);
select is(public.restore_material(tests.id('caracas'), tests.id('malla'), 2), 3, 'INV-21: putting a material away is undone');

reset role;
select is((select jsonb_agg(action order by id) from public.stock_changes where purchase_id = tests.id('p1')),
  '["created","corrected","undone","cancelled","undone","cancelled"]', 'INV-22: every step is kept');

select * from finish();
rollback;
