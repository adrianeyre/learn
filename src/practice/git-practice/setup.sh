#!/usr/bin/env bash
# Creates the practice repository used by the Git Course (PRD §10.1): a small café menu with
# a history ready for the merge, rebase, conflict, remote and bisect exercises.
#
#   bash src/practice/git-practice/setup.sh                 creates ./learn-git-practice
#   bash src/practice/git-practice/setup.sh ~/somewhere     creates it somewhere else
#   bash src/practice/git-practice/setup.sh --force DIR     replaces DIR if it already exists
#
# Works on macOS, Linux and Windows (Git Bash). Needs Git 2.28 or newer. It never touches your
# global Git settings: the name, email and options it needs are set inside the practice repo only.
set -euo pipefail

FORCE=0
TARGET=""
for arg in "$@"; do
  case "$arg" in
    -f | --force) FORCE=1 ;;
    -h | --help)
      sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    -*)
      echo "Unknown option: $arg (try --help)" >&2
      exit 2
      ;;
    *) TARGET="$arg" ;;
  esac
done
TARGET="${TARGET:-learn-git-practice}"
REMOTE="${TARGET%/}-remote.git"

if [ -e "$TARGET" ] || [ -e "$REMOTE" ]; then
  if [ "$FORCE" = 1 ]; then
    rm -rf "$TARGET" "$REMOTE"
  else
    echo "$TARGET already exists. Use --force to replace it, or choose another folder." >&2
    exit 1
  fi
fi

# Git 2.28+ is needed for `git init --initial-branch`.
version="$(git --version | sed 's/[^0-9.]*\([0-9][0-9]*\)\.\([0-9][0-9]*\).*/\1 \2/')"
set -- $version
if [ "${1:-0}" -lt 2 ] || { [ "${1:-0}" -eq 2 ] && [ "${2:-0}" -lt 28 ]; }; then
  echo "Git 2.28 or newer is needed (you have $(git --version))." >&2
  exit 1
fi

git init --quiet --initial-branch=main "$TARGET"
cd "$TARGET"

# Settings for this repo only, so the history is the same on every computer.
git config user.name "Learn Practice"
git config user.email "practice@learn.invalid"
git config commit.gpgsign false
git config tag.gpgsign false
git config core.autocrlf false
git config core.hooksPath .git/no-hooks
git config merge.conflictStyle merge
git config pull.rebase false
git config advice.detachedHead false

# Every commit gets a fixed date, a minute apart, so commit ids are identical everywhere.
TICK=0
commit() {
  TICK=$((TICK + 1))
  local when
  when="2026-01-05T09:$(printf '%02d' $((TICK % 60))):00+00:00"
  git add --all
  # Keep the check script executable, even on Windows where the file system can't say so.
  [ -f check-menu.sh ] && git update-index --chmod=+x check-menu.sh
  GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit --quiet --message "$1"
}

# write FILE <<'EOF' … EOF — writes stdin to FILE with LF line endings on every platform.
write() { cat >"$1"; }

# ---- main: the café menu ---------------------------------------------------------------
write .gitattributes <<'EOF'
* text=auto eol=lf
EOF
write README.md <<'EOF'
# Learn Café menu

A tiny practice repository for the Learn Git Course. Try anything: you can always recreate it
by running the setup script again with --force.
EOF
commit "Start the café menu project"

write menu.txt <<'EOF'
Coffee: 2.50
Tea: 2.00
EOF
commit "Add coffee and tea to the menu"

write check-menu.sh <<'EOF'
#!/usr/bin/env bash
# Checks every price on the menu is a positive number. Exits 1 if one isn't.
# Used with `git bisect run ./check-menu.sh` to find the commit that broke the menu.
status=0
while IFS=: read -r item price; do
  [ -z "$item" ] && continue
  price="${price# }"
  case "$price" in
    '' | *[!0-9.]* | .*)
      echo "Bad price for $item: '$price'"
      status=1
      ;;
  esac
done <menu.txt
[ "$status" = 0 ] && echo "Menu OK"
exit "$status"
EOF
chmod +x check-menu.sh
commit "Add a script that checks the menu prices"

write menu.txt <<'EOF'
Coffee: 2.50
Tea: 2.00
Hot chocolate: 2.80
EOF
commit "Add hot chocolate"

write opening-hours.txt <<'EOF'
Monday to Friday: 8am to 5pm
Saturday: 9am to 4pm
Sunday: closed
EOF
commit "Add opening hours"

# ---- branches for the Branches and Merging Lessons ---------------------------------------
# feature/cakes: a short branch to switch to. main gains more commits after it branches, so merging it
# into the latest main makes a merge commit; it only fast-forwards from the commit it branched from.
git switch --quiet --create feature/cakes
write cakes.txt <<'EOF'
Carrot cake: 3.20
Lemon drizzle: 3.00
EOF
commit "Add a cakes menu"
git switch --quiet main

# ---- a long run of commits on main, one of which breaks a price (for bisect) --------------
write menu.txt <<'EOF'
Coffee: 2.50
Tea: 2.00
Hot chocolate: 2.80
Toast: 1.50
EOF
commit "Add toast"

write opening-hours.txt <<'EOF'
Monday to Friday: 8am to 5pm
Saturday: 9am to 4pm
Sunday: 10am to 2pm
EOF
commit "Open on Sundays"

write menu.txt <<'EOF'
Coffee: 2.50
Tea: 2.00
Hot chocolate: 2.80
Toast: 1.50
Flat white: 2.90
EOF
commit "Add flat white"

# The bad commit: a typo turns the tea price into letters.
write menu.txt <<'EOF'
Coffee: 2.50
Tea: 2.0O
Hot chocolate: 2.80
Toast: 1.50
Flat white: 2.90
EOF
commit "Tidy the menu layout"

write README.md <<'EOF'
# Learn Café menu

A tiny practice repository for the Learn Git Course. Try anything: you can always recreate it
by running the setup script again with --force.

Run ./check-menu.sh to check the prices.
EOF
commit "Explain how to check the menu"

write menu.txt <<'EOF'
Coffee: 2.50
Tea: 2.0O
Hot chocolate: 2.80
Toast: 1.50
Flat white: 2.90
Scone: 2.20
EOF
commit "Add scones"

write opening-hours.txt <<'EOF'
Monday to Friday: 7:30am to 5pm
Saturday: 9am to 4pm
Sunday: 10am to 2pm
EOF
commit "Open earlier on weekdays"

write menu.txt <<'EOF'
Coffee: 2.50
Tea: 2.0O
Hot chocolate: 2.80
Toast: 1.50
Flat white: 2.90
Scone: 2.20
Porridge: 2.60
EOF
commit "Add porridge"
git tag v1.0 HEAD~7 # the last release before the bad commit: a known-good point for bisect

# feature/specials: branched from main earlier and has its own commits, so merging it makes a
# merge commit (a three-way merge). It changes different files from main, so no conflict.
git switch --quiet --create feature/specials v1.0
write specials.txt <<'EOF'
Monday: soup of the day
Friday: fish finger sandwich
EOF
commit "Add weekly specials"
write specials.txt <<'EOF'
Monday: soup of the day
Wednesday: pie and peas
Friday: fish finger sandwich
EOF
commit "Add a Wednesday special"

# feature/loyalty-card: also branched from v1.0, for rebasing onto main.
git switch --quiet --create feature/loyalty-card v1.0
write loyalty.txt <<'EOF'
Buy 9 coffees, get the 10th free.
EOF
commit "Add a loyalty card"
write loyalty.txt <<'EOF'
Buy 9 coffees, get the 10th free.
Ask at the till for your card.
EOF
commit "Explain how to get a loyalty card"

# ---- two branches that change the same line (for the Resolving Conflicts Lesson) ---------
git switch --quiet --create price-rise main
write menu.txt <<'EOF'
Coffee: 2.70
Tea: 2.0O
Hot chocolate: 2.80
Toast: 1.50
Flat white: 2.90
Scone: 2.20
Porridge: 2.60
EOF
commit "Raise the price of coffee"

git switch --quiet --create summer-offer main
write menu.txt <<'EOF'
Coffee: 2.00
Tea: 2.0O
Hot chocolate: 2.80
Toast: 1.50
Flat white: 2.90
Scone: 2.20
Porridge: 2.60
EOF
commit "Cheaper coffee for the summer"

git switch --quiet main

# ---- a local "remote" (for the Remotes Lesson), so no account is needed ------------------
cd ..
git clone --quiet --bare "$TARGET" "$REMOTE"
cd "$TARGET"
git remote add origin "../$(basename "$REMOTE")"
git fetch --quiet origin
git branch --quiet --set-upstream-to=origin/main main

cat <<EOF
✓ Created the practice repository in $TARGET
  and a pretend remote in $REMOTE (already set up as "origin").

  main                  the café menu, with a bad price hiding somewhere in its history
  feature/cakes         a cakes menu to switch to and merge
  feature/specials      merges with a merge commit (no conflicts)
  feature/loyalty-card  ready to rebase onto main
  price-rise            conflicts with summer-offer when you merge both
  summer-offer          conflicts with price-rise when you merge both
  v1.0                  a tag on a known-good commit, for git bisect

  Next: cd $TARGET && git log --oneline --graph --all
EOF
