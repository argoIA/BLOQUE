#!/usr/bin/env bash
set -euo pipefail

folder="$(cd "$(dirname "$0")" && pwd)"
container=supabase_db_bloque
database="bloque_concurrency_$$"
results="$(mktemp -d)"
failed=0

psql_in() { docker exec -i "$container" psql -X -q -At -v ON_ERROR_STOP=1 "$@"; }
clean_up() {
  psql_in -U supabase_admin -d postgres -c "drop database if exists $database with (force)"
  rm -rf "$results"
}
trap clean_up EXIT

psql_in -U supabase_admin -d postgres -c "create database $database template template0"
psql_in -U supabase_admin -d "$database" -c "drop schema public"
docker exec "$container" pg_dump -U supabase_admin --schema-only -n public -n auth -n extensions postgres |
  docker exec -i "$container" psql -X -q -U supabase_admin -d "$database" >/dev/null 2>&1
psql_in -U supabase_admin -d postgres -c "grant create on database $database to postgres"
grep -v '^create extension' "$folder/setup.psql" | psql_in -U postgres -d "$database"

as_maria() {
  psql_in -U postgres -d "$database" -c begin -c "select tests.act_as('maria')" -c "$1" \
    -c "select pg_sleep($2)" -c commit 2>&1 || true
}
together() {
  as_maria "$1" 1 >"$results/first" &
  sleep 0.4
  as_maria "$2" 0 >"$results/second"
  wait
}
expect() {
  if grep -q "$2" "$results/$1"; then echo "ok - $3"; else
    echo "not ok - $3"; cat "$results/$1"; failed=1
  fi
}

as_maria "select tests.buy('p1', tests.today(), jsonb_build_array(tests.line('ajo', 10, 10, 42)))" 0 >/dev/null

together "select 'saved ' || tests.take('s1', 'ajo', 60)" "select 'saved ' || tests.take('s2', 'ajo', 60)"
expect first '^saved 1' "INV-16: the first of two stock outs is saved"
expect second 'not_enough_stock' "INV-16: the second one waits and is refused"

together "select 'saved ' || tests.take('s3', 'ajo', 5)" "select 'saved ' || tests.take('s3', 'ajo', 5)"
expect second '^saved 1' "INV-14: the same send twice at once is accepted"
total="$(psql_in -U postgres -d "$database" -c "select trim_scale(sum(quantity)) from public.stock_outs")"
echo "$total" >"$results/first"
expect first '^65$' "INV-14: and it is taken out once"

correct="public.correct_stock_out(tests.id('caracas'), tests.id('s1'), 1"
together "select 'saved ' || $correct, 10)" "select 'saved ' || $correct, 20)"
expect first '^saved 2' "INV-23: the first of two corrections is saved"
expect second 'stale_version' "INV-23: the second one is refused"

together "select 'saved ' || tests.take('s4', 'ajo', 5)" \
  "select 'saved ' || public.cancel_purchase(tests.id('caracas'), tests.id('p1'), 1)"
expect second 'not_enough_stock' "INV-19: a purchase is not cancelled while someone takes out of it"

client() { echo "select 'saved ' || public.create_client(tests.id('caracas'), tests.id('$1'), 'El Ávila')"; }
together "$(client c1)" "$(client c2)"
expect first '^saved 1' "CLI-06: the first of two equal names is saved"
expect second 'name_taken' "CLI-06: the second one is refused"
together "$(client c1)" "$(client c1)"
expect second '^saved 1' "CLI-09: the same send twice at once is accepted"

psql_in -U postgres -d "$database" -c "create function tests.luis() returns uuid language sql security definer as \$\$select id from public.members where user_id = tests.id('luis')\$\$" -c "grant execute on function tests.luis to public"
together "select public.change_member(tests.id('caracas'), tests.luis(), null, 'inactive')" \
  "select 'saved ' || public.create_client(tests.id('caracas'), tests.id('c3'), 'Otro', null, null, null, tests.luis())"
expect second 'seller_unavailable' "CLI-07: nobody receives a client while leaving"

as_maria "select public.create_product(tests.id('caracas'), tests.id('malla'), 'Malla', 5, jsonb_build_array(jsonb_build_object('material_id', tests.id('ajo'), 'quantity', 1)))" 0 >/dev/null
as_maria "select public.update_client(tests.id('caracas'), tests.id('c1'), (select version from public.find_clients(tests.id('caracas')) where id = tests.id('c1')), 'El Avila', 15)" 0 >/dev/null
sell() { echo "select 'saved ' || (public.create_order(tests.id('caracas'), tests.id('$1'), tests.id('c1'), jsonb_build_array(jsonb_build_object('product_id', tests.id('malla'), 'quantity', 50, 'price', 5))) ->> 'code')"; }
together "$(sell v1)" "$(sell v2)"
expect first '^saved EA-1' "ORD-06: the first of two orders is saved"
expect second 'not_enough_for_order' "ORD-06: the second one waits and is refused"
together "$(sell v1)" "$(sell v1)"
expect second '^saved EA-1' "ORD-09: the same order twice at once is accepted"
together "select 'saved ' || public.deliver_order(tests.id('caracas'), tests.id('v1'), 1, jsonb_build_array(jsonb_build_object('product_id', tests.id('malla'), 'quantity', 50)))" \
  "select 'saved ' || public.cancel_order(tests.id('caracas'), tests.id('v1'), 1, 'No lo quiso')"
expect first '^saved 2' "ORD-14: the first of two changes is saved"
expect second 'stale_version' "ORD-14: the second one is refused"

pay() { echo "select 'saved ' || (public.register_payment(tests.id('caracas'), tests.id('$1'), tests.id('v1'), false, 200, 'USD', 'cash', tests.today()) ->> 'owed')"; }
together "$(pay y1)" "$(pay y2)"
expect first '^saved 50' "PAY-02: the first of two payments is saved"
expect second 'more_than_owed' "PAY-02: the second one waits and is refused"
together "$(pay y1)" "$(pay y1)"
expect second '^saved 50' "PAY-06: the same payment twice at once is accepted"

exit "$failed"
