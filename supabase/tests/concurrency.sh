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

exit "$failed"
