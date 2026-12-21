#!/usr/bin/env bash
# Tests src/practice/concurrency-practice/setup.sh: every run the Concurrency & Async Lessons show must print what they quote.
# Usage: bash src/practice/concurrency-practice/test.sh   (needs Python 3.12+ with pytest, from requirements.txt; set PYTHON to
# choose the interpreter, and KITCHEN_PORT to choose the kitchen server's port). CI runs it on Linux and macOS.
#
# The races and the deadlock are forced with short sleeps, and times are rounded down to a tenth of a second, so
# the output is the same on every run. The one exception is CPU work (adding up the tills), which depends on the
# computer: for that, only the totals and which model is faster are checked.
set -euo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/setup.sh"
PYTHON="${PYTHON:-python3}"
PORT="${KITCHEN_PORT:-$((20000 + RANDOM % 20000))}"
WORK="$(mktemp -d)"
SERVER=""
cleanup() {
  [ -n "$SERVER" ] && kill "$SERVER" 2>/dev/null
  rm -rf "$WORK"
}
trap cleanup EXIT
cd "$WORK"
pass() { echo "✓ $1"; }
fail() {
  echo "✗ $1"
  exit 1
}
# at REF — check out REF with a clean working tree.
at() {
  git switch --quiet --detach "$1"
  git clean --quiet -fdx
}
pytest_q() { "$PYTHON" -m pytest -q -p no:cacheprovider --tb=short "$@"; }
run() { "$PYTHON" -m "kitchen.$1" "${@:2}" 2>&1; }
# same NAME EXPECTED ACTUAL — fail, showing both, unless they're identical.
same() {
  [ "$2" = "$3" ] || fail "$1: expected
$2
but got
$3"
}
lines() { printf '%s\n' "$@"; }
# A macOS CI runner's sleeps can overshoot by a second or more (6 orders that take 1.8s on Linux took 2.9s), so on
# macOS a time may be any amount late; it still can't be early, and everything else must match exactly.
[ "$(uname -s)" = Darwin ] && LATE=99 || LATE=0.2
# near NAME EXPECTED ACTUAL — like same, but each time such as "1.8s" may be up to 0.2s early or late (LATE), as a
# busy computer runs a little slower; everything else must match exactly.
near() {
  NEAR_WANT="$2" NEAR_GOT="$3" NEAR_LATE="$LATE" awk 'BEGIN {
    n = split(ENVIRON["NEAR_WANT"], w, "\n"); if (split(ENVIRON["NEAR_GOT"], g, "\n") != n) exit 1
    for (i = 1; i <= n; i++) {
      a = split(w[i], x, / +/); if (split(g[i], y, / +/) != a) exit 1
      for (j = 1; j <= a; j++) {
        if (x[j] ~ /^[0-9]+\.[0-9]s$/ && y[j] ~ /^[0-9]+\.[0-9]s$/) { d = x[j] - y[j]; if (d > 0.2 || -d > ENVIRON["NEAR_LATE"] + 0) exit 1 }
        else if (x[j] != y[j]) exit 1
      }
    }
  }' || fail "$1: expected (give or take 0.2s)
$2
but got
$3"
}
# timed NAME EXPECTED ACTUAL — same on Linux, where the times are exact; near on macOS, where they can be late.
timed() {
  if [ "$LATE" = 0.2 ]; then same "$@"; else near "$@"; fi
}
# seconds LINE — the first time in a line such as "6 orders: 1.8s on the clock, 0.0s of it working".
seconds() { echo "$1" | sed 's/^[^:]*: \([0-9][0-9]*\.[0-9]\)s on the clock.*/\1/'; }

bash "$SCRIPT" >/dev/null
cd learn-concurrency-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10; do
  for end in start done; do
    git rev-parse --verify --quiet "lesson-$n-$end" >/dev/null || fail "tag lesson-$n-$end is missing"
  done
  git merge-base --is-ancestor "lesson-$n-start" "lesson-$n-done" || fail "lesson-$n-start should come before lesson-$n-done"
done
for n in 2 3 4 5 6 7 8 9 10; do
  previous="$(git rev-parse "lesson-$((n - 1))-done")"
  start="$(git rev-parse "lesson-$n-start")"
  [ "$start" = "$previous" ] || [ "$(git rev-parse "$start^")" = "$previous" ] \
    || fail "lesson-$n-start should be lesson-$((n - 1))-done or the commit after it"
done
git rev-parse --verify --quiet lesson-7-threads >/dev/null || fail "tag lesson-7-threads is missing"
[ "$(git rev-parse main)" = "$(git rev-parse lesson-10-done)" ] || fail "main should end at lesson-10-done"
first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-12-01T09:01" ] \
  || fail "first commit has the wrong author or date"
pass "tags created in order, with fixed authors and dates"

# On macOS, the pytest arguments that leave out the tests that check wall-clock times, or that need one thread to
# start within 0.05s of another (the forced deadlock: a slow runner can start Ben after Ana has made her mocha).
untimed=()
[ "$(uname -s)" = Darwin ] && untimed=(-k "not (time_of_one or on_the_clock or slow_one_is_given_up or without_a_deadlock or deadlocks_and_says_so)")
for ref in $(git tag --list 'lesson-*'); do
  at "$ref"
  # Some tests time real waits, and a busy CI runner can be late. Try once more; macOS runners are slow enough
  # that the retry leaves out the tests that check wall-clock times (Linux still runs them).
  if ! pytest_q >/dev/null 2>&1; then
    out="$(pytest_q ${untimed[@]+"${untimed[@]}"} 2>&1)" || fail "tests fail at $ref
$out"
  fi
done
pass "tests pass at every tag"

rush6="$(lines "order 1: latte" "order 2: flat white" "order 3: cappuccino" "order 4: tea" "order 5: mocha" "order 6: hot chocolate")"
tills="$(lines "Till 1: £10,482,034.40" "Till 2: £10,483,093.44" "Till 3: £10,484,503.04" "Till 4: £10,486,435.52" "All tills: £41,936,066.40")"

# Lesson 1: one barista takes 1.8s, nearly all of it waiting; adding up the tills is all working.
at lesson-1-start
timed "sequential at lesson-1-start" "$(lines "$rush6" "6 orders in 1.8s" "Milk left: 14 (started with 20, 6 drinks made)")" "$(run sequential)"
out="$(run sales)"
same "sales totals at lesson-1-start" "$tills" "$(echo "$out" | tail -5)"
echo "$out" | head -1 | grep -q "^4 tills in [0-9.]*s$" || fail "sales should be timed at lesson-1-start ($out)"
at lesson-1-done
timed "sequential at lesson-1-done" "$(lines "$rush6" "6 orders: 1.8s on the clock, 0.0s of it working" "Milk left: 14 (started with 20, 6 drinks made)")" "$(run sequential)"
out="$(run sales | head -1)"
grep -q "^4 tills: [0-9.]*s on the clock, [0-9.]*s of it working$" <<<"$out" || fail "sales line at lesson-1-done ($out)"
[ "$(seconds "$out")" != "0.0" ] && [ "$(echo "$out" | sed 's/.*, \([0-9.]*\)s of it working/\1/')" != "0.0" ] \
  || fail "adding up the tills should be working, not waiting ($out)"
pass "lesson 1: 1.8s on the clock and 0.0s working for the orders; the tills are all work"

# Lesson 2: a thread per order makes the rush in 0.3s, and the shared milk count goes wrong.
at lesson-2-done
if [ "$LATE" = 0.2 ]; then
  same "threaded at lesson-2-done" "$(lines "6 orders: 0.3s on the clock, 0.0s of it working" "$rush6" "Milk left: 19 (started with 20, 6 drinks made)")" "$(run threaded)"
else
  # Every barista reads the milk count within the same 0.1s pour only if their 0.2s brews end together. A macOS
  # runner's sleeps can overshoot by more than that, so a late barista may read a count another already wrote: check
  # that updates were lost (more than 14 left), not exactly how many.
  out="$(run threaded)"
  near "threaded at lesson-2-done" "$(lines "6 orders: 0.3s on the clock, 0.0s of it working" "$rush6")" "$(echo "$out" | sed '$d')"
  echo "$out" | tail -1 | grep -qE '^Milk left: 1[5-9] \(started with 20, 6 drinks made\)$' \
    || fail "threaded at lesson-2-done should lose some of the milk updates ($(echo "$out" | tail -1))"
fi
pass "lesson 2: threads take 0.3s, and lose 5 portions of milk"

# Lesson 3: the rush loses 15 updates every time; with an instant pour, the race hides.
at lesson-3-start
for _ in 1 2 3; do
  same "rush at lesson-3-start" "$(lines "4 baristas poured 5 lattes each: 20 portions of milk used" "Milk left: 35 of 40 (it should be 20)" "Lost updates: 15")" "$(run rush)"
done
same "rush --pour 0 at lesson-3-start" "$(lines "4 baristas poured 5 lattes each: 20 portions of milk used" "Milk left: 20 of 40 (it should be 20)" "Lost updates: 0")" "$(run rush --pour 0)"
at lesson-3-done
out="$(pytest_q ${untimed[@]+"${untimed[@]}"} 2>&1)"
echo "$out" | tail -1 | grep -q "1 xfailed" || fail "lesson-3-done should have one test expected to fail
$out"
pass "lesson 3: the rush loses 15 updates on every run, and the race test is marked xfail"

# Lesson 4: the mocha station deadlocks (and says so), until the tools are picked up in one order or with timeouts.
if [ "$LATE" = 0.2 ]; then
  at lesson-4-start
  out="$(run mocha || true)"
  same "mocha at lesson-4-start" "$(lines "Ana picks up the milk jug" "Ben picks up the chocolate tin" "Ana reaches for the chocolate tin" \
    "Ben reaches for the milk jug" "Deadlock! After 1s Ana holds the milk jug and Ben holds the chocolate tin, and each is waiting for the other's")" "$out"
  if run mocha >/dev/null; then fail "a deadlock should exit with status 1"; fi
  at lesson-4-done
  same "mocha at lesson-4-done" "$(lines "Ana picks up the milk jug" "Ana reaches for the chocolate tin" "Ana picks up the chocolate tin and makes a mocha" \
    "Ben picks up the milk jug" "Ben reaches for the chocolate tin" "Ben picks up the chocolate tin and makes a hot chocolate" "Both drinks made")" "$(run mocha)"
  same "mocha --timeouts at lesson-4-done" "$(lines "Ana picks up the milk jug" "Ben picks up the chocolate tin" "Ana reaches for the chocolate tin" \
    "Ben reaches for the milk jug" "Ana gives up on the chocolate tin and puts the milk jug down" "Ben picks up the milk jug and makes a hot chocolate" \
    "Ana picks up the milk jug" "Ana reaches for the chocolate tin" "Ana picks up the chocolate tin and makes a mocha" "Both drinks made")" "$(run mocha --timeouts)"
else
  # On macOS a slow runner can start one barista long after the other, so which tool each picks up first (and so
  # the forced deadlock) isn't fixed: check only that the fixed versions make both drinks. Linux checks every line.
  # --timeouts finishes about 0.3s inside the kitchen's 1s deadlock report, which a busy runner can overrun, so each
  # gets three tries; a real deadlock fails all three.
  both_drinks() { for _ in 1 2 3; do run mocha "$@" | tail -1 | grep -qx "Both drinks made" && return 0; done; return 1; }
  at lesson-4-done
  both_drinks || fail "mocha at lesson-4-done should make both drinks"
  both_drinks --timeouts || fail "mocha --timeouts at lesson-4-done should make both drinks"
fi
same "rush at lesson-4-done" "$(lines "4 baristas poured 5 lattes each: 20 portions of milk used" "Milk left: 20 of 40 (it should be 20)" "Lost updates: 0")" "$(run rush)"
timed "threaded at lesson-4-done" "$(lines "6 orders: 0.8s on the clock, 0.0s of it working" "$rush6" "Milk left: 14 (started with 20, 6 drinks made)")" "$(run threaded)"
pytest_q tests/test_race.py | tail -1 | grep -q "^52 passed" || fail "lesson-4-done should run the rush test 50 times"
pass "lesson 4: a deadlock reported at the start; lock ordering, timeouts and a locked count at the end"

# Lesson 5: baristas go home with 4 orders left on the shared counter, until a queue and sentinels fix it.
at lesson-5-start
if [ "$LATE" = 0.2 ]; then
  same "tills at lesson-5-start" "$(lines "Tills took 6 orders, and the baristas made 2" \
    "Left on the counter: order 3 (cappuccino), order 4 (tea), order 5 (mocha), order 6 (hot chocolate)")" "$(run tills)"
else
  # The tills close about 0.1s before the baristas finish their first drinks. A slow macOS runner can run the tills
  # late enough that the baristas get through more orders first, so check only that some are made and the rest left.
  out="$(run tills)"
  made="$(echo "$out" | sed -n '1s/^Tills took 6 orders, and the baristas made \([1-5]\)$/\1/p')"
  [ -n "$made" ] || fail "tills at lesson-5-start should make some but not all of the 6 orders ($out)"
  left="$(echo "$out" | sed -n '2s/^Left on the counter: //p' | grep -o 'order [0-9]' | wc -l | tr -d ' ')"
  [ "$left" = "$((6 - made))" ] || fail "tills at lesson-5-start should leave $((6 - made)) orders on the counter ($out)"
fi
at lesson-5-done
same "tills at lesson-5-done" "$(lines "Tills took 6 orders, and the baristas made 6" "Left on the counter: nothing")" "$(run tills)"
pass "lesson 5: a shared list leaves 4 orders behind; a queue makes all 6"

# Lesson 6: threads don't speed up the tills, because of the GIL; processes do.
at lesson-6-start
run gil | grep -q "^GIL enabled: " || fail "gil should say whether the GIL is enabled"
same "sales --threads totals" "$tills" "$(run sales --threads | tail -5)"
at lesson-6-done
threads="$(seconds "$(run sales --threads | head -1)")"
out="$(run sales --processes)"
same "sales --processes totals" "$tills" "$(echo "$out" | tail -5)"
processes="$(seconds "$(echo "$out" | head -1)")"
"$PYTHON" -c "import sys; sys.exit(not $processes < 0.8 * $threads)" \
  || fail "processes ($processes s) should beat threads ($threads s) by a clear margin"
pass "lesson 6: 4 tills on threads take ${threads}s, in processes ${processes}s"

# Lesson 7: a pool runs the orders, turns the milkshake into an apology, and swaps to processes in one line.
at lesson-7-threads
timed "pool orders at lesson-7-threads" "$(lines "$rush6" "Sorry, order 7: we don't make milkshake" "7 orders: 0.8s on the clock, 0.0s of it working" \
  "Milk left: 14 (started with 20)")" "$(run pool orders)"
same "pool sales at lesson-7-threads" "$tills" "$(run pool sales | tail -5)"
at lesson-7-done
same "pool sales at lesson-7-done" "$tills" "$(run pool sales | tail -5)"
[ "$(git diff --numstat lesson-7-threads lesson-7-done)" = "$(printf '1\t1\tkitchen/pool.py')" ] \
  || fail "lesson-7-done should change exactly one line of kitchen/pool.py"
pass "lesson 7: the pool apologises for the milkshake, and the process pool is a one-line change"

# Lesson 8: time.sleep in a coroutine freezes the event loop for the whole 1.8s; asyncio.sleep fixes it.
at lesson-8-start
timed "async_kitchen at lesson-8-start" "$(lines "6 orders: 1.8s on the clock, 0.0s of it working" "$rush6" \
  "Milk left: 14 (started with 20, 6 drinks made)" "Longest the clock stopped ticking: 1.8s")" "$(run async_kitchen)"
at lesson-8-done
timed "async_kitchen at lesson-8-done" "$(lines "6 orders: 0.3s on the clock, 0.0s of it working" "$rush6" \
  "Milk left: 14 (started with 20, 6 drinks made)" "Longest the clock stopped ticking: 0.0s")" "$(run async_kitchen)"
pass "lesson 8: a blocking call freezes the loop for 1.8s; awaiting takes 0.3s"

# Lesson 9: a client orders from the kitchen server one drink at a time, then all at once, with a timeout.
start_server() {
  "$PYTHON" -m kitchen.server --port "$PORT" >"$WORK/server.log" 2>&1 &
  SERVER=$!
  for _ in $(seq 50); do
    grep -q "listening" "$WORK/server.log" && return
    sleep 0.1
  done
  fail "the kitchen server didn't start: $(cat "$WORK/server.log")"
}
stop_server() {
  kill "$SERVER"
  wait "$SERVER" 2>/dev/null || true
  SERVER=""
}
answers="$(lines "READY latte" "READY flat white" "READY cappuccino" "READY tea" "READY mocha" "READY hot chocolate")"
at lesson-9-start
out="$(run client --port "$PORT" || true)"
same "client with no server" "Can't reach the kitchen server on 127.0.0.1:$PORT. Start it first with python -m kitchen.server" "$out"
start_server
same "server log" "Kitchen server listening on 127.0.0.1:$PORT (Ctrl+C to stop)" "$(cat "$WORK/server.log")"
timed "client at lesson-9-start" "$(lines "$answers" "6 drinks: 1.8s on the clock, 0.0s of it working")" "$(run client --port "$PORT")"
stop_server
at lesson-9-done
start_server
timed "client at lesson-9-done" "$(lines "6 drinks: 0.3s on the clock, 0.0s of it working" "$answers")" "$(run client --port "$PORT")"
for option in "" --gather; do
  timed "client $option with cold brew" "$(lines "3 drinks: 1.0s on the clock, 0.0s of it working" "READY latte" "GAVE UP on cold brew after 1s" \
    "SORRY we don't make milkshake")" "$(run client --port "$PORT" $option latte "cold brew" milkshake)"
done
stop_server
pass "lesson 9: one at a time takes 1.8s, all at once 0.3s, and a slow cold brew is given up after 1s"

# Lesson 10: every model side by side.
at lesson-10-done
out="$(run compare)"
near "compare: waiting" "$(lines "6 orders (waiting)            on the clock  working" "  one after another               1.8s     0.0s" \
  "  a thread for each order         0.8s     0.0s" "  a pool of 3 threads             0.8s     0.0s" "  asyncio, on one thread          0.3s     0.0s")" \
  "$(echo "$out" | head -5)"
echo "$out" | sed -n '6p' | grep -q "^4 tills (working)$" || fail "compare should time the tills ($out)"
[ -f CHOOSING.md ] || fail "lesson-10-done should have CHOOSING.md"
pass "lesson 10: compare times every model, and CHOOSING.md is there"

# Running again refuses to overwrite, unless --force.
cd "$WORK"
if bash "$SCRIPT" >/dev/null 2>&1; then fail "it should refuse to overwrite an existing folder"; fi
bash "$SCRIPT" --force >/dev/null || fail "--force should recreate the folder"
bash "$SCRIPT" "$WORK/custom place" >/dev/null || fail "a folder with a space in its name should work"
[ -d "$WORK/custom place/.git" ] || fail "custom folder not created"
pass "re-runs, --force and custom folders work"

echo "✓ all Concurrency & Async practice repo checks passed on $(uname -s) with $(git --version) and $("$PYTHON" --version)"
