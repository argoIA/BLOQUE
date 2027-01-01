begin;
\ir setup.psql
create function tests.member(person text, business text default 'caracas') returns uuid language sql security definer as $$
  select id from public.members where user_id = tests.id(person) and business_id = tests.id(business)
$$;
create function tests.seller_of(client text) returns uuid language sql security definer as $$
  select seller_id from public.clients where id = tests.id(client)
$$;
create function tests.add_client(client text, name text default null, seller uuid default null, days integer default 15)
returns integer language sql as $$
  select public.create_client(tests.id('caracas'), tests.id(client), coalesce(name, client), days, null, null, seller)
$$;
grant execute on all functions in schema tests to public;
insert into auth.users (id, email, email_confirmed_at) values (tests.id('ana'), 'test-ana@bloque.test', now());
insert into public.users (id, first_name, last_name) values (tests.id('ana'), 'Ana', 'Prueba');
insert into public.members (user_id, business_id, role) values (tests.id('ana'), tests.id('caracas'), 'seller');
select no_plan();

select tests.act_as('luis');
select is(tests.add_client('avila', ' El Ávila '), 1, 'CLI-01: a seller registers a client');
select is(tests.add_client('avila', ' El Ávila '), 1, 'CLI-09: a repeated send is accepted');
select throws_ok($$select tests.add_client('avila', 'Otro')$$, 'BQ022', null, 'CLI-09: the same id with other content is refused');
select results_eq($$select name, credit_days::int, contact_name, seller_name, version from public.find_clients(tests.id('caracas'))$$,
  $$values ('El Ávila', 15, null::text, 'Luis Prueba', 1)$$, 'CLI-04: it belongs to who registered it');
select is(tests.detail($$select tests.add_client('otro', 'EL avila')$$) ->> 'name', 'El Ávila', 'CLI-06: a repeated name of my own says which one it is');
select throws_ok($$select tests.add_client('x', 'X', tests.member('ana'))$$, 'BQ003', null, 'CLI-04: a seller does not choose who attends');
select throws_ok($$select tests.add_client('x', ' ')$$, '23514', null, 'CLI-01: the name is not empty');
select throws_ok($$select tests.add_client('x', 'X', null, 0)$$, '23514', null, 'CLI-02: the term is at least one day');
select throws_ok($$select tests.add_client('x', 'X', null, 366)$$, '23514', null, 'CLI-02: and at most 365');
select is(tests.add_client('contado', 'Contado', null, null), 1, 'CLI-02: a client can pay on delivery');
select throws_ok($$select * from public.clients$$, '42501', null, 'CLI-05: the table cannot be read');

select tests.act_as('ana');
select is((select count(*)::int from public.find_clients(tests.id('caracas'))), 0, 'CLI-05: a seller does not see the clients of another');
select throws_ok($$select public.update_client(tests.id('caracas'), tests.id('avila'), 1, 'Mío')$$, 'BQ002', null, 'CLI-05: nor changes them');
select throws_ok($$select tests.add_client('otro', 'el avila')$$, 'BQ013', null, 'CLI-06: a name of another seller is taken');
select is(tests.detail($$select tests.add_client('otro', 'el avila')$$), null, 'CLI-06: and it does not say which client it is');

select tests.act_as('rosa');
select throws_ok($$select * from public.find_clients(tests.id('caracas'))$$, 'BQ002', null, 'CLI-05: another business does not see them');
select tests.act_as('pedro');
select throws_ok($$select tests.add_client('x', 'X')$$, 'BQ002', null, 'CLI-04: an inactive member does not register');

select tests.act_as('luis');
select is(public.update_client(tests.id('caracas'), tests.id('avila'), 1, 'El Ávila', 30, 'Carmen', ' 0414 '), 2, 'CLI-05: a seller changes their own');
select throws_ok($$select public.update_client(tests.id('caracas'), tests.id('avila'), 1, 'Tarde')$$, 'BQ011', null, 'CLI-10: the second change is refused');
select throws_ok($$select public.update_client(tests.id('caracas'), tests.id('avila'), 2, 'El Ávila', 30, null, null, tests.member('ana'))$$, 'BQ003', null, 'CLI-04: a seller does not give a client away');

select tests.act_as('maria');
select is((select count(*)::int from public.find_clients(tests.id('caracas'))), 2, 'CLI-05: an owner sees them all');
select is(tests.add_client('mio', 'Mío'), 1, 'CLI-04: an owner can attend a client');
select is(tests.seller_of('mio'), tests.member('maria'), 'CLI-04: and it is theirs if nobody else is chosen');
select throws_ok($$select tests.add_client('x', 'X', tests.member('pedro'))$$, 'BQ023', null, 'CLI-04: who attends is active');
select throws_ok($$select tests.add_client('x', 'X', tests.member('rosa', 'merida'))$$, 'BQ023', null, 'CLI-04: and is from the same business');
select is(public.update_client(tests.id('caracas'), tests.id('mio'), 1, 'Mío', null, null, null, tests.member('ana')), 2, 'CLI-04: an owner changes who attends');
select results_eq($$select first_name, client_count from public.find_members(tests.id('caracas')) order by first_name$$,
  $$values ('Ana', 1), ('Luis', 2), ('Maria', 0)$$, 'CLI-07: an owner knows how many clients each one has');

select throws_ok($$select public.change_member(tests.id('caracas'), tests.member('luis'), null, 'inactive', tests.member('luis'))$$, 'BQ023', null, 'CLI-07: the clients do not stay with who leaves');
select lives_ok($$select public.change_member(tests.id('caracas'), tests.member('luis'), null, 'inactive', tests.member('ana'))$$, 'CLI-07: a seller leaves');
select is(tests.seller_of('avila'), tests.member('ana'), 'CLI-07: and the chosen one receives the clients');
select lives_ok($$select public.change_member(tests.id('caracas'), tests.member('ana'), null, 'inactive')$$, 'CLI-07: if nobody is chosen');
select is(tests.seller_of('avila'), tests.member('maria'), 'CLI-07: they go to the owner');

reset role;
update public.members set status = 'active' where user_id = tests.id('pedro');
select tests.act_as('maria');
select throws_ok($$select public.change_member(tests.id('caracas'), tests.member('maria'), null, 'inactive')$$, 'BQ023', null, 'CLI-07: an owner who leaves has to choose');
select lives_ok($$select public.change_member(tests.id('caracas'), tests.member('maria'), null, 'inactive', tests.member('pedro'))$$, 'CLI-07: and another one receives the clients');

reset role;
select results_eq($$select action::text, before ->> 'name', changed_by from public.client_changes where client_id = tests.id('avila') order by id limit 2$$,
  $$values ('created', null::text, tests.id('luis')), ('edited', 'El Ávila', tests.id('luis'))$$, 'CLI-11: every change is kept');
select is((select count(*)::int from public.client_changes where client_id = tests.id('avila')), 5, 'CLI-11: also who attends');

select * from finish();
rollback;
