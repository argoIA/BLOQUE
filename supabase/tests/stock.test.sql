begin;
\ir setup.psql
select no_plan();
select tests.act_as('maria');

select tests.buy('p1', tests.today() - 5, jsonb_build_array(tests.line('ajo', 10, 10, 42)), 'Agro');
select throws_ok($$select tests.take('s0', 'ajo', 101)$$, 'BQ010', 'not_enough_stock', 'INV-16: no more than what is left');
select is(tests.detail($$select tests.take('s0', 'ajo', 180)$$) - 'material_id' - 'short_on',
  '{"name":"ajo","measure":"kg","reason":"not_enough","available":100,"gone":180}', 'INV-16: it says how much is left');
select is(tests.take('s1', 'ajo', 44, tests.today() - 3), 1, 'INV-15: stock is taken out');
select is(tests.take('s1', 'ajo', 44, tests.today() - 3), 1, 'INV-14: a repeated send is accepted');
select is(tests.stock('ajo'), 56::numeric, 'INV-14: and it is taken out once');
select throws_ok($$select tests.take('s2', 'ajo', 1, tests.today() - 6)$$, 'BQ010', null, 'INV-16: nor before there was any');
select throws_ok($$select tests.take('s2', 'ajo', 1, tests.today() + 1)$$, 'BQ017', null, 'a future date is refused');
select throws_ok($$select tests.take('s2', 'nada', 1)$$, 'BQ002', 'material_not_found', 'an unknown material is not found');
select throws_ok($$select public.take_out_stock(tests.id('caracas'), tests.id('s2'), tests.id('ajo'), 1, 'other', ' ')$$,
  '23514', null, 'INV-15: another reason needs a note');
select results_eq($$select kind, trim_scale(quantity), round(movement_value, 2), first_name
  from public.find_material_movements(tests.id('caracas'), tests.id('ajo'))$$,
  $$values ('stock_out', 44::numeric, 184.80, 'Maria'), ('purchase', 100::numeric, 420.00, 'Maria')$$,
  'INV-25: the movements show quantity, value and person');

select is(tests.detail($$select public.correct_purchase(tests.id('caracas'), tests.id('p1'), 1, tests.today() - 5, 'USD',
  jsonb_build_array(tests.line('ajo', 1, 10, 42)))$$) ->> 'reason', 'already_out', 'INV-19: a purchase does not go below what is gone');
select is((tests.detail($$select public.correct_purchase(tests.id('caracas'), tests.id('p1'), 1, tests.today() - 5, 'USD',
  jsonb_build_array(tests.line('ajo', 1, 10, 42)))$$) ->> 'gone')::numeric, 44::numeric, 'INV-19: it says how much is gone');
select is(tests.detail($$select public.correct_purchase(tests.id('caracas'), tests.id('p1'), 1, tests.today(), 'USD',
  jsonb_build_array(tests.line('ajo', 10, 10, 42)))$$) ->> 'reason', 'not_yet', 'INV-19: nor moves after what was taken out');
select tests.buy('p2', tests.today(), jsonb_build_array(tests.line('ajo', 10, 10, 42)));
select throws_ok($$select public.cancel_purchase(tests.id('caracas'), tests.id('p1'), 1)$$, 'BQ010', null,
  'INV-19: a past day cannot go negative even if today there is enough');
select throws_ok($$select public.undo_purchase(tests.id('caracas'), tests.id('p1'), 1)$$, 'BQ019', null,
  'INV-21: a purchase that was not the last thing saved cannot be undone');
select is(tests.stock('ajo'), 156::numeric, 'what is refused changes nothing');

select is(public.correct_stock_out(tests.id('caracas'), tests.id('s1'), 1, 40), 2, 'INV-18: what was taken out is corrected');
select throws_ok($$select public.correct_stock_out(tests.id('caracas'), tests.id('s1'), 1, 30)$$, 'BQ011', null, 'INV-23: the second one is refused');
select throws_ok($$select public.correct_stock_out(tests.id('caracas'), tests.id('s1'), 2, 101)$$, 'BQ010', null, 'INV-19: nor corrected above what there was');
select is((select last_change -> 'before' ->> 'quantity' from public.find_material_movements(tests.id('caracas'), tests.id('ajo'))
  where id = tests.id('s1')), '44', 'INV-22: the movement shows what it said before');
select is(public.undo_stock_out(tests.id('caracas'), tests.id('s1'), 2), 3, 'INV-21: a correction is undone');
select is(tests.stock('ajo'), 156::numeric, 'INV-21: and the previous quantity is back');
select is((select last_change from public.find_material_movements(tests.id('caracas'), tests.id('ajo'))
  where id = tests.id('s1')), null, 'INV-21: what was undone is not shown');
select throws_ok($$select public.undo_stock_out(tests.id('caracas'), tests.id('s1'), 3)$$, 'BQ019', null, 'INV-21: only the last change is undone');
select is(public.cancel_stock_out(tests.id('caracas'), tests.id('s1'), 3), 4, 'INV-20: what was taken out is cancelled');
select is(tests.stock('ajo'), 200::numeric, 'INV-20: and it no longer counts');
select throws_ok($$select public.cancel_stock_out(tests.id('caracas'), tests.id('s1'), 4)$$, 'BQ012', null, 'INV-20: it is cancelled once');

select is(public.cancel_purchase(tests.id('caracas'), tests.id('p2'), 1), 2, 'INV-20: a purchase is cancelled');
select is((select status::text from public.find_material_movements(tests.id('caracas'), tests.id('ajo')) where id = tests.id('p2')),
  'cancelled', 'INV-20: and it stays crossed out');
select tests.take('s3', 'ajo', 1);
select public.undo_stock_out(tests.id('caracas'), tests.id('s3'), 1);
select is((select count(*)::int from public.find_material_movements(tests.id('caracas'), tests.id('ajo')) where id = tests.id('s3')),
  0, 'INV-21: what is undone disappears');

select tests.buy('p3', tests.today(), jsonb_build_array(tests.line('laurel', 1, 10, 5), tests.line('ajo', 1, 10, 42)), 'Nuevo');
select public.undo_purchase(tests.id('caracas'), tests.id('p3'), 1);
select is((select count(*)::int from public.find_materials(tests.id('caracas')) where name = 'laurel'), 0, 'INV-21: a material born in it disappears');
select is((select count(*)::int from public.find_suppliers(tests.id('caracas')) where name = 'Nuevo'), 0, 'INV-21: and so does its supplier');
select throws_ok($$select * from public.find_purchase(tests.id('caracas'), tests.id('p3'))$$, 'BQ002', null, 'INV-21: and the purchase');
select is(public.add_purchase(tests.id('caracas'), tests.id('p4'), tests.today(), 'USD',
  jsonb_build_array(tests.line('laurel', 1, 10, 5) || '{"measure":"unit"}')) -> 'version', '1'::jsonb, 'after undoing, the name is free with another measure');
select public.create_product(tests.id('caracas'), tests.id('sopa'), 'Sopa', 1, jsonb_build_array(jsonb_build_object('material_id',
  (select id from public.find_materials(tests.id('caracas')) where name = 'laurel'), 'quantity', 1)));
select throws_ok($$select public.undo_purchase(tests.id('caracas'), tests.id('p4'), 1)$$, 'BQ015', null, 'INV-21: not while a product uses its material');

select tests.buy('p5', tests.today(), jsonb_build_array(tests.line('malla', 10, 10, 5)));
select tests.take('s4b', 'malla', 1);
select is(tests.take('s4b', 'malla', 1), 1, 'INV-14: a repeated stock out is accepted');
select throws_ok($$select tests.take('s4b', 'malla', 2)$$, 'BQ022', 'id_reused', 'INV-14: the same id with another quantity is refused');
select public.undo_stock_out(tests.id('caracas'), tests.id('s4b'), 1);
select tests.take('s5', 'malla', 79);
select is((select is_low from public.find_materials(tests.id('caracas')) where name = 'malla'), false, 'INV-24: 21 of 100 is not low');
select tests.take('s6', 'malla', 1);
select is((select is_low from public.find_materials(tests.id('caracas')) where name = 'malla'), true, 'INV-24: a fifth is low');
select is((select name from public.find_materials(tests.id('caracas')) limit 1), 'malla', 'INV-24: the low ones come first');
select is(public.update_material(tests.id('caracas'), tests.id('malla'), 1, 'Malla vacía', 5), 2, 'INV-24: the owner chooses the warning');
select is((select is_low from public.find_materials(tests.id('caracas')) where name = 'Malla vacía'), false, 'INV-24: and it is respected');
select throws_ok($$select public.update_material(tests.id('caracas'), tests.id('malla'), 2, 'AJO')$$, 'BQ013', 'name_taken', 'INV-01: a name does not repeat');
select throws_ok($$select public.update_material(tests.id('caracas'), tests.id('malla'), 1, 'Otra')$$, 'BQ011', null, 'INV-23: an old version is refused');

select is(public.archive_material(tests.id('caracas'), tests.id('malla'), 2), 3, 'INV-28: a material is no longer used');
select throws_ok($$select tests.take('s7', 'malla', 1)$$, 'BQ016', null, 'INV-28: and nothing is taken out of it');
select tests.act_as('luis');
select is((select count(*)::int from public.find_materials(tests.id('caracas')) where name = 'Malla vacía'), 0, 'INV-28: a seller does not see it');
select tests.act_as('maria');
select tests.buy('p6', tests.today(), jsonb_build_array(tests.line('malla', 1, 10, 5)));
select is((select status::text from public.find_materials(tests.id('caracas')) where name = 'Malla vacía'), 'active', 'INV-28: buying it again brings it back');
select public.undo_purchase(tests.id('caracas'), tests.id('p6'), 1);
select is((select status::text from public.find_materials(tests.id('caracas')) where name = 'Malla vacía'), 'archived', 'INV-21: undoing leaves it as it was');
select is(public.restore_material(tests.id('caracas'), tests.id('malla'), 5), 6, 'INV-28: it can be brought back');

select is((select count(*)::int from public.find_saved_changes(tests.id('caracas')) where id in (tests.id('s1'), tests.id('p6'), tests.id('s4b'))), 3,
  'INV-32: what was saved is known, even if it was undone later');
select is((select count(*)::int from public.find_saved_changes(tests.id('caracas')) where id = tests.id('s7')), 0, 'INV-32: what was refused is not');
select tests.act_as('luis');
select throws_ok($$select public.find_saved_changes(tests.id('caracas'))$$, null, null, 'INV-32: a seller cannot ask for it');

select * from finish();
rollback;
