#!/usr/bin/env bash
# Tests src/practice/cli-practice/setup.sh: every file the Command Line Lessons rely on must exist, with the same contents,
# permissions and dates on every computer.
# Usage: bash src/practice/cli-practice/test.sh   (CI runs it on Linux and macOS)
set -euo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/setup.sh"
WORK="$(mktemp -d)"
trap 'chmod -R u+rwx "$WORK" 2>/dev/null; rm -rf "$WORK"' EXIT
cd "$WORK"
pass() { echo "✓ $1"; }
fail() {
  echo "✗ $1"
  exit 1
}
# mode FILE → octal permissions, on GNU (Linux) and BSD (macOS) stat.
mode() { stat -c %a "$1" 2>/dev/null || stat -f %Lp "$1"; }
sha() { if command -v sha1sum >/dev/null; then sha1sum; else shasum; fi; }

bash "$SCRIPT" >/dev/null
cd learn-cli-practice
for f in README.md .till-settings menus/drinks.txt menus/breakfast.txt menus/lunch.txt menus/specials.txt \
  "menus/notes from priya.txt" staff/rota.txt staff/contacts.csv config/till.conf config/cafe.env \
  logs/till.log logs/card-reader-debug.log scripts/backup.sh scripts/open-till.sh scripts/daily-total.sh \
  bin/specials bin/cafe-hello; do
  [ -f "$f" ] || fail "$f is missing"
done
[ "$(find orders -maxdepth 1 -name "*.csv" | wc -l | tr -d ' ')" = 7 ] || fail "orders/ needs 7 daily CSVs"
[ "$(find orders/archive -name "*.csv" | wc -l | tr -d ' ')" = 7 ] || fail "orders/archive needs 7 CSVs"
[ "$(find logs -name "till-*.log" | wc -l | tr -d ' ')" = 6 ] || fail "logs/ needs 6 dated till logs plus till.log"
pass "every file the Lessons use is there"

# The same contents on every computer: the Lessons quote counts, order numbers and totals.
digest="$(find . -type f | LC_ALL=C sort | while read -r f; do sha <"$f"; done | sha | cut -c1-12)"
[ "$digest" = "$(cat "$(dirname "$SCRIPT")/expected-digest.txt")" ] \
  || fail "file contents changed (digest $digest); if on purpose, re-run the Lessons' Labs and update expected-digest.txt"
[ "$(wc -l <orders/2026-01-05.csv | tr -d ' ')" = 41 ] || fail "orders/2026-01-05.csv should have 40 orders and a header"
[ "$(bash scripts/daily-total.sh orders/2026-01-05.csv)" = "Total: 150.20" ] || fail "daily-total.sh gives the wrong total"
grep -q ',latte,' orders/2026-01-11.csv || fail "the stray lower-case latte is missing"
[ "$(du -k logs/card-reader-debug.log | cut -f1)" -gt 100 ] || fail "card-reader-debug.log should be over 100 KB"
pass "contents are identical everywhere"

# Permissions: some wrong on purpose for Permissions & Ownership and Your First Shell Script.
[ "$(mode config/till.conf)" = 666 ] || fail "config/till.conf should start world-writable (666)"
[ "$(mode scripts/open-till.sh)" = 644 ] || fail "scripts/open-till.sh should start not executable"
[ "$(mode scripts/backup.sh)" = 644 ] || fail "scripts/backup.sh should start not executable"
[ "$(mode staff/contacts.csv)" = 600 ] || fail "staff/contacts.csv should be 600"
[ "$(mode bin/specials)" = 755 ] || fail "bin/specials should be executable"
pass "permissions are set (wrong ones on purpose)"

# Fixed dates, for ls -l and find -newer.
[ orders/2026-01-06.csv -nt orders/2026-01-05.csv ] || fail "order files should be dated a day apart"
[ logs/till.log -nt logs/till-2026-01-10.log ] || fail "till.log should be the newest log"
[ -n "$(find orders -name '*.csv' -newer orders/2026-01-09.csv)" ] || fail "find -newer should find later orders"
pass "file dates are fixed"

# The broken backup script fails in the ways Your First Shell Script fixes, but still says it finished.
out="$(bash scripts/backup.sh 2>&1)" || fail "backup.sh should (wrongly) exit 0 before it's fixed"
echo "$out" | grep -q "Backup finished" || fail "backup.sh should claim it finished"
[ ! -d backups ] || fail "backup.sh shouldn't manage to make backups/"
if bash -euo pipefail scripts/backup.sh >/dev/null 2>&1; then fail "set -euo pipefail should stop backup.sh"; fi
pass "backup.sh is broken in the expected ways"

# The café's commands work once bin/ is on the PATH.
[ "$(PATH="$PWD/bin:$PATH" specials Friday)" = "Friday: Hot chocolate with cream" ] || fail "specials Friday"
[ "$(bash -c 'source config/cafe.env && bin/cafe-hello')" = "Welcome to Learn Café! We open at 07:30." ] || fail "cafe-hello"
pass "bin/ commands work"

# The pretend till writes to logs/live.log and stops cleanly on SIGTERM.
bash scripts/open-till.sh >/dev/null &
pid=$!
sleep 3
kill -TERM "$pid"
wait "$pid" || fail "open-till.sh should exit 0 when stopped"
grep -q 'order 5001 paid by card' logs/live.log || fail "open-till.sh should write orders to logs/live.log"
pass "open-till.sh runs and stops"

# --force puts everything back (each Lesson's starting point).
cd "$WORK"
chmod 400 learn-cli-practice/config/till.conf
chmod 500 learn-cli-practice/menus
bash "$SCRIPT" --force >/dev/null
[ ! -e learn-cli-practice/logs/live.log ] || fail "--force should remove files made during a Lesson"
[ "$(mode learn-cli-practice/config/till.conf)" = 666 ] || fail "--force should reset permissions"
if bash "$SCRIPT" >/dev/null 2>&1; then fail "setup.sh should refuse to overwrite without --force"; fi
pass "--force resets everything"

echo "All Command Line practice checks passed."
