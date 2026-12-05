#!/usr/bin/env bash
# Creates the Practice Repository used by the Secure Coding Course (PRD §10.25): the Learn Café's ordering API from
# the API Design Course, in Python with FastAPI, with one security weakness planted on purpose for each Lesson, and
# a tag where every Lesson starts (still weak) and ends (fixed). Only ever attack your own local copy.
#
#   bash src/practice/secure-practice/setup.sh                 creates ./learn-secure-practice
#   bash src/practice/secure-practice/setup.sh ~/somewhere     creates it somewhere else
#   bash src/practice/secure-practice/setup.sh --force DIR     replaces DIR if it already exists
#
# Works on macOS, Linux and Windows (in WSL). Needs Git 2.28 or newer; the café code needs Python 3.12 or newer,
# FastAPI, pytest and pip-audit (see requirements.txt in the new repository). It never touches your global Git
# settings: the name, email and options it needs are set inside the practice repository only.
set -euo pipefail

FORCE=0
TARGET=""
for arg in "$@"; do
  case "$arg" in
    -f | --force) FORCE=1 ;;
    -h | --help)
      sed -n '2,12p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    -*)
      echo "Unknown option: $arg (try --help)" >&2
      exit 2
      ;;
    *) TARGET="$arg" ;;
  esac
done
TARGET="${TARGET:-learn-secure-practice}"
SNAPSHOTS="$(cd "$(dirname "$0")" && pwd)/snapshots"

if [ -e "$TARGET" ]; then
  if [ "$FORCE" = 1 ]; then
    rm -rf "$TARGET"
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
git config advice.detachedHead false

# Every commit gets a fixed date, a minute apart, so commit ids are identical everywhere.
TICK=0
# snapshot DIR MESSAGE — lays the files in snapshots/DIR over the working tree, deletes the paths listed
# in DIR/_remove.txt, and commits the result.
snapshot() {
  local dir="$SNAPSHOTS/$1" when
  cp -R "$dir/." .
  if [ -f _remove.txt ]; then
    while IFS= read -r path; do
      [ -n "$path" ] && git rm --quiet -- "$path"
    done <_remove.txt
    rm _remove.txt
  fi
  TICK=$((TICK + 1))
  when="2026-03-16T09:$(printf '%02d' "$TICK"):00+00:00"
  git add --all
  GIT_AUTHOR_DATE="$when" GIT_COMMITTER_DATE="$when" git commit --quiet --message "$2"
}
# tags NAME… — tags the current commit with each name.
tags() { for name in "$@"; do git tag "$name"; done; }

# ---- main: the café's API, one weakness fixed in each Lesson -----------------------------------
snapshot 01-start "Start the café's ordering API, with a security weakness for every Lesson"
tags lesson-1-start

# Lesson 1: a threat model, before attacking anything.
snapshot 02-threat-model "Write down the café's threat model: trust boundaries and STRIDE"
tags lesson-1-done lesson-2-start

# Lesson 2: an order line with a negative quantity made a negative total.
snapshot 03-input "Check every field of a new order against what the café allows"
tags lesson-2-done lesson-3-start

# Lesson 3: the menu search pasted the search words into its SQL.
snapshot 04-injection "Pass the menu search to the database as a parameter, never as SQL"
tags lesson-3-done lesson-4-start

# Lesson 4: unsalted MD5 password hashes, and a login that said which part was wrong.
snapshot 05-passwords "Hash passwords with scrypt and a salt, and fail every login the same way"
tags lesson-4-done lesson-5-start

# Lesson 5: any logged-in customer could read anyone's order.
snapshot 06-access "Only show a customer their own orders"
tags lesson-5-done lesson-6-start

# Lesson 6: the key that signs tokens was in the code.
snapshot 07-secrets "Read the token signing key from the environment, and refuse to start without one"
tags lesson-6-done lesson-7-start

# Lesson 7: the kitchen screen put customers' notes into its page as HTML.
snapshot 08-escaping "Escape customers' notes on the kitchen screen"
tags lesson-7-done lesson-8-start

# Lesson 8: login let a script guess passwords for ever.
snapshot 09-rate-limit "Limit wrong passwords to 5 a minute for each email, with 429 and Retry-After"
tags lesson-8-done lesson-9-start

# Lesson 9: a pinned package with known vulnerabilities, found by pip-audit.
snapshot 10-dependencies "Upgrade AnyIO to 4.16.0, past its known vulnerabilities"
tags lesson-9-done

# Lesson 10: a new endpoint forgot to ask for a login, because logins were opt-in.
snapshot 11-receipt "Add a receipt for every order"
tags lesson-10-start
snapshot 12-secure-defaults "Need a login everywhere unless an endpoint is on the public list, and send safe headers"
tags lesson-10-done

cat <<MSG
✓ Created the practice repository in $TARGET

  main               the café's API with every weakness fixed (the same commit as lesson-10-done)
  lesson-N-start     where Lesson N starts, with its weakness (N = 1 to 10): git switch --create lesson-N lesson-N-start
  lesson-N-done      how Lesson N ends, with its weakness fixed (N = 1 to 10)

  Only ever attack your own local copy.
  Next: cd $TARGET, then set up Python with the steps in README.md
MSG
