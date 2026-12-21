#!/usr/bin/env bash
# Tests src/practice/observability-practice/setup.sh: every exercise the Observability Lessons rely on must work.
# Usage: bash src/practice/observability-practice/test.sh   (needs Python 3.12+ with the packages in requirements.txt, and curl;
# set PYTHON to choose the interpreter, and CAFE_ORDERS_PORT and CAFE_KITCHEN_PORT to choose the ports the café uses).
# CI runs it on Linux and macOS.
set -euo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/setup.sh"
PYTHON="${PYTHON:-python3}"
export CAFE_ORDERS_PORT="${CAFE_ORDERS_PORT:-18401}"
export CAFE_KITCHEN_PORT="${CAFE_KITCHEN_PORT:-18402}"
ORDERS="http://127.0.0.1:$CAFE_ORDERS_PORT"
KITCHEN="http://127.0.0.1:$CAFE_KITCHEN_PORT"
WORK="$(mktemp -d)"
trap '[ -d "$WORK/learn-observability-practice" ] && (cd "$WORK/learn-observability-practice" && "$PYTHON" -m cafe down >/dev/null 2>&1); rm -rf "$WORK"' EXIT
cd "$WORK"
pass() { echo "✓ $1"; }
fail() {
  echo "✗ $1"
  exit 1
}
# at REF — check out REF with a clean working tree (and nothing running).
at() {
  "$PYTHON" -m cafe down >/dev/null 2>&1 || true
  git switch --quiet --discard-changes --detach "$1"
  git clean --quiet -fdx --exclude=.venv
}
pytest_q() { "$PYTHON" -m pytest -q -p no:cacheprovider --tb=line "$@"; }
cafe() { "$PYTHON" -m cafe "$@"; }
# run — start the café, send it the usual 20 orders, and stop it so it writes out its telemetry.
run() {
  cafe up >/dev/null || fail "the café didn't start at $(git describe --tags)"
  "$PYTHON" load.py "$@" >"$WORK/load.txt"
  cafe down >/dev/null
}
expect() { # expect TEXT FILE MESSAGE
  grep -qF -- "$1" "$2" || fail "$3 (expected: $1)"
}

bash "$SCRIPT" >/dev/null
cd learn-observability-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10; do
  git rev-parse --verify --quiet "lesson-$n-start" >/dev/null || fail "tag lesson-$n-start is missing"
done
for n in 2 3 4 5 6 7 8 9 10; do
  git rev-parse --verify --quiet "lesson-$n-done" >/dev/null || fail "tag lesson-$n-done is missing"
done
[ "$(git rev-parse main)" = "$(git rev-parse lesson-10-done)" ] || fail "main should end at lesson-10-done"
[ "$(git rev-parse lesson-1-start)" = "$(git rev-parse lesson-2-start)" ] || fail "Lesson 2 should start where Lesson 1 does"
pass "tags created"

# Identical history on every platform (fixed dates and identity).
first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-12-03T09:01" ] \
  || fail "first commit has the wrong author or date"
pass "commits have fixed authors and dates"

# Only the standard library and the OpenTelemetry API and SDK, every version pinned (ADR 0020).
for ref in lesson-1-start main; do
  at "$ref"
  if git grep -hE '^[[:space:]]*(import|from) ' -- 'cafe/*.py' 'load.py' \
    | grep -vE '^[[:space:]]*(import|from) (cafe|opentelemetry|argparse|concurrent|contextvars|dataclasses|datetime|http|json|logging|os|pathlib|random|shutil|signal|subprocess|sys|threading|time|traceback|urllib|uuid)([ .]|$)'; then
    fail "the café should only import the standard library and OpenTelemetry at $ref"
  fi
done
grep -qxF 'opentelemetry-sdk==1.45.3' requirements.txt || fail "requirements.txt should pin the OpenTelemetry SDK"
if grep -vE '^(#|$)' requirements.txt | grep -vE '^[A-Za-z0-9_.-]+==[0-9][0-9A-Za-z.]*$'; then
  fail "every requirement should be pinned with =="
fi
pass "standard library plus pinned OpenTelemetry and pytest only"

# Every Lesson's starting and finishing point has passing tests. A macOS CI runner can be many times slower than a
# computer, so there the tests that say a step must be quicker than a limit are left out (Linux still runs them).
untimed=()
[ "$(uname -s)" = Darwin ] && untimed=(-k "not (every_order_is_timed_in_a_histogram or the_slow_step_is_calling_the_kitchen)")
for ref in $(git tag --list 'lesson-*-start' 'lesson-*-done'); do
  at "$ref"
  out="$(pytest_q ${untimed[@]+"${untimed[@]}"} 2>&1)" || fail "tests fail at $ref ($out)"
done
pass "tests pass at every lesson-N-start and lesson-N-done"

# Each Lesson's new tests fail on its starting code, before the Lesson's change.
red() { # red N FILE... — bring in Lesson N's tests at its start, and check those files fail
  local n="$1"
  shift
  at "lesson-$n-start"
  git checkout "lesson-$n-done" -- tests/
  local files=()
  for file in "$@"; do files+=("tests/$file"); done
  if pytest_q "${files[@]}" >/dev/null 2>&1; then fail "Lesson $n's new tests should fail at lesson-$n-start"; fi
}
red 2 test_logs.py
red 3 test_correlation.py
red 4 test_metrics.py
red 5 test_kitchen_metrics.py
red 6 test_traces.py
red 7 test_propagation.py
red 8 test_conventions.py
red 10 test_loyalty.py
pass "each Lesson's new tests fail at its start"

# Lesson 1: the health checks say "ok" while 2 of the 20 orders fail; the logs are free text, card numbers and all.
at lesson-1-start
cafe up >"$WORK/up.txt"
expect "Orders   $ORDERS" "$WORK/up.txt" "up should say where Orders is listening"
[ "$(curl -s "$ORDERS/health")" = '{"status": "ok"}' ] || fail "Orders' health check should say ok"
[ "$(curl -s "$KITCHEN/health")" = '{"status": "ok"}' ] || fail "Kitchen's health check should say ok"
"$PYTHON" load.py >"$WORK/load.txt"
[ "$(curl -s "$ORDERS/health")" = '{"status": "ok"}' ] || fail "Orders' health check should still say ok"
cafe down >/dev/null
expect "20 orders: 18 placed, 2 failed." "$WORK/load.txt" "the load script should place 18 orders and fail 2"
[ "$(grep -c '502 Bad Gateway' "$WORK/load.txt")" = 2 ] || fail "the 2 failures should be 502s"
grep -E '^ +9  C-1004 +blueberry muffin +502 Bad Gateway' "$WORK/load.txt" >/dev/null || fail "order 9 should be a failed muffin"
expect "kitchen: something went wrong" telemetry/kitchen.log "the kitchen's free-text log should say something went wrong"
expect "'card': '4242 4242 4242 4242'" telemetry/orders.log "the first logs should leak the card number"
expect '"POST /orders HTTP/1.1" 502' telemetry/orders.log "http.server's own log line should show the 502"
pass "Lesson 1: health checks pass while orders fail"

# Lesson 2: JSON logs; the kitchen's ERROR line says why the muffin failed, and no card number is logged.
at lesson-2-done
run
"$PYTHON" -c 'import json, sys; [json.loads(l) for f in sys.argv[1:] for l in open(f)]' telemetry/orders.log telemetry/kitchen.log \
  || fail "every log line should be JSON"
[ "$(grep -c '"level": "ERROR"' telemetry/kitchen.log)" = 2 ] || fail "the kitchen should log 2 errors"
expect '"message": "ticket failed"' telemetry/kitchen.log "the kitchen should log a failed ticket"
expect '"error": "KeyError: '"'"'blueberry muffin'"'"'", "where": "cafe/kitchen.py:' telemetry/kitchen.log "the error should say what and where"
if grep -q '4242 4242' telemetry/*.log; then fail "no card number should reach the logs"; fi
pass "Lesson 2: structured logs find the failing muffin, with no card numbers"

# Lesson 3: a correlation ID chosen by the caller appears in both services' logs, and comes back in the answer.
at lesson-3-done
cafe up >/dev/null
headers="$(curl -s -i -X POST "$ORDERS/orders" -H 'X-Correlation-ID: lab-order-1' \
  -d '{"customer": "C-1004", "item": "blueberry muffin", "card": "4242 4242 4242 4242"}')"
cafe down >/dev/null
echo "$headers" | grep -q '^X-Correlation-ID: lab-order-1' || fail "the answer should carry the correlation ID"
[ "$(grep -h 'lab-order-1' telemetry/*.log | wc -l | tr -d ' ')" = 2 ] || fail "both services should log lab-order-1"
grep -q '"correlation_id": "lab-order-1"' telemetry/kitchen.log || fail "the Kitchen should log the same correlation ID"
pass "Lesson 3: one correlation ID across both services"

# Lesson 4: the counter, histogram and gauge, read back with python -m cafe metrics.
at lesson-4-done
run
cafe metrics >"$WORK/metrics.txt"
expect "orders  cafe.orders  (counter, {order})" "$WORK/metrics.txt" "the orders counter should be listed"
grep -E '^  item=blueberry muffin  outcome=failed +2$' "$WORK/metrics.txt" >/dev/null || fail "2 muffins should have failed"
expect "orders  cafe.order.duration  (histogram, ms)" "$WORK/metrics.txt" "the duration histogram should be listed"
expect "orders  cafe.orders.in_progress  (gauge, {order})" "$WORK/metrics.txt" "the gauge should be listed"
if grep -q customer "$WORK/metrics.txt"; then fail "no metric should have a customer attribute"; fi
cafe metrics cafe.order.duration --buckets | grep -qE '^ +≤ 500 +[0-9]+ ' || fail "--buckets should show the buckets"
pass "Lesson 4: orders are counted and timed"

# Lesson 5: RED for the Kitchen, USE for the oven; with 8 orders at a time, toasties wait for the oven.
at lesson-5-done
run --orders 60 --at-once 8
cafe metrics kitchen >"$WORK/metrics.txt"
for name in kitchen.tickets kitchen.ticket.duration kitchen.tickets.in_progress kitchen.oven.busy_time kitchen.oven.wait; do
  expect "kitchen  $name  (" "$WORK/metrics.txt" "the Kitchen should export $name"
done
waited="$(grep -A1 'kitchen.oven.wait  (' "$WORK/metrics.txt" | tail -1 | sed -E 's/.*max +([0-9]+).*/\1/')"
[ "$waited" -ge 20 ] || fail "with 8 orders at a time some toasties should wait for the oven (max wait $waited ms)"
pass "Lesson 5: RED and USE metrics for the Kitchen"

# Lesson 6: the slowest order's slowest step is calling the kitchen.
at lesson-6-done
run
cafe trace --slowest --limit 1 >"$WORK/list.txt"
id="$(tail -1 "$WORK/list.txt" | cut -c1-8)"
cafe trace "$id" >"$WORK/trace.txt"
expect "3 spans across 1 service" "$WORK/trace.txt" "Lesson 6 traces only the Orders service"
grep -E '^orders    call kitchen +█' "$WORK/trace.txt" >/dev/null || fail "call kitchen should be a child of POST /orders"
call="$(grep 'call kitchen' "$WORK/trace.txt" | grep -oE '[0-9]+ ms$' | cut -d' ' -f1)"
[ "$call" -ge 300 ] || fail "the slowest order should spend 300 ms or more calling the kitchen ($call ms)"
cafe trace "$id" --attributes | grep -q 'cafe.milk = oat' || fail "the slowest order should be one with oat milk"
pass "Lesson 6: the slow step is calling the kitchen"

# Lesson 7: the Kitchen joins the trace; a traceparent header from curl chooses the trace; logs carry trace ids.
at lesson-7-done
run
id="$(cafe trace --slowest --limit 1 | tail -1 | cut -c1-32)"
cafe trace "$id" >"$WORK/trace.txt"
expect "8 spans across 2 services" "$WORK/trace.txt" "the trace should cross both services"
grep -E '^kitchen        fetch oat milk +.*[0-9]{3} ms$' "$WORK/trace.txt" >/dev/null || fail "fetching oat milk should be the slow step"
grep -q "\"trace_id\": \"$id\"" telemetry/kitchen.log || fail "the Kitchen's log lines should carry the trace id"
failed="$(cafe trace --limit 20 | grep ERROR | head -1 | cut -c1-32)"
grep -h "\"trace_id\": \"$failed\"" telemetry/*.log | grep -q "KeyError: 'blueberry muffin'" || fail "a failed trace's id should find the KeyError in the logs"
cafe up >/dev/null
curl -s -X POST "$KITCHEN/tickets" -H 'traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01' \
  -d '{"order": 99, "item": "latte", "milk": "oat"}' | grep -q '"made"' || fail "the Kitchen should make a ticket sent with curl"
cafe down >/dev/null
cafe trace 4bf92f35 | grep -q '^Trace 4bf92f3577b34da6a3ce929d0e0e4736: 5 spans across 1 service' || fail "the traceparent header should choose the trace"
pass "Lesson 7: one trace across both services"

# Lesson 8: only telemetry.py uses the SDK; semantic convention names; OTEL_RESOURCE_ATTRIBUTES reaches the resource.
at lesson-8-done
[ "$(git grep -l 'opentelemetry.sdk' -- 'cafe/*.py')" = "cafe/telemetry.py" ] || fail "only cafe/telemetry.py should use the SDK"
OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=laptop cafe up >/dev/null
"$PYTHON" load.py --orders 3 >/dev/null
cafe down >/dev/null
expect '"deployment.environment.name": "laptop"' telemetry/orders-traces.jsonl "OTEL_RESOURCE_ATTRIBUTES should reach the resource"
expect '"service.version": "1.0.0"' telemetry/orders-traces.jsonl "the resource should name the service's version"
expect '"http.response.status_code": 201' telemetry/orders-traces.jsonl "spans should use the semantic conventions"
pass "Lesson 8: the SDK stays in telemetry.py, and attributes follow the semantic conventions"

# Lesson 9: no objectives until slos.json; then the placed-orders objective is missed and the latency one met.
at lesson-9-start
[ "$(cafe slo || true)" = "No objectives yet: write them in slos.json." ] || fail "slo should say there are no objectives yet"
at lesson-9-done
run
cafe slo >"$WORK/slo.txt" && fail "slo should fail when an objective is missed"
grep -E '^Orders are placed +99\.0% +90\.0% +18 of 20 +1000%  MISSED$' "$WORK/slo.txt" >/dev/null || fail "18 of 20 placed should miss 99% ($(cat "$WORK/slo.txt"))"
# Latency depends on the computer: a loaded runner can push one oat-milk order (~400 ms) past 500 ms, which the
# 95% objective allows. So check that the objective is met, not that every order was fast. A hosted macOS runner
# runs this suite about 9 times slower than Linux, so many orders pass 500 ms there: on macOS, check only that the
# latency objective is measured over all 20 orders.
latency_met='^Orders are ready within 500 ms +95\.0% +(95|100)\.0% +(19|20) of 20 +(0|100)%$'
[ "$(uname -s)" = Darwin ] && latency_met='^Orders are ready within 500 ms +95\.0% +[0-9]+\.[0-9]% +[0-9]+ of 20 +[0-9]+%( +MISSED)?$'
grep -E "$latency_met" "$WORK/slo.txt" >/dev/null || fail "orders should be ready within 500 ms ($(cat "$WORK/slo.txt"))"
pass "Lesson 9: the objectives are checked against the metrics"

# Lesson 10: the loyalty points make C-1004's orders slow; the fix reads one page.
at lesson-10-start
run
cafe slo >"$WORK/slo.txt" || true
grep -E '^Orders are ready within 500 ms +95\.0% +[0-9]+\.[0-9]% +([0-9]|1[0-8]) of 20 +[0-9]+%  MISSED$' "$WORK/slo.txt" >/dev/null || fail "2 slow orders should miss the latency objective ($(cat "$WORK/slo.txt"))"
id="$(cafe trace --slowest --limit 1 | tail -1 | cut -c1-32)"
cafe trace "$id" --attributes >"$WORK/trace.txt"
expect "cafe.customer = C-1004" "$WORK/trace.txt" "the slowest order should be C-1004's"
expect "cafe.loyalty.pages_read = 61" "$WORK/trace.txt" "the loyalty lookup should read 61 pages"
loyalty="$(grep -E '^orders +loyalty points' "$WORK/trace.txt" | grep -oE '[0-9]+ ms$' | cut -d' ' -f1)"
[ "$loyalty" -ge 600 ] || fail "the loyalty lookup should take 600 ms or more for C-1004 ($loyalty ms)"
grep "\"trace_id\": \"$id\"" telemetry/orders.log | grep -q '"pages_read": 61' || fail "the trace id should find the loyalty log line"
at lesson-10-done
run
cafe slo >"$WORK/slo.txt" || true
grep -E "$latency_met" "$WORK/slo.txt" >/dev/null || fail "the fix should meet the latency objective again ($(cat "$WORK/slo.txt"))"
pass "Lesson 10: the slow loyalty lookup is found and fixed"

# The café only listens on this computer.
grep -q 'ThreadingHTTPServer(("127.0.0.1", port)' cafe/web.py || fail "the café should only listen on 127.0.0.1"
pass "the café only listens on 127.0.0.1"
