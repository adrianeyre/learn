#!/usr/bin/env bash
# Puts the café's database back as a Lesson starts: it starts the server if it isn't running, stops the spare
# `fresh` server, drops every database and role you made, then builds the cafe database again from db/.
#
#   ./reset.sh              the café as every Lesson starts
#   ./reset.sh --lesson 8   the same, checked against Lesson 8 (see README.md for what each Lesson starts with)
#
# Your other files are never touched.
set -euo pipefail
cd "$(dirname "$0")"

LESSON=""
while [ $# -gt 0 ]; do
  case "$1" in
    -l | --lesson)
      LESSON="${2:-}"
      shift
      ;;
    --lesson=*) LESSON="${1#--lesson=}" ;;
    -h | --help)
      sed -n '2,8p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    *)
      echo "Unknown option: $1 (try --help)" >&2
      exit 2
      ;;
  esac
  shift
done
case "$LESSON" in
  "" | [1-9] | 10 | 11) ;;
  *)
    echo "--lesson needs a Lesson number from 1 to 11 (you gave '$LESSON')." >&2
    exit 2
    ;;
esac

docker compose --progress quiet up --detach --wait db
docker compose --progress quiet rm --force --stop --volumes fresh >/dev/null 2>&1 || true
docker compose exec -T db psql --quiet --no-psqlrc --dbname postgres --file /learn-cafe/build.sql
if [ -n "$LESSON" ] && [ -f "db/lessons/lesson-$LESSON.sql" ]; then
  docker compose exec -T db psql --quiet --no-psqlrc --set ON_ERROR_STOP=1 --file "/learn-cafe/lessons/lesson-$LESSON.sql"
fi
echo "✓ The café's database is ready${LESSON:+ for Lesson $LESSON}. Connect with: docker compose exec db psql"
