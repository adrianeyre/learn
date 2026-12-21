#!/usr/bin/env bash
# Tests src/practice/redis-practice/setup.sh: builds the café from scratch, starts Redis and the menu service in Docker Compose
# and checks every exercise the Redis & Caching Lessons rely on, at every Lesson's tag, then removes it all again.
# Usage: bash src/practice/redis-practice/test.sh   (needs Git, curl and Docker with Compose; CI runs it on Linux, which is also
# what Windows Learners use in WSL). It uses its own Compose project name, and publishes the menu service on a
# random port of 127.0.0.1, so it can run next to your own café.
set -euo pipefail

SCRIPT="$(cd "$(dirname "$0")" && pwd)/setup.sh"
WORK="$(mktemp -d)"
export COMPOSE_PROJECT_NAME="learn-redis-test-$$"
export MENU_PORT=0 # Docker picks a free port
cleanup() {
  if [ -d "$WORK/learn-redis-practice" ]; then
    # --rmi local also removes the menu service's image, which is named after the test's project.
    (cd "$WORK/learn-redis-practice" && docker compose --profile replica down --volumes --remove-orphans --rmi local &&
      docker compose -f compose.yaml -f valkey.yaml down --volumes) >/dev/null 2>&1 || true
  fi
  docker compose --project-name "$COMPOSE_PROJECT_NAME" down --volumes --remove-orphans >/dev/null 2>&1 || true
  rm -rf "$WORK"
}
trap cleanup EXIT
cd "$WORK"
pass() { echo "✓ $1"; }
fail() {
  echo "✗ $1"
  exit 1
}
compose() { docker compose --progress quiet "$@"; }
# has PATTERN — like grep -q, but reads all its input, so the command before it never fails with a broken pipe.
has() { grep "$@" >/dev/null; }
# cli ARGS… — runs redis-cli in the redis container, as the Lessons do.
cli() { compose exec -T redis redis-cli "$@"; }
# same EXPECTED MESSAGE COMMAND… — fails with MESSAGE unless COMMAND prints exactly EXPECTED.
same() {
  local expected="$1" message="$2" got
  shift 2
  got="$("$@" 2>&1)" || true
  [ "$got" = "$expected" ] || fail "$message (expected '$expected', got '$got')"
}
url() { echo "http://$(compose port menu 8000)$1"; }
# get PATH [curl options] — the body of a request to the menu service.
get() {
  local path="$1"
  shift
  curl -s "$@" "$(url "$path")"
}
# header PATH NAME — one response header of GET PATH.
header() { curl -s -o /dev/null -D - "$(url "$1")" | tr -d '\r' | sed -n "s/^$2: //p"; }
# took PATH — how many milliseconds GET PATH took.
took() { curl -s -o /dev/null -w '%{time_total}' "$(url "$1")" | awk '{ printf "%d", $1 * 1000 }'; }
kitchen_queries() { get /stats | sed 's/[^0-9]//g'; }
# restart_menu — restarts the menu service (emptying /stats) and waits until it answers again.
restart_menu() { compose restart menu >/dev/null && compose up --detach --wait menu >/dev/null; }
# at TAG — checks out TAG and puts the café back as that Lesson starts.
at() {
  git switch --quiet --detach "$1"
  ./reset.sh >/dev/null
}

docker compose version >/dev/null 2>&1 || fail "Docker with Compose is needed"

# ---- the repository ------------------------------------------------------------------------------
bash "$SCRIPT" --help | has -- "--lesson 5" || fail "--help should explain --lesson"
if bash "$SCRIPT" --lesson 11 x >/dev/null 2>&1; then fail "--lesson 11 should be refused"; fi
bash "$SCRIPT" >/dev/null
cd learn-redis-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5; do
  [ "$(git rev-parse "lesson-$n-start")" = "$(git rev-parse main)" ] || fail "lesson-$n-start should be main"
done
for n in 6 7 8 9 10; do
  git merge-base --is-ancestor "lesson-$n-start" answers || fail "lesson-$n-start should be on answers"
done
[ "$(git rev-parse lesson-9-done)" = "$(git rev-parse answers)" ] || fail "answers should end at lesson-9-done"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' main)" = "Learn Practice <practice@learn.invalid> 2026-12-03T09:01" ] \
  || fail "the first commit has the wrong author or date"
[ -x reset.sh ] || fail "reset.sh should be executable"
while read -r image; do
  echo "$image" | grep -Eq ':[0-9]+\.[0-9]+\.[0-9]+(-[a-z-]+)?$' || fail "image $image is not pinned to an exact version"
done < <(sed -n 's/^ *image: //p; s/^FROM //p' compose.yaml valkey.yaml menu/Dockerfile)
grep -Eq '^redis==[0-9]+\.[0-9]+\.[0-9]+$' menu/requirements.txt || fail "redis-py should be pinned"
[ "$(grep -c 'ports:' compose.yaml)" = 1 ] || fail "only the menu service should publish a port"
grep -q '127.0.0.1:${MENU_PORT:-8090}:8000' compose.yaml || fail "the menu service should be on 127.0.0.1:8090"
if ./reset.sh --lesson 11 >/dev/null 2>&1; then fail "reset.sh --lesson 11 should be refused"; fi
pass "main and answers with fixed authors and dates, a tag for every Lesson, pinned images and redis-py"

# ---- one command reaches a Lesson's starting point, with the café running ---------------------------
cd "$WORK"
bash "$SCRIPT" --force --lesson 1 >/dev/null 2>&1 || fail "--force --lesson 1 should start the café"
cd learn-redis-practice
[ "$(git rev-parse HEAD)" = "$(git rev-parse lesson-1-start)" ] || fail "--lesson 1 should check out lesson-1-start"
[ -n "$(compose ps --status running --quiet redis)" ] || fail "redis is not running"
[ -n "$(compose ps --status running --quiet menu)" ] || fail "menu is not running"
pass "setup.sh --lesson 1 builds the repository and starts Redis and the menu service"

# ---- Lesson 1: Why Cache? — the menu is slow every time, and Redis is there --------------------------
[ "$(get /menu | grep -c '"id"')" = 8 ] || fail "the menu should have 8 items"
get /menu | has '{"id": 2, "name": "Flat white", "category": "coffee", "price": "3.20"}' || fail "the flat white"
[ "$(took /menu)" -ge 1000 ] || fail "the menu should take at least a second"
[ "$(took /menu)" -ge 1000 ] || fail "the menu should still take a second the second time"
same kitchen "the menu comes from the kitchen" header /menu X-Served-From
same 5 "every request asks the kitchen" kitchen_queries
same PONG "redis-cli PING" cli PING
cli INFO server | has '^redis_version:8.12.0' || fail "Redis should be 8.12.0"
same 0 "Redis starts empty" cli DBSIZE
pass "Lesson 1: every request takes a second and asks the kitchen; redis-cli PING answers PONG"

# ---- Lesson 2: Redis Basics — SET, GET, DEL, EXISTS, key names -----------------------------------------
same OK "SET" cli SET menu:item:2:name "Flat white"
same "Flat white" "GET" cli GET menu:item:2:name
same 1 "EXISTS" cli EXISTS menu:item:2:name
same OK "SET overwrites" cli SET menu:item:2:name "Flat white (large)"
same 1 "DEL" cli DEL menu:item:2:name
same 0 "EXISTS after DEL" cli EXISTS menu:item:2:name
same "" "GET of a missing key" cli GET menu:item:2:name
same OK "SET NX" cli SET menu:item:1:name Espresso
same "" "SET NX on an existing key does nothing" cli SET menu:item:1:name Other NX
same "menu:item:1:name" "KEYS menu:*" cli KEYS 'menu:*'
pass "Lesson 2: SET, GET, DEL, EXISTS and NX"

# ---- Lesson 3: Data Types — strings, hashes, lists, sets and sorted sets ---------------------------------
./reset.sh --lesson 3 >/dev/null
same 3 "HSET" cli HSET menu:item:2 name "Flat white" price 3.20 category coffee
same 3.20 "HGET" cli HGET menu:item:2 price
same hash "TYPE hash" cli TYPE menu:item:2
same 3 "RPUSH" cli RPUSH orders:queue "order:41" "order:42" "order:43"
same "order:41" "LPOP takes the oldest order" cli LPOP orders:queue
same 2 "LLEN" cli LLEN orders:queue
same 3 "SADD" cli SADD menu:vegan "Espresso" "Oat latte" "Espresso" "Croissant"
same 1 "SISMEMBER" cli SISMEMBER menu:vegan "Oat latte"
same 3 "ZADD" cli ZADD loyalty:points 120 sam 340 alex 90 priya
same 125 "ZINCRBY" cli ZINCRBY loyalty:points 35 priya
same "$(printf 'alex\n340\npriya\n125')" "ZREVRANGE WITHSCORES" cli ZREVRANGE loyalty:points 0 1 WITHSCORES
same 1 "INCR on a string" cli INCR orders:next-id
pass "Lesson 3: strings, hashes, lists, sets and sorted sets"

# ---- Lesson 4: Expiry & Eviction — EXPIRE, TTL, maxmemory and the policies ------------------------------
./reset.sh --lesson 4 >/dev/null
cli SET menu:special "Pumpkin spice latte" >/dev/null
same "-1" "TTL with no expiry" cli TTL menu:special
same 1 "EXPIRE" cli EXPIRE menu:special 2
ttl="$(cli TTL menu:special)"
[ "$ttl" -ge 1 ] && [ "$ttl" -le 2 ] || fail "TTL should count down from 2 (got $ttl)"
sleep 2.2
same "-2" "TTL of an expired key" cli TTL menu:special
cli SET menu:special Mocha EX 60 >/dev/null
same 1 "PERSIST" cli PERSIST menu:special
same "$(printf 'maxmemory\n67108864')" "maxmemory is 64mb" cli CONFIG GET maxmemory
same "$(printf 'maxmemory-policy\nnoeviction')" "the policy starts as noeviction" cli CONFIG GET maxmemory-policy
# fill — 20,000 SETs of 1 KB each (about 20 MB) with redis-benchmark, which comes with Redis.
fill() { compose exec -T redis redis-benchmark -q -t set -n 20000 -r 100000 -d 1000 2>&1 | tr '\r' '\n' || true; }
evicted() { cli INFO stats | tr -d '\r' | sed -n 's/^evicted_keys://p'; }
same OK "CONFIG SET maxmemory" cli CONFIG SET maxmemory 10mb
fill | has "OOM command not allowed" || fail "noeviction should refuse writes when full"
same 0 "noeviction evicts nothing" evicted
same OK "CONFIG SET maxmemory-policy" cli CONFIG SET maxmemory-policy allkeys-lru
fill | has "requests per second" || fail "allkeys-lru should make room for every write"
[ "$(evicted)" -gt 0 ] || fail "allkeys-lru should evict keys"
# Redis's LRU is approximate: each eviction picks the oldest of a few sampled keys, so one fill can miss
# menu:special by chance. Fill again (a few times at most) until it's sampled.
for _ in 1 2 3 4; do [ "$(cli EXISTS menu:special)" = 0 ] && break; fill >/dev/null; done
same 0 "allkeys-lru evicts menu:special, which hasn't been used for a while" cli EXISTS menu:special
same OK "allkeys-lfu" cli CONFIG SET maxmemory-policy allkeys-lfu
fill | has "requests per second" || fail "allkeys-lfu should make room for every write"
./reset.sh >/dev/null
same "$(printf 'maxmemory-policy\nnoeviction')" "reset.sh puts the policy back" cli CONFIG GET maxmemory-policy
pass "Lesson 4: EXPIRE and TTL count down; noeviction refuses writes, allkeys-lru and allkeys-lfu evict"

# ---- Lesson 5: Caching Patterns — cache-aside makes the menu fast ---------------------------------------
at lesson-5-start
same 0 "Redis is empty at lesson-5-start" cli DBSIZE
[ "$(took /menu)" -ge 1000 ] || fail "lesson-5-start: the menu should be slow"
same 0 "lesson-5-start doesn't cache" cli EXISTS menu:all
at lesson-5-done
same kitchen "a miss comes from the kitchen" header /menu X-Served-From
same cache "a hit comes from the cache" header /menu X-Served-From
[ "$(took /menu)" -lt 200 ] || fail "a cache hit should take well under a second"
same 1 "the menu is asked for once" kitchen_queries
ttl="$(cli TTL menu:all)"
[ "$ttl" -ge 55 ] && [ "$ttl" -le 60 ] || fail "menu:all should expire within 60 seconds (TTL $ttl)"
cli GET menu:all | has '"name": "Flat white"' || fail "menu:all should hold the menu as JSON"
get /menu/2 >/dev/null
same cache "items are cached too" header /menu/2 X-Served-From
same 1 "menu:item:2 is a key" cli EXISTS menu:item:2
get /menu/99 >/dev/null
same 0 "a missing item isn't cached" cli EXISTS menu:item:99
pass "Lesson 5: cache-aside serves the menu from Redis for 60 seconds, in milliseconds"

# ---- Lesson 6: Cache Invalidation — stale prices, then explicit invalidation and a lock -----------------
stampede() { # 10 requests at once for a cold menu; prints how many times the kitchen was asked
  local i
  for i in 1 2 3 4 5 6 7 8 9 10; do curl -s -o /dev/null "$(url /menu)" & done
  wait
  kitchen_queries
}
at lesson-6-start
get /menu/2 >/dev/null
get /menu/2 -X PUT -d '{"price": "3.40"}' | has '"price": "3.40"' || fail "PUT should change the price"
get /menu/2 | has '"price": "3.20"' || fail "lesson-6-start: the cache should still have the old price"
restart_menu
cli FLUSHALL >/dev/null
same 10 "lesson-6-start: a cold cache sends all 10 requests to the kitchen" stampede
at lesson-6-done
get /menu/2 >/dev/null
get /menu >/dev/null
get /menu/2 -X PUT -d '{"price": "3.40"}' >/dev/null
same 0 "PUT deletes the cached item and menu" cli EXISTS menu:item:2 menu:all
get /menu/2 | has '"price": "3.40"' || fail "lesson-6-done: the new price should show at once"
restart_menu
cli FLUSHALL >/dev/null
same 1 "lesson-6-done: the lock sends only 1 of 10 requests to the kitchen" stampede
same 0 "the lock is gone afterwards" cli EXISTS lock:menu:all
pass "Lesson 6: stale price at the start; invalidation and a lock stop stale data and stampedes"

# ---- Lesson 7: Pub/Sub & Streams — "order ready" messages ---------------------------------------------
at lesson-7-start
compose exec -T redis timeout 3 redis-cli SUBSCRIBE orders:ready >"$WORK/heard.txt" 2>&1 &
listener=$!
for _ in 1 2 3 4 5 6 7 8 9 10; do
  [ "$(cli PUBSUB NUMSUB orders:ready | tail -1)" = 1 ] && break
  sleep 0.3
done
get /orders/42/ready -X POST | has '"listeners": 1' || fail "one listener should hear order 42"
same 1 "PUBLISH from redis-cli" cli PUBLISH orders:ready "Order 43 is ready"
wait "$listener" || true
grep -q "Order 42 is ready" "$WORK/heard.txt" || fail "SUBSCRIBE should hear the menu service's message"
grep -q "Order 43 is ready" "$WORK/heard.txt" || fail "SUBSCRIBE should hear redis-cli's message"
get /orders/44/ready -X POST | has '"listeners": 0' || fail "nobody hears a message sent with no listeners"
same 2 "the stream keeps every order, heard or not" cli XLEN orders:events
cli XRANGE orders:events - + | has '^44$' || fail "XRANGE should show order 44"
same OK "XGROUP CREATE" cli XGROUP CREATE orders:events baristas 0
cli XREADGROUP GROUP baristas sam COUNT 1 STREAMS orders:events '>' | has '^42$' || fail "XREADGROUP"
pending() { cli XPENDING orders:events baristas | head -1; }
same 1 "XPENDING counts the unacknowledged entry" pending
pass "Lesson 7: SUBSCRIBE hears order ready messages; the stream keeps them for XRANGE and consumer groups"

# ---- Lesson 8: Rate Limiting & Counters — INCR, fixed and sliding windows ------------------------------
at lesson-8-start
same "" "lesson-8-start has no limit" header /menu/1 X-RateLimit-Remaining
same 1 "INCR" cli INCR visits:menu
same 2 "INCR again" cli INCR visits:menu
same 12 "INCRBY" cli INCRBY visits:menu 10
at lesson-8-done
while [ $(($(date +%s) % 10)) -gt 3 ]; do sleep 0.5; done # start early in a 10-second window
codes=""
for _ in 1 2 3 4 5 6 7; do codes="$codes $(curl -s -o /dev/null -w '%{http_code}' -H 'X-Api-Key: till-1' "$(url /menu/1)")"; done
[ "$codes" = " 200 200 200 200 200 429 429" ] || fail "the fixed window should allow 5 requests in 10 seconds (got$codes)"
[ "$(curl -s -o /dev/null -w '%{http_code}' -H 'X-Api-Key: till-2' "$(url /menu/1)")" = 200 ] || fail "each client has its own limit"
[ "$(cli KEYS 'ratelimit:fixed:till-1:*' | wc -l | tr -d ' ')" = 1 ] || fail "one counter for till-1"
key="$(cli KEYS 'ratelimit:fixed:till-1:*')"
same 7 "the counter counts every request" cli GET "$key"
ttl="$(cli TTL "$key")"
[ "$ttl" -ge 1 ] && [ "$ttl" -le 10 ] || fail "the counter should expire within 10 seconds (TTL $ttl)"
sliding="import redis, ratelimit; r = redis.Redis(host='redis'); print(*[ratelimit.sliding_window(r, 'app')[0] for _ in range(7)])"
same "True True True True True False False" "the sliding window allows 5" compose exec -T menu python -c "$sliding"
same zset "the sliding window is a sorted set" cli TYPE ratelimit:sliding:app
same 7 "the sliding window remembers every request" cli ZCARD ratelimit:sliding:app
pass "Lesson 8: INCR counts; the fixed window allows 5 requests in 10 seconds for each client, as does the sliding one"

# ---- Lesson 9: Persistence & Durability — RDB, AOF and what a crash loses -------------------------------
at lesson-9-start
same "$(printf 'appendonly\nno')" "AOF is off at lesson-9-start" cli CONFIG GET appendonly
cli SET orders:next-id 100 >/dev/null
compose restart redis >/dev/null
same 100 "a clean restart saves an RDB snapshot first" cli GET orders:next-id
cli SET orders:next-id 101 >/dev/null
compose kill redis >/dev/null
compose up --detach --wait redis >/dev/null
same 100 "a crash loses changes since the last snapshot" cli GET orders:next-id
compose exec -T redis ls /data | has '^dump.rdb$' || fail "the snapshot is /data/dump.rdb"
at lesson-9-done
same "$(printf 'appendonly\nyes')" "AOF is on at lesson-9-done" cli CONFIG GET appendonly
cli SET orders:next-id 102 >/dev/null
sleep 1.5
compose kill redis >/dev/null
compose up --detach --wait redis >/dev/null
same 102 "with AOF, a crash keeps the change" cli GET orders:next-id
compose exec -T redis ls /data/appendonlydir | has 'incr.aof$' || fail "the AOF is in /data/appendonlydir"
pass "Lesson 9: a crash loses what RDB hadn't saved; AOF keeps it"

# ---- Lesson 10: Redis in Production — a replica, and Valkey instead of Redis -----------------------------
at lesson-10-start
compose --profile replica up --detach --wait >/dev/null
cli SET menu:special Mocha >/dev/null
for _ in 1 2 3 4 5 6 7 8 9 10; do
  [ "$(compose exec -T replica redis-cli GET menu:special)" = Mocha ] && break
  sleep 0.5
done
same Mocha "the replica has the copy" compose exec -T replica redis-cli GET menu:special
compose exec -T replica redis-cli SET menu:special Latte 2>&1 | has READONLY || fail "the replica is read-only"
cli INFO replication | has '^connected_slaves:1' || fail "Redis should have one replica"
compose exec -T replica redis-cli INFO replication | has '^master_link_status:up' || fail "the replica's link"
compose -f compose.yaml -f valkey.yaml up --detach --wait >/dev/null
cli INFO server | has '^valkey_version:9.2.1' || fail "valkey.yaml should run Valkey 9.2.1"
same PONG "redis-cli works on Valkey" cli PING
same 0 "Valkey starts with its own, empty data" cli EXISTS menu:special
same kitchen "the menu service works with Valkey" header /menu X-Served-From
same cache "and caches in it" header /menu X-Served-From
compose up --detach --wait >/dev/null
cli INFO server | has '^redis_version:8.12.0' || fail "compose up should swap back to Redis"
same Mocha "Redis's data is still there" cli GET menu:special
pass "Lesson 10: the replica copies Redis and refuses writes; valkey.yaml swaps in Valkey with the same commands"

# ---- setup.sh --lesson works for the last Lesson too -------------------------------------------------
cd "$WORK"
bash "$SCRIPT" --force --lesson 10 >/dev/null 2>&1 || fail "--force --lesson 10 should start the café"
cd learn-redis-practice
[ "$(git rev-parse HEAD)" = "$(git rev-parse lesson-10-start)" ] || fail "--lesson 10 should check out lesson-10-start"
same 0 "--force throws the old data away" cli DBSIZE
pass "setup.sh --force --lesson 10 starts afresh at lesson-10-start"
