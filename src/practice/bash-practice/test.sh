#!/usr/bin/env bash
# Tests src/practice/bash-practice/setup.sh: the repository it builds must be the same on every computer, every
# Lesson's starting point must be one command away, every script must pass shellcheck (and the bats tests, once the
# repository has them) at every Lesson's end tag, and each script must behave the way its Lesson says.
# Usage: bash src/practice/bash-practice/test.sh   (CI runs it on Linux and macOS)
#
# It uses the pinned shellcheck and bats-core. If the ones on your PATH are different versions, it installs the
# pinned ones with the repository's own tools/install.sh into a cache folder (~/.cache/learn-bash-practice).
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
SCRIPT="$HERE/setup.sh"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
pass() { echo "✓ $1"; }
fail() {
  echo "✗ $1" >&2
  exit 1
}

[ "${BASH_VERSINFO[0]}" -ge 5 ] || fail "test.sh needs Bash 5 (this is $BASH_VERSION); on a Mac, brew install bash"

# ---- the pinned tools ------------------------------------------------------------------------------------------
want_shellcheck=0.12.0 want_bats=1.14.0
have_pinned() {
  [[ "$(shellcheck --version 2>/dev/null | sed -n 's/^version: //p')" == "$want_shellcheck" ]] &&
    [[ "$(bats --version 2>/dev/null)" == "Bats $want_bats" ]]
}
if ! have_pinned; then
  cache="${XDG_CACHE_HOME:-$HOME/.cache}/learn-bash-practice/$want_shellcheck-$want_bats"
  [ -x "$cache/bin/bats" ] || bash "$HERE/snapshots/01-start/tools/install.sh" "$cache" >/dev/null
  PATH="$cache/bin:$PATH"
  have_pinned || fail "couldn't get shellcheck $want_shellcheck and bats-core $want_bats"
fi
TOOLS_BIN="$(dirname "$(command -v shellcheck)")"
pass "shellcheck $want_shellcheck and bats-core $want_bats"

# ---- setup.sh --------------------------------------------------------------------------------------------------
cd "$WORK"
bash "$SCRIPT" >/dev/null
bash "$SCRIPT" second >/dev/null
[ "$(git -C learn-bash-practice rev-parse main)" = "$(git -C second rev-parse main)" ] ||
  fail "two runs of setup.sh should make identical commits"
cd learn-bash-practice
for n in $(seq 1 10); do
  git rev-parse --quiet --verify "lesson-$n-start^{commit}" >/dev/null || fail "tag lesson-$n-start is missing"
  git rev-parse --quiet --verify "lesson-$n-done^{commit}" >/dev/null || fail "tag lesson-$n-done is missing"
done
[ "$(git rev-parse main)" = "$(git rev-parse lesson-10-done)" ] || fail "main should be lesson-10-done"
[ -z "$(git status --porcelain)" ] || fail "a fresh copy should have nothing to commit"
pass "setup.sh makes the same repository every time, with a start and done tag for every Lesson"

cd "$WORK"
for n in $(seq 1 10); do
  bash "$SCRIPT" --force --lesson "$n" learn-bash-practice >/dev/null
  [ "$(git -C learn-bash-practice rev-parse HEAD)" = "$(git -C learn-bash-practice rev-parse "lesson-$n-start")" ] ||
    fail "--lesson $n should start at lesson-$n-start"
done
if bash "$SCRIPT" learn-bash-practice >/dev/null 2>&1; then fail "setup.sh should refuse to overwrite without --force"; fi
if bash "$SCRIPT" --force --lesson 11 learn-bash-practice >/dev/null 2>&1; then fail "--lesson 11 should be refused"; fi
pass "--force --lesson N gives a fresh copy at every Lesson's starting point"

# ---- every Lesson's end tag: shebangs, shellcheck and bats -----------------------------------------------------
cd "$WORK/second"
at() { git checkout --quiet --force "$1" && git clean --quiet -fdx; }
for n in $(seq 1 10); do
  at "lesson-$n-done"
  for f in $(git ls-files '*.sh'); do
    [ "$(head -n 1 "$f")" = "#!/usr/bin/env bash" ] || fail "$f at lesson-$n-done should start #!/usr/bin/env bash"
    [ -x "$f" ] || fail "$f at lesson-$n-done should be executable"
  done
  # shellcheck disable=SC2046 # one argument per script
  shellcheck $(git ls-files '*.sh') || fail "shellcheck found problems at lesson-$n-done"
  if [ -d test ]; then out="$(bats test 2>&1)" || fail "the bats tests fail at lesson-$n-done:
$out"; fi
done
pass "every script starts #!/usr/bin/env bash and passes shellcheck at every Lesson's end tag; bats passes from Lesson 9"

# ---- what each Lesson relies on --------------------------------------------------------------------------------
at lesson-1-start
[ ! -e scripts ] || fail "Lesson 1 starts with no scripts folder"
[ "$(find till -name '*.csv' | wc -l | tr -d ' ')" = 6 ] || fail "till/ should have six exports"
[ ! -e till/2026-12-06.csv ] || fail "the café is closed on Sunday 6 December: no export"
grep -q "uniq -c" notes/end-of-day.txt || fail "notes/end-of-day.txt should hold the evening's commands"
at lesson-1-done
out="$(scripts/sales-report.sh)"
[ "$(sed -n 2p <<<"$out" | tr -d ' ')" = 38 ] || fail "Lesson 1's report should count 38 orders"
[ "$(sed -n 4p <<<"$out")" = 135.00 ] || fail "Lesson 1's report should show 135.00"
pass "Lesson 1: the till exports and the first script"

at lesson-2-done
[ "$(scripts/sales-report.sh 2026-12-04 | sed -n 3p)" = "Takings: 121.90" ] || fail "Lesson 2: takings for 4 December"
[ "$(scripts/sales-report.sh | sed -n 4p)" = "Average: 3.55" ] || fail "Lesson 2: the average order"
at lesson-3-done
if scripts/sales-report.sh 2026-12-06 2>/dev/null; then fail "Lesson 3: a day with no export should exit 1"; fi
[ "$(scripts/sales-report.sh | head -n 1)" = "Sales report for 2026-12-05 (busy)" ] || fail "Lesson 3: busy"
[ "$(scripts/price.sh "Flat White")" = "Flat White: 2.90" ] || fail "Lesson 3: case ignores upper and lower case"
[ "$(scripts/price.sh Scones)" = "Scones: 2.20" ] || fail "Lesson 3: scone* matches Scones"
[ "$(scripts/stock-check.sh "oat milk (l)")" = "LOW: oat milk (l) (3 left, minimum 6)" ] || fail "Lesson 3: stock"
pass "Lessons 2 and 3: variables, arithmetic, if and case"

at lesson-4-done
[ "$(scripts/stock-check.sh | tail -n 1)" = "2 of 6 low" ] || fail "Lesson 4: two items are low"
[ "$(scripts/week.sh | tail -n 1)" = "Total: 165 orders" ] || fail "Lesson 4: 165 orders in the week"
lesson4_report="$(scripts/sales-report.sh 2026-12-04)"
at lesson-5-done
[ "$(scripts/sales-report.sh 2026-12-04)" = "$lesson4_report" ] || fail "Lesson 5's functions should change nothing"
grep -q "local " scripts/sales-report.sh || fail "Lesson 5 uses local variables"
pass "Lessons 4 and 5: loops, and functions that change nothing the report prints"

at lesson-6-done
[ "$(scripts/sales-report.sh -q)" = 135.00 ] || fail "Lesson 6: -q"
[ "$(head -n 4 till/2026-12-01.csv | scripts/sales-report.sh -q -)" = 9.60 ] || fail "Lesson 6: standard input"
set +e
scripts/sales-report.sh -x >/dev/null 2>&1
[ $? = 2 ] || fail "Lesson 6: an unknown option exits 2"
scripts/cafe.sh >/dev/null 2>&1
[ $? = 2 ] || fail "Lesson 6: cafe.sh with no command exits 2"
set -e
[ "$(scripts/cafe.sh price latte)" = "latte: 3.20" ] || fail "Lesson 6: cafe.sh passes on its arguments"
pass "Lesson 6: getopts, usage and standard input"

rm -rf /tmp/menus-backup
at lesson-7-start
out="$(scripts/backup-menus.sh 2>&1)" || fail "Lesson 7's unsafe backup should (wrongly) exit 0"
grep -q "Backed up the menus" <<<"$out" || fail "Lesson 7's unsafe backup should claim it worked"
[ ! -d backups ] || fail "Lesson 7's unsafe backup shouldn't manage to make backups/"
rm -rf /tmp/menus-backup
at lesson-7-done
out="$(scripts/backup-menus.sh)"
[ "$out" = "Backed up 3 menu files to backups/menus-$(date +%F).tar.gz" ] || fail "Lesson 7: the backup ($out)"
[ "$(tar -tzf "backups/menus-$(date +%F).tar.gz" | grep -c '\.txt$')" = 3 ] || fail "Lesson 7: three menus in the archive"
(cd /tmp && "$WORK/second/scripts/backup-menus.sh" >"$WORK/out" 2>"$WORK/err") && fail "Lesson 7: no menus folder should exit 1"
[ ! -s "$WORK/out" ] || fail "Lesson 7: errors shouldn't go to stdout"
grep -q "^backup-menus: no menus folder" "$WORK/err" || fail "Lesson 7: errors go to stderr"
pass "Lesson 7: the unsafe backup fails silently; the safe one works, and fails loudly on stderr"

at lesson-8-done
[ "$(scripts/sales-report.sh | sed -n 5p)" = "First order at 07:49, last at 16:42" ] || fail "Lesson 8: first and last order"
[ "$(scripts/sales-report.sh | sed -n 3p)" = "Takings: 135.00" ] || fail "Lesson 8: takings unchanged"
for f in till/*.csv; do
  git show "lesson-6-done:scripts/sales-report.sh" >"$WORK/old.sh"
  [ "$(scripts/sales-report.sh -q "$f")" = "$(bash "$WORK/old.sh" -q "$f")" ] || fail "Lesson 8: takings for $f changed"
done
pass "Lesson 8: arrays and here-docs give the same takings as before"

at lesson-9-start
codes="$(shellcheck -f gcc scripts/stock-check.sh | grep -o 'SC[0-9]*' | sort -u | tr '\n' ' ' || true)"
[ "$codes" = "SC2046 SC2053 SC2086 SC2162 " ] || fail "Lesson 9 starts with SC2046, SC2053, SC2086 and SC2162 (got $codes)"
[ "$(scripts/stock-check.sh "s*" | head -n 1)" = "LOW: scones (5 left, minimum 8)" ] || fail "Lesson 9: the s* bug"
at lesson-9-done
[ "$(bats test | head -n 1)" = "1..10" ] || fail "Lesson 9 ends with 10 bats tests"
scripts/check.sh >/dev/null || fail "Lesson 9: scripts/check.sh"
pass "Lesson 9: shellcheck's warnings at the start, and lint and tests passing at the end"

# cron runs a job from your home folder with a tiny PATH. A pretend home folder holds the tools in ~/.local/bin,
# where tools/install.sh puts them. Bash's own folder stays on the PATH, so a Mac finds Homebrew's Bash 5.
cron_home="$WORK/home"
mkdir -p "$cron_home/.local"
ln -sfn "$TOOLS_BIN" "$cron_home/.local/bin"
cron_path="$(dirname "$(command -v bash)"):/usr/bin:/bin"
as_cron() { (cd "$cron_home" && env -i HOME="$cron_home" LOGNAME=sam PATH="$cron_path" SHELL=/bin/sh /bin/sh -c "$1"); }
at lesson-10-start
scripts/nightly.sh >/dev/null || fail "Lesson 10: nightly.sh works by hand from the folder"
if as_cron "$WORK/second/scripts/nightly.sh" >/dev/null 2>&1; then fail "Lesson 10: nightly.sh should fail under cron"; fi
at lesson-10-done
if command -v flock >/dev/null; then
  as_cron "$WORK/second/scripts/nightly.sh" || fail "Lesson 10: nightly.sh should work under cron"
  grep -q "nightly run finished" logs/nightly.log || fail "Lesson 10: the log"
  [ -f reports/2026-12-05.txt ] || fail "Lesson 10: the report"
  (
    flock 9
    sleep 3
  ) 9>logs/nightly.lock &
  sleep 1
  if scripts/nightly.sh; then fail "Lesson 10: a second run should stop while the first holds the lock"; fi
  wait
  [[ "$(tail -n 1 logs/nightly.log)" == *"still going"* ]] || fail "Lesson 10: the second run says why it stopped"
  pass "Lesson 10: the nightly jobs fail under cron at the start and work at the end, with a log and a lock"
else
  pass "Lesson 10: skipped the cron and flock checks, because flock isn't installed (on a Mac: brew install flock)"
fi

echo "All Bash Scripting practice checks passed."
