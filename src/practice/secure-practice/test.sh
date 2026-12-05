#!/usr/bin/env bash
# Tests src/practice/secure-practice/setup.sh: every exploit and fix the Secure Coding Lessons rely on must work.
# Usage: bash src/practice/secure-practice/test.sh [--no-audit]   (needs Python 3.12+ with the packages in requirements.txt, and
# curl; set PYTHON to choose the interpreter, PORT to choose the port the café is served on). CI runs it on Linux and
# macOS. The pip-audit checks (Lesson 9) ask PyPI's vulnerability database, so they need the internet: --no-audit
# skips them (the pins are still checked).
set -euo pipefail

AUDIT=1
for arg in "$@"; do
  case "$arg" in
    --no-audit) AUDIT=0 ;;
    *)
      echo "Unknown option: $arg" >&2
      exit 2
      ;;
  esac
done
SCRIPT="$(cd "$(dirname "$0")" && pwd)/setup.sh"
PYTHON="${PYTHON:-python3}"
PORT="${PORT:-8766}"
BASE="http://127.0.0.1:$PORT"
WORK="$(mktemp -d)"
SERVER=""
# From Lesson 6 on, the café needs a signing key from the environment.
export CAFE_SECRET_KEY="a-key-for-test-sh-only-never-use-it-anywhere-else"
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
  git checkout --quiet -- .
  git switch --quiet --detach "$1"
  git clean --quiet -fdx --exclude=.venv
}
pytest_q() { "$PYTHON" -m pytest -q -p no:cacheprovider --tb=line "$@"; }
# serve — start the café's API in the background, and wait until it answers.
serve() {
  "$PYTHON" -m cafe serve --port "$PORT" >"$WORK/server.log" 2>&1 &
  SERVER=$!
  for _ in $(seq 50); do
    curl -s -o /dev/null "$BASE/menu" && return 0
    sleep 0.2
  done
  fail "the café's API didn't start ($(cat "$WORK/server.log"))"
}
# token EMAIL PASSWORD — log in and print the token.
token() {
  curl -s -X POST "$BASE/login" -H 'Content-Type: application/json' -d "{\"email\":\"$1\",\"password\":\"$2\"}" \
    | "$PYTHON" -c 'import json,sys; print(json.load(sys.stdin)["token"])'
}
# as TOKEN CURL_ARGS… — curl with the token as a Bearer token.
as() {
  local t="$1"
  shift
  curl -s -H "Authorization: Bearer $t" "$@"
}
# red N FILE — lesson-N-done's new test FILE fails on lesson-N-start's code: the weakness is really there.
red() {
  at "lesson-$1-start"
  git checkout --quiet "lesson-$1-done" -- "tests/$2"
  if out="$(pytest_q "tests/$2" 2>&1)"; then fail "lesson-$1-done's tests/$2 should fail at lesson-$1-start ($out)"; fi
  git reset --quiet --hard
}
search() { curl -s -G "$BASE/menu/search" --data-urlencode "q=$1"; }
json='Content-Type: application/json'

bash "$SCRIPT" >/dev/null
cd learn-secure-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10; do
  for end in start done; do
    git rev-parse --verify --quiet "lesson-$n-$end" >/dev/null || fail "tag lesson-$n-$end is missing"
  done
done
[ "$(git rev-parse main)" = "$(git rev-parse lesson-10-done)" ] || fail "main should end at lesson-10-done"
pass "tags created"

# Identical history on every platform (fixed dates and identity).
first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-03-16T09:01" ] \
  || fail "first commit has the wrong author or date"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' main)" = "Learn Practice <practice@learn.invalid> 2026-03-16T09:12" ] \
  || fail "last commit has the wrong author or date"
pass "commits have fixed authors and dates"

# Every Lesson's starting and finishing point has passing tests.
for ref in $(git tag --list 'lesson-*-start' 'lesson-*-done'); do
  at "$ref"
  out="$(pytest_q 2>&1)" || fail "tests fail at $ref ($out)"
done
pass "tests pass at every lesson-N-start and lesson-N-done"

# Each Lesson's new tests fail on its starting code, so the weakness is really there and the tests catch it.
red 2 test_input.py
red 3 test_injection.py
red 4 test_passwords.py
red 5 test_access.py
red 6 test_secrets.py
red 7 test_xss.py
red 8 test_limits.py
red 10 test_defaults.py
pass "each Lesson's new tests fail at its start"

# The café only ever listens on this computer, from the first commit to the last.
for ref in lesson-1-start main; do
  at "$ref"
  grep -q 'host=LOCAL' cafe/__main__.py || fail "the café should only listen on 127.0.0.1 at $ref"
  if out="$("$PYTHON" -m cafe serve --host 0.0.0.0 --port "$PORT" 2>&1)"; then fail "serve --host 0.0.0.0 should fail at $ref"; fi
  echo "$out" | grep -q '^Refusing to listen on 0.0.0.0. This café has security weaknesses on purpose' \
    || fail "serve --host 0.0.0.0 should explain why it refuses at $ref ($out)"
done
at lesson-1-start
grep -q 'Only ever attack your own local copy' README.md || fail "the README should carry the ethics note"
pass "the café refuses to listen anywhere but 127.0.0.1"

# Lesson 1: a threat model, with the ethics note.
at lesson-1-start
[ ! -e THREATS.md ] || fail "THREATS.md should be written in Lesson 1"
at lesson-1-done
grep -q 'STRIDE' THREATS.md && grep -q 'Only ever attack your own local copy' THREATS.md \
  || fail "THREATS.md should use STRIDE and carry the ethics note"
pass "Lesson 1: a STRIDE threat model with an ethics note"

# Lesson 2: a negative quantity makes a negative total, until every field is checked.
negative='{"lines":[{"item_id":"latte","quantity":-10}]}'
at lesson-2-start
serve
sam="$(token sam@example.com sunshine1)"
out="$(as "$sam" -X POST "$BASE/orders" -H "$json" -d "$negative")"
echo "$out" | grep -q '"total":{"amount":"-32.00","currency":"GBP"}' || fail "a negative quantity should make a negative total ($out)"
at lesson-2-done
serve
sam="$(token sam@example.com sunshine1)"
out="$(as "$sam" -i -X POST "$BASE/orders" -H "$json" -d "$negative" | tr -d '\r')"
echo "$out" | grep -q '^HTTP/1.1 422 Unprocessable Content$' || fail "a negative quantity should be 422 ($out)"
echo "$out" | grep -q '"errors":\[{"pointer":"#/lines/0/quantity","detail":"Input should be greater than or equal to 1"}\]' \
  || fail "the 422 should point at the quantity ($out)"
pass "Lesson 2: a negative quantity is exploitable, then turned away"

# Lesson 3: the search builds SQL from the search words, until they're passed as a parameter.
union="zzz' UNION SELECT email, password_hash, 0 FROM accounts --"
at lesson-3-start
serve
[ "$(curl -s -o /dev/null -w '%{http_code}' -G "$BASE/menu/search" --data-urlencode "q='")" = 500 ] || fail "a lone quote should break the SQL"
search "' OR 1=1 --" | grep -q '"id":"pumpkin-spice-latte"' || fail "' OR 1=1 -- should show the secret menu item"
[ "$(search "$union")" = '{"items":[{"id":"martin@example.com","name":"4f2d44220afc1f255f0e5f5cb275f1e2","price":{"amount":"0.00","currency":"GBP"}},{"id":"priya@example.com","name":"d5c0607301ad5d5c1528962a83992ac8","price":{"amount":"0.00","currency":"GBP"}},{"id":"sam@example.com","name":"d5c0607301ad5d5c1528962a83992ac8","price":{"amount":"0.00","currency":"GBP"}}]}' ] \
  || fail "the UNION should read the accounts and their password hashes ($(search "$union"))"
at lesson-3-done
serve
for attack in "'" "' OR 1=1 --" "$union"; do
  [ "$(search "$attack")" = '{"items":[]}' ] || fail "the search should only search for $attack"
done
[ "$(search latte)" = '{"items":[{"id":"latte","name":"Latte","price":{"amount":"3.20","currency":"GBP"}}]}' ] || fail "an ordinary search should still work"
pass "Lesson 3: SQL injection reads the accounts, then a parameter stops it"

# Lesson 4: unsalted MD5 hashes and a login that says which part was wrong, until scrypt and one answer.
login_detail() {
  curl -s -X POST "$BASE/login" -H "$json" -d "{\"email\":\"$1\",\"password\":\"$2\"}" \
    | "$PYTHON" -c 'import json,sys; p=json.load(sys.stdin); print(p["status"], p["title"])'
}
at lesson-4-start
[ "$("$PYTHON" -c "from cafe import db; print(db.query('SELECT email, password_hash FROM accounts'))")" \
  = "[('sam@example.com', 'd5c0607301ad5d5c1528962a83992ac8'), ('priya@example.com', 'd5c0607301ad5d5c1528962a83992ac8'), ('martin@example.com', '4f2d44220afc1f255f0e5f5cb275f1e2')]" ] \
  || fail "the accounts should have unsalted MD5 hashes at lesson-4-start"
[ "$("$PYTHON" -c "import hashlib; print(hashlib.md5(b'sunshine1').hexdigest())")" = d5c0607301ad5d5c1528962a83992ac8 ] || fail "Sam's hash should be MD5 of sunshine1"
serve
[ "$(login_detail nobody@example.com sunshine1)" = "401 No account with that email" ] || fail "an unknown email should say so at lesson-4-start"
[ "$(login_detail sam@example.com latte)" = "401 Wrong password" ] || fail "a wrong password should say so at lesson-4-start"
at lesson-4-done
"$PYTHON" -c "from cafe import db; h=[r[0] for r in db.query('SELECT password_hash FROM accounts')]; assert all(x.startswith('scrypt\$16384\$8\$1\$') for x in h) and len(set(h)) == 3, h" \
  || fail "the accounts should have salted scrypt hashes at lesson-4-done"
serve
[ "$(login_detail nobody@example.com sunshine1)" = "401 Login failed" ] || fail "an unknown email should just fail at lesson-4-done"
[ "$(login_detail sam@example.com latte)" = "401 Login failed" ] || fail "a wrong password should just fail at lesson-4-done"
token sam@example.com sunshine1 | grep -q '^C42\.' || fail "the right password should still log in"
pass "Lesson 4: MD5 hashes and a login that gives emails away, then scrypt and one answer"

# Lesson 5: any logged-in customer can read any order, until orders are checked for their owner.
at lesson-5-start
serve
out="$(as "$(token sam@example.com sunshine1)" "$BASE/orders/2")"
echo "$out" | grep -q '"customer_id":"C7",.*"note":"Oat milk, please"' || fail "Sam should be able to read Priya's order 2 ($out)"
at lesson-5-done
serve
sam="$(token sam@example.com sunshine1)"
[ "$(as "$sam" -o /dev/null -w '%{http_code}' "$BASE/orders/2")" = 404 ] || fail "Sam shouldn't see Priya's order 2"
[ "$(as "$sam" -o /dev/null -w '%{http_code}' "$BASE/orders/1")" = 200 ] || fail "Sam should still see his order 1"
as "$(token priya@example.com sunshine1)" "$BASE/orders/2" | grep -q '"customer_id":"C7"' || fail "Priya should still see her order 2"
pass "Lesson 5: one customer reads another's order, then only their own"

# Lesson 6: the signing key is in the code, so anyone can make a token, until it comes from the environment.
forged="C7.$("$PYTHON" -c 'import hashlib, hmac; print(hmac.new(b"learn-cafe-secret-2026", b"C7", hashlib.sha256).hexdigest())')"
at lesson-6-start
[ "$(git grep -n 'SECRET_KEY =' -- cafe)" = 'cafe/tokens.py:8:SECRET_KEY = "learn-cafe-secret-2026"' ] || fail "the key should be in the code at lesson-6-start"
serve
as "$forged" "$BASE/orders/2" | grep -q '"customer_id":"C7"' || fail "a forged token should read Priya's order"
at lesson-6-done
[ "$(git grep -c 'learn-cafe-secret-2026' -- cafe || true)" = "" ] || fail "the key should be gone from the code"
if out="$(env -u CAFE_SECRET_KEY "$PYTHON" -m cafe serve --port "$PORT" 2>&1)"; then fail "serve should refuse to start without a key"; fi
echo "$out" | grep -q "^Refusing to start. CAFE_SECRET_KEY isn't set, or is shorter than 32 characters." || fail "serve should say the key is missing ($out)"
serve
[ "$(as "$forged" -o /dev/null -w '%{http_code}' "$BASE/orders/2")" = 401 ] || fail "a forged token should be refused"
token priya@example.com sunshine1 | grep -q '^C7\.' || fail "logging in should still work with a key from the environment"
pass "Lesson 6: a key in the code forges tokens, then the key comes from the environment"

# Lesson 7: a note goes into the kitchen page as HTML, until it's escaped.
script="<script>alert('hacked')</script>"
note_order() { as "$(token sam@example.com sunshine1)" -o /dev/null -X POST "$BASE/orders" -H "$json" -d "{\"lines\":[{\"item_id\":\"tea\"}],\"note\":\"$script\"}"; }
at lesson-7-start
serve
note_order
as "$(token martin@example.com flat-white-forever)" "$BASE/kitchen" | grep -qF "<p>Note: $script</p>" || fail "the script should reach the kitchen page"
at lesson-7-done
serve
note_order
page="$(as "$(token martin@example.com flat-white-forever)" "$BASE/kitchen")"
echo "$page" | grep -qF "<p>Note: &lt;script&gt;alert(&#x27;hacked&#x27;)&lt;/script&gt;</p>" || fail "the note should be escaped ($page)"
echo "$page" | grep -qF "$script" && fail "the script shouldn't reach the kitchen page"
pass "Lesson 7: a note's script reaches the kitchen screen, then it's escaped"

# Lesson 8: login can be guessed for ever, until 5 wrong passwords a minute.
guesses() {
  for guess in 123456 password qwerty letmein coffee sunshine1; do
    curl -s -o /dev/null -w '%{http_code} ' -X POST "$BASE/login" -H "$json" -d "{\"email\":\"sam@example.com\",\"password\":\"$guess\"}"
  done
}
at lesson-8-start
serve
[ "$(guesses)" = "401 401 401 401 401 200 " ] || fail "the sixth guess should log in at lesson-8-start"
at lesson-8-done
serve
[ "$(guesses)" = "401 401 401 401 401 429 " ] || fail "the sixth guess should be 429 at lesson-8-done"
out="$(curl -s -i -X POST "$BASE/login" -H "$json" -d '{"email":"sam@example.com","password":"sunshine1"}' | tr -d '\r')"
echo "$out" | grep -q '^retry-after: [1-6][0-9]*$' || fail "429 should say when to try again ($out)"
pass "Lesson 8: passwords can be guessed for ever, then 429 after 5 wrong"

# Lesson 9: a pinned AnyIO with known vulnerabilities, until it's upgraded.
at lesson-9-start
grep -q '^anyio==4.14.1$' requirements.txt || fail "lesson-9-start should pin anyio 4.14.1"
if [ "$AUDIT" = 1 ]; then
  if out="$("$PYTHON" -m pip_audit -r requirements.txt --no-deps --disable-pip 2>&1)"; then fail "pip-audit should find anyio's vulnerabilities ($out)"; fi
  echo "$out" | grep -q '^Found 3 known vulnerabilities in 1 package$' || fail "pip-audit should find 3 vulnerabilities ($out)"
  echo "$out" | grep -q '^anyio 4.14.1  PYSEC-2026-4025 4.14.2$' || fail "pip-audit should name anyio 4.14.1 ($out)"
fi
at lesson-9-done
grep -q '^anyio==4.16.0$' requirements.txt || fail "lesson-9-done should pin anyio 4.16.0"
[ "$(git diff --stat lesson-9-start lesson-9-done)" = " requirements.txt | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)" ] || fail "Lesson 9 should only change requirements.txt"
if [ "$AUDIT" = 1 ]; then
  out="$("$PYTHON" -m pip_audit -r requirements.txt --no-deps --disable-pip 2>&1)" || fail "pip-audit should pass at lesson-9-done ($out)"
  echo "$out" | grep -q '^No known vulnerabilities found$' || fail "pip-audit should find nothing ($out)"
  pass "Lesson 9: pip-audit finds AnyIO 4.14.1's vulnerabilities, then none"
else
  pass "Lesson 9: AnyIO is pinned at 4.14.1, then 4.16.0 (pip-audit skipped: --no-audit)"
fi

# Lesson 10: a new endpoint forgets to ask for a login, until a login is the default.
at lesson-10-start
serve
[ "$(curl -s "$BASE/orders/2/receipt")" = "Learn Café: order 2 for Priya Shah
1 x Tea: £2.20
Total: £2.20" ] || fail "anyone should be able to read Priya's receipt at lesson-10-start ($(curl -s "$BASE/orders/2/receipt"))"
at lesson-10-done
serve
[ "$(curl -s -o /dev/null -w '%{http_code}' "$BASE/orders/2/receipt")" = 401 ] || fail "a receipt should need a login"
sam="$(token sam@example.com sunshine1)"
[ "$(as "$sam" -o /dev/null -w '%{http_code}' "$BASE/orders/2/receipt")" = 404 ] || fail "Sam shouldn't see Priya's receipt"
as "$sam" "$BASE/orders/1/receipt" | grep -q '^Learn Café: order 1 for Sam Okafor$' || fail "Sam should see his own receipt"
[ "$(curl -s -o /dev/null -w '%{http_code}' "$BASE/menu")" = 200 ] || fail "the menu should still be public"
h="$(curl -s -i "$BASE/menu" | tr -d '\r')"
for header in "x-content-type-options: nosniff" "x-frame-options: DENY" "content-security-policy: default-src 'none'; frame-ancestors 'none'"; do
  echo "$h" | grep -qF "$header" || fail "every answer should have $header ($h)"
done
pass "Lesson 10: a new endpoint is open to anyone, then a login is the default"

echo "All Secure Coding practice repository checks passed."
