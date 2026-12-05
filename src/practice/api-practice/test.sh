#!/usr/bin/env bash
# Tests src/practice/api-practice/setup.sh: every exercise the API Design Lessons rely on must work.
# Usage: bash src/practice/api-practice/test.sh   (needs Python 3.12+ with the packages in requirements.txt, and curl;
# set PYTHON to choose the interpreter, PORT to choose the port the café is served on). CI runs it on Linux and macOS.
set -euo pipefail
# grep -q stops reading at the first match, so whatever feeds it can die of a broken pipe and fail the pipeline under pipefail.
quiet_grep() { grep "$@" >/dev/null; }

SCRIPT="$(cd "$(dirname "$0")" && pwd)/setup.sh"
PYTHON="${PYTHON:-python3}"
PORT="${PORT:-8765}"
BASE="http://127.0.0.1:$PORT"
WORK="$(mktemp -d)"
SERVER=""
stop() { if [ -n "$SERVER" ]; then kill "$SERVER" 2>/dev/null || true; wait "$SERVER" 2>/dev/null || true; SERVER=""; fi; }
trap 'stop; rm -rf "$WORK"' EXIT
cd "$WORK"
pass() { echo "✓ $1"; }
fail() {
  echo "✗ $1"
  exit 1
}
# at REF — check out REF with a clean working tree.
at() {
  stop
  git switch --quiet --detach "$1"
  git clean --quiet -fdx --exclude=.venv
}
pytest_q() { "$PYTHON" -m pytest -q -p no:cacheprovider --tb=line "$@"; }
# serve — start the café's API in the background, and wait until it answers.
serve() {
  "$PYTHON" -m cafe serve --port "$PORT" >"$WORK/server.log" 2>&1 &
  SERVER=$!
  for _ in $(seq 50); do
    curl -s -o /dev/null "$BASE/docs" && return 0
    sleep 0.2
  done
  fail "the café's API didn't start ($(cat "$WORK/server.log"))"
}
# status METHOD PATH [JSON] — the status line curl -i shows.
status() {
  if [ $# -ge 3 ]; then
    curl -s -i -X "$1" "$BASE$2" -H 'Content-Type: application/json' -d "$3" | head -n 1 | tr -d '\r'
  else
    curl -s -i -X "$1" "$BASE$2" | head -n 1 | tr -d '\r'
  fi
}

bash "$SCRIPT" >/dev/null
cd learn-api-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10; do
  git rev-parse --verify --quiet "lesson-$n-start" >/dev/null || fail "tag lesson-$n-start is missing"
done
for n in 2 3 4 5 6 7 8 9 10; do
  git rev-parse --verify --quiet "lesson-$n-done" >/dev/null || fail "tag lesson-$n-done is missing"
done
git rev-parse --verify --quiet lesson-7-red >/dev/null || fail "tag lesson-7-red is missing"
git rev-parse --verify --quiet breaking-change >/dev/null || fail "branch breaking-change is missing"
[ "$(git rev-parse main)" = "$(git rev-parse lesson-10-done)" ] || fail "main should end at lesson-10-done"
pass "tags and branches created"

# Identical history on every platform (fixed dates and identity).
first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-03-09T09:01" ] \
  || fail "first commit has the wrong author or date"
pass "commits have fixed authors and dates"

# Every Lesson's starting and finishing point has passing tests.
for ref in $(git tag --list 'lesson-*-start' 'lesson-*-done'); do
  at "$ref"
  out="$(pytest_q 2>&1)" || fail "tests fail at $ref ($out)"
done
pass "tests pass at every lesson-N-start and lesson-N-done"

# The server only listens on this computer.
grep -q 'host="127.0.0.1"' cafe/__main__.py || fail "the café should only listen on 127.0.0.1"

# Lesson 1: the first draft serves, with verbs in its URLs and a float total.
at lesson-1-start
serve
curl -s "$BASE/getMenu" | quiet_grep '"name":"Latte","price":3.2,"cost_price":0.61' || fail "the menu should leak cost prices"
[ "$(curl -s "$BASE/getOrder?id=1")" = '{"id":1,"customer":"C42","items":["latte","croissant"],"status":"collected","created":"02/03/2026 08:15","orderTotal":5.800000000000001}' ] \
  || fail "order 1 should show a float total ($(curl -s "$BASE/getOrder?id=1"))"
[ "$(curl -s "$BASE/getOrder?id=99")" = '{"error":"not found"}' ] || fail "a missing order should say 200 with an error"
[ "$(status GET '/getOrder?id=99')" = "HTTP/1.1 200 OK" ] || fail "a missing order should still be 200 at lesson-1-start"
pass "the first draft serves, with verbs in its URLs and unhelpful answers"

# Lesson 2: resources, with the same behaviour.
at lesson-2-done
serve
curl -s "$BASE/menu/latte" | quiet_grep '"name":"Latte"' || fail "lesson-2-done should serve /menu/latte"
[ "$(status GET /getMenu)" = "HTTP/1.1 404 Not Found" ] || fail "the old verb URLs should be gone"
pass "every resource has a URL"

# Lesson 3: methods and status codes.
at lesson-3-done
serve
[ "$(status POST /orders '{"customer":"C42","items":["latte"]}')" = "HTTP/1.1 201 Created" ] || fail "POST /orders should be 201"
[ "$(status GET /orders/99)" = "HTTP/1.1 404 Not Found" ] || fail "a missing order should be 404"
[ "$(status POST /orders '{"customer":"C42","items":["lattee"]}')" = "HTTP/1.1 400 Bad Request" ] || fail "an unknown item should be 400"
[ "$(status DELETE /orders/1)" = "HTTP/1.1 409 Conflict" ] || fail "cancelling a collected order should be 409"
[ "$(status DELETE /orders/3)" = "HTTP/1.1 204 No Content" ] || fail "cancelling an order should be 204"
[ "$(status PATCH /orders/2 '{"status":"brewing"}')" = "HTTP/1.1 409 Conflict" ] || fail "an invalid status change should be 409"
[ "$(status PUT /customers/C99 '{"name":"Mo Patel","email":"mo@example.com"}')" = "HTTP/1.1 201 Created" ] || fail "PUT a new customer should be 201"
[ "$(status PUT /customers/C99 '{"name":"Mo Patel","email":"mo@example.com"}')" = "HTTP/1.1 200 OK" ] || fail "PUT again should be 200"
curl -s -i -X POST "$BASE/orders" -H 'Content-Type: application/json' -d '{"customer":"C7","items":["tea"]}' \
  | tr -d '\r' | grep '^location: /orders/5$' >/dev/null || fail "POST /orders should give a Location"
pass "methods and status codes say what happened"

# Lesson 4: shapes; 422 for a request that doesn't fit, money in pence, no internal fields.
at lesson-4-done
serve
[ "$(curl -s "$BASE/menu/latte")" = '{"id":"latte","name":"Latte","price":{"amount":"3.20","currency":"GBP"}}' ] \
  || fail "a menu item should have a Money price and no cost ($(curl -s "$BASE/menu/latte"))"
curl -s "$BASE/orders/1" | quiet_grep '"total":{"amount":"5.80","currency":"GBP"},"status":"collected","placed_at":"2026-03-02T08:15:00Z"' \
  || fail "order 1 should add up to 5.80 with an ISO 8601 date"
[ "$(status POST /orders '{"customer":"C42","items":["latte"]}')" = "HTTP/1.1 422 Unprocessable Content" ] || fail "the old shape should be 422"
[ "$(status POST /orders '{"customer_id":"C42","lines":[{"item_id":"lattee"}]}')" = "HTTP/1.1 400 Bad Request" ] || fail "an unknown item should still be 400 at lesson-4-done"
pass "requests and responses have a consistent shape"

# Lesson 5: Problem Details.
at lesson-5-done
serve
curl -s -i "$BASE/orders/99" | tr -d '\r' | quiet_grep '^content-type: application/problem+json$' || fail "errors should be problem+json"
[ "$(curl -s "$BASE/orders/99")" = '{"type":"https://cafe.example/problems/order-not-found","title":"Order not found","status":404,"detail":"There'"'"'s no order 99. Check the id, or list orders with GET /orders.","instance":"/orders/99"}' ] \
  || fail "a missing order should be a Problem Details object ($(curl -s "$BASE/orders/99"))"
curl -s -X POST "$BASE/orders" -H 'Content-Type: application/json' -d '{"customer_id":"C42","lines":[{"item_id":"latte","quantity":0}]}' \
  | quiet_grep '"errors":\[{"pointer":"#/lines/0/quantity","detail":"Input should be greater than or equal to 1"}\]' \
  || fail "an invalid quantity should point at the field"
pass "every error is a Problem Details object"

# Lesson 6: cursor pages, filters and sorting.
at lesson-6-done
serve
page="$(curl -s "$BASE/orders?limit=5")"
[ "$(echo "$page" | "$PYTHON" -c 'import json,sys; p=json.load(sys.stdin); print([o["id"] for o in p["items"]], p["next"])')" \
  = "[23, 22, 21, 20, 19] /orders?limit=5&cursor=MjAyNi0wMy0wMlQxMTowNjowMCswMDowMHwxOQ" ] || fail "the first page should be the 5 newest ($page)"
next="$(curl -s "$BASE/orders?limit=5&cursor=MjAyNi0wMy0wMlQxMTowNjowMCswMDowMHwxOQ" | "$PYTHON" -c 'import json,sys; print([o["id"] for o in json.load(sys.stdin)["items"]])')"
[ "$next" = "[18, 17, 16, 15, 14]" ] || fail "the next page should carry on ($next)"
curl -s "$BASE/orders?status=placed" | quiet_grep '"next":null' || fail "the last page should have no next"
pass "orders page with a cursor, and filter and sort"

# Lesson 7: the red step fails for the reason the Lesson gives, then a retry is made once.
at lesson-7-red
out="$(pytest_q || true)"
echo "$out" | quiet_grep "^FAILED tests/test_idempotency.py::test_a_retried_order_with_the_same_key_is_made_once" || fail "the retry test should fail ($out)"
echo "$out" | quiet_grep "^2 failed, 27 passed" || fail "only the two idempotency tests should fail ($out)"
at lesson-7-done
serve
a="$(curl -s -X POST "$BASE/orders" -H 'Content-Type: application/json' -H 'Idempotency-Key: till-1-0042' -d '{"customer_id":"C42","lines":[{"item_id":"latte"}]}')"
b="$(curl -s -i -X POST "$BASE/orders" -H 'Content-Type: application/json' -H 'Idempotency-Key: till-1-0042' -d '{"customer_id":"C42","lines":[{"item_id":"latte"}]}' | tr -d '\r')"
echo "$a" | quiet_grep '"id":24,' || fail "the first order should be 24 ($a)"
echo "$b" | quiet_grep '^idempotent-replayed: true$' || fail "the retry should be replayed ($b)"
echo "$b" | quiet_grep '"id":24,' || fail "the retry should give back order 24"
pass "a retried order with the same Idempotency-Key is made once"

# Lesson 8: v1 and v2, v1 deprecated, old URLs redirect.
at lesson-8-done
serve
h="$(curl -s -i "$BASE/v1/orders/1" | tr -d '\r')"
echo "$h" | quiet_grep '^deprecation: @1796083200$' || fail "v1 should be deprecated ($h)"
echo "$h" | quiet_grep '^sunset: Wed, 30 Jun 2027 23:59:59 GMT$' || fail "v1 should have a Sunset date"
echo "$h" | quiet_grep '"customer_id":"C42"' || fail "v1 should still have customer_id"
curl -s "$BASE/v2/orders/1" | quiet_grep '"customer":{"id":"C42","name":"Sam Okafor"}' || fail "v2 should name the customer"
[ "$(status GET /orders/1)" = "HTTP/1.1 308 Permanent Redirect" ] || fail "old URLs should redirect to v1"
[ "$(status DELETE /v2/menu)" = "HTTP/1.1 405 Method Not Allowed" ] || fail "the wrong method on a v2 URL should be 405"
curl -s -i -X DELETE "$BASE/v2/menu" | tr -d '\r' | quiet_grep '^allow: GET$' || fail "a 405 should say which methods work"
pass "v1 and v2 side by side, with v1 deprecated"

# Lesson 9: the contract is kept, and a breaking change fails the contract test.
at lesson-9-done
cmp -s <("$PYTHON" -m cafe openapi) contract/openapi.json || fail "contract/openapi.json should match python -m cafe openapi"
at breaking-change
out="$(pytest_q tests/test_contract.py || true)"
echo "$out" | quiet_grep "Money.amount changed from string to number" || fail "the contract test should spot the breaking change ($out)"
echo "$out" | quiet_grep "^1 failed, 2 passed" || fail "only the contract test should fail ($out)"
pass "the contract test catches a breaking change"

# Lesson 10: REST, RPC and an event for the same order.
at lesson-10-done
serve
curl -s -X POST "$BASE/rpc" -H 'Content-Type: application/json' -d @styles/rpc.json | quiet_grep '^{"jsonrpc":"2.0","id":1,"result":{"id":24,' \
  || fail "the RPC call should place order 24"
tail -n 1 events.jsonl | quiet_grep '"type": "cafe.order.placed", "source": "/orders", "id": "order-24-placed"' || fail "an event should be announced"
[ "$(status POST /v2/orders "$(cat styles/rest.json)")" = "HTTP/1.1 201 Created" ] || fail "the REST call should be 201"
pass "the same order as REST, RPC and an event"

echo "All API Design practice repository checks passed."
