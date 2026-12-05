#!/usr/bin/env bash
# Puts the café back as a Lesson starts: it stops everything (Valkey and the replica too), throws Redis's data
# away, then starts Redis and the menu service again with the settings in redis/redis.conf. The kitchen's prices go
# back to menu.json.
#
#   ./reset.sh              an empty Redis, and the menu service running the code in menu/
#   ./reset.sh --lesson 7   the same, then loads seeds/lesson-7.redis if that Lesson has one
#
# Your files are never touched: to get a Lesson's code too, see README.md (git switch, or setup.sh --lesson).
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
      sed -n '2,9p' "$0" | sed 's/^# \{0,1\}//'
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
  "" | [1-9] | 10) ;;
  *)
    echo "--lesson needs a Lesson number from 1 to 10 (you gave '$LESSON')." >&2
    exit 2
    ;;
esac

docker compose --progress quiet --profile replica down --volumes --remove-orphans
docker compose --progress quiet -f compose.yaml -f valkey.yaml down --volumes # Valkey's data too
docker compose --progress quiet up --detach --wait
if [ -n "$LESSON" ] && [ -f "seeds/lesson-$LESSON.redis" ]; then
  docker compose exec -T redis redis-cli >/dev/null <"seeds/lesson-$LESSON.redis"
fi
echo "✓ The café is ready${LESSON:+ for Lesson $LESSON}. Try: curl http://localhost:${MENU_PORT:-8090}/menu"
