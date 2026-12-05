# Redis & Caching practice repository

The Redis & Caching Course's Lessons use a small **Practice Repository**: the Learn Café's menu service, a small
Python web API that is **slow on purpose**, running next to **Redis** in Docker Compose on your computer
(PRD §10.35). Every answer from the café's kitchen database takes a second, so you can measure the slowness, add a
cache, and watch expiry, eviction, invalidation, pub/sub, streams, rate limiting and persistence happen for real.
A reset script puts everything back in a few seconds, so you can try anything.

## Set it up

You need Git 2.28 or newer, `curl`, and Docker with Compose (Docker Desktop on macOS and Windows, or Docker Engine
on Linux). It works on macOS, Linux and Windows (in WSL), and never changes your global Git settings. You don't need
to install Redis, `redis-cli` or Python: they run inside the containers.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/redis-practice/setup.sh         # creates ./learn-redis-practice
cd learn-redis-practice
docker compose up --detach --wait          # start Redis and the menu service (the first start builds the service)
curl http://localhost:8090/menu            # the café's menu: about a second, every time
docker compose exec redis redis-cli        # talk to Redis with redis-cli; type quit to leave
docker compose down                        # stop it when you've finished (Redis's data is kept)
```

**Start any Lesson in one command**, from the folder above `learn-redis-practice`. It stops the café, makes a fresh
copy at that Lesson's starting point, and starts Redis and the menu service with an empty Redis:

```sh
bash learn/src/practice/redis-practice/setup.sh --force --lesson 6
```

Already inside the repository? `git switch --create lesson-6 lesson-6-start` gets a Lesson's files, and
`./reset.sh --lesson 6` empties Redis and restarts everything without touching your files.

| Lesson                      | Starting point    | What the Lesson does with it                                                              |
| --------------------------- | ----------------- | ----------------------------------------------------------------------------------------- |
| 1. Why Cache?               | `lesson-1-start`  | times `curl` against the slow menu, reads the logs and `/stats`; `redis-cli PING`, `INFO` |
| 2. Redis Basics             | `lesson-2-start`  | `docker compose`, `redis-cli`, `SET`, `GET`, `DEL`, `EXISTS`, `KEYS`, key names           |
| 3. Data Types               | `lesson-3-start`  | strings, hashes, lists, sets and sorted sets, typed into `redis-cli`                      |
| 4. Expiry & Eviction        | `lesson-4-start`  | `EXPIRE`, `TTL`, `PERSIST`; `CONFIG SET maxmemory`, the policies, `redis-benchmark`       |
| 5. Caching Patterns         | `lesson-5-start`  | adds cache-aside to `menu/app.py` (`lesson-5-done`) and measures the speed-up             |
| 6. Cache Invalidation       | `lesson-6-start`  | a stale price after `PUT`; deleting keys on change and a lock against stampedes           |
| 7. Pub/Sub & Streams        | `lesson-7-start`  | `SUBSCRIBE orders:ready`, `POST /orders/42/ready`, `XRANGE`, consumer groups              |
| 8. Rate Limiting & Counters | `lesson-8-start`  | `INCR`; fixed and sliding windows in `menu/ratelimit.py` (`lesson-8-done`); 429s          |
| 9. Persistence & Durability | `lesson-9-start`  | RDB and AOF in `redis/redis.conf`, `docker compose kill redis` as a crash                 |
| 10. Redis in Production     | `lesson-10-start` | the `replica` profile (`INFO replication`, `READONLY`); `valkey.yaml` swaps in Valkey     |

The history has two branches. `main` is the slow café, as Lessons 1 to 5 start, and is where you work. `answers`
has one commit for each Lesson that changes the café's files, each tagged with how that Lesson ends and where the
next one starts:

| Commit on `answers`                                     | Tags                                                |
| ------------------------------------------------------- | --------------------------------------------------- |
| the slow café (`main`)                                  | `lesson-1-start` to `lesson-5-start`                |
| cache-aside for 60 seconds                              | `lesson-5-done`, `lesson-6-start`                   |
| delete cached copies on a price change; a stampede lock | `lesson-6-done`, `lesson-7-start`, `lesson-8-start` |
| a fixed-window rate limiter (a sliding one beside it)   | `lesson-8-done`, `lesson-9-start`                   |
| `appendonly yes` in `redis/redis.conf`                  | `lesson-9-done`, `lesson-10-start`                  |

Every commit has a fixed author and date, so commit ids are the same on every computer.

## What's inside

| Service   | What it is                                                                                    | On your computer              |
| --------- | --------------------------------------------------------------------------------------------- | ----------------------------- |
| `redis`   | Redis 8.12.0, with the settings in `redis/redis.conf` and its data in the `redis-data` volume | through `docker compose exec` |
| `menu`    | the menu service, `menu/app.py`: Python 3.15 and redis-py 8.2.0                               | http://localhost:8090         |
| `replica` | a read-only copy of `redis`, kept up to date by replication; only with `--profile replica`    | through `docker compose exec` |

| Request                                                    | What it does                                                                               |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `curl localhost:8090/menu`                                 | the whole menu: 8 items                                                                    |
| `curl localhost:8090/menu/2`                               | one item: `{"id": 2, "name": "Flat white", "category": "coffee", "price": "3.20"}`         |
| `curl -X PUT -d '{"price": "3.40"}' localhost:8090/menu/2` | changes the flat white's price in the kitchen                                              |
| `curl -X POST localhost:8090/orders/42/ready`              | publishes `Order 42 is ready` on `orders:ready`, and adds it to the `orders:events` stream |
| `curl localhost:8090/stats`                                | `{"kitchen_queries": N}`: how often the kitchen was asked since the service started        |
| `curl localhost:8090/health`                               | `ok`                                                                                       |

Every answer from the kitchen (`menu/kitchen.py`) takes `KITCHEN_DELAY` seconds, 1 by default, set in
`compose.yaml`. The kitchen keeps the menu in memory, starting from `menu/menu.json`, so a changed price lasts until
the menu service restarts. The `X-Served-From` header says where an answer came from: `kitchen`, or `cache` once
there's caching; `curl -i` shows it, and `curl -s -o /dev/null -w '%{time_total}s\n'` shows how long a request took.
`docker compose logs menu` prints a line for each request and each question to the kitchen, such as
`GET /menu -> 200 in 1001 ms`. From `lesson-8-done`, each client, named by its `X-Api-Key` header (`anonymous`
without one), may make 5 requests every 10 seconds; the sixth gets `429 Too Many Requests`, and each answer has an
`X-RateLimit-Remaining` header.

## How to use it in a Lesson

- **redis-cli** isn't installed on your computer: it runs in the `redis` container. `docker compose exec redis
redis-cli` opens its prompt, `127.0.0.1:6379>`, and `docker compose exec redis redis-cli GET menu:all` runs one
  command. Add `-T` (`docker compose exec -T redis redis-cli < file.redis`) to send it a file of commands. If you'd
  like to type just `redis-cli`, run `alias redis-cli='docker compose exec redis redis-cli'` in the folder. For
  pub/sub, open a second terminal in the same folder: `SUBSCRIBE` keeps listening until you press Ctrl+C.
- **Changing the menu service**: edit `menu/app.py`, then `docker compose restart menu`. The folder is mounted into
  the container, so there's nothing to rebuild. Restarting also resets the kitchen's prices and `/stats`.
- **Changing Redis's settings**: most can change while Redis runs, with `CONFIG SET` (until it restarts), or edit
  `redis/redis.conf` and run `docker compose restart redis`. It starts with `maxmemory 64mb`,
  `maxmemory-policy noeviction`, RDB snapshots on Redis's default `save 3600 1 300 100 60 10000`, and
  `appendonly no` (`yes` from `lesson-9-done`). To fill memory quickly, `docker compose exec redis redis-benchmark
-q -t set -n 20000 -r 100000 -d 1000` makes about 20 MB of keys called `key:…`; with `CONFIG SET maxmemory 10mb`,
  `noeviction` refuses them (`OOM command not allowed`) and `allkeys-lru` evicts older keys to make room.
- **A crash**: `docker compose kill redis` stops Redis without letting it save, then `docker compose up --detach
--wait redis` starts it again. `docker compose restart redis` is a clean stop, which saves a snapshot first.
  Redis's files are in `/data` in the container (`dump.rdb`, and `appendonlydir/` with AOF on).
- **The replica** (Redis in Production): `docker compose --profile replica up --detach --wait`, then
  `docker compose exec replica redis-cli GET menu:all`. Writing to it fails with `READONLY`.
- **Valkey**: `docker compose -f compose.yaml -f valkey.yaml up --detach --wait` swaps the `redis` service's
  image for Valkey 9.2.1, with the same `redis/redis.conf` and its own `valkey-data` volume. Every command stays the
  same: the Valkey image's `redis-cli` is `valkey-cli`, and the menu service doesn't notice. `INFO server` shows
  `valkey_version:9.2.1`. `docker compose up --detach --wait` swaps back to Redis, with its data still there.
- **Ports**: only the menu service is published, on `127.0.0.1:8090`, so only your own computer can reach it. If
  8090 is taken, start it with `MENU_PORT=8091 docker compose up --detach --wait`. Redis has no published port.
- **Key names** used by the café: `menu:all` and `menu:item:<id>` (the cached menu, from Lesson 5),
  `lock:menu:all` (Lesson 6), the channel `orders:ready` and the stream `orders:events` (Lesson 7), and
  `ratelimit:fixed:<client>:<window>` and `ratelimit:sliding:<client>` (Lesson 8).
- A Lesson that needs keys in Redis from the start can add `seeds/lesson-N.redis`, a file of `redis-cli`
  commands: `reset.sh --lesson N` runs it after emptying Redis.

## Versions (Last verified 2026-12-05)

Every image and library is pinned to an exact version
([ADR 0013](../../../docs/architectural-decision-record/0013-always-on-latest-stable-versions.md); redis-py is allowed by
[ADR 0020](../../../docs/architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md), as it is
what the Course teaches):

| Image or library             | Gives                                                                   |
| ---------------------------- | ----------------------------------------------------------------------- |
| `redis:8.12.0-trixie`        | Redis 8.12.0, with `redis-cli`, `redis-benchmark` and `redis-check-aof` |
| `valkey/valkey:9.2.1-trixie` | Valkey 9.2.1, with `valkey-cli` (also called `redis-cli`)               |
| `python:3.15.2-slim-trixie`  | Python 3.15.2 for the menu service                                      |
| `redis==8.2.0`               | redis-py, the Redis client for Python                                   |

Checked with Docker 29.10.1 and Docker Compose 5.8.1.

## How it's built

[`setup.sh`](setup.sh) copies [`snapshots/01-cafe/`](snapshots/01-cafe/) into a new Git repository and commits it
as `main`, then lays each later snapshot over it on the `answers` branch, one commit each, and tags them.
[`test.sh`](test.sh) builds the repository from scratch, starts the café under its own Compose project name with the
menu service on a random port, and checks every Lesson's exercise at its tag (the slow kitchen, the basic commands
and data types, expiry and both eviction policies, cache-aside, a stale price and a stampede before and after
Lesson 6, pub/sub and streams, both rate limiters, what a crash loses with and without AOF, the replica and Valkey),
then removes it all. CI runs it on Linux, which is also what Windows Learners use in WSL. Run it yourself with
`bash src/practice/redis-practice/test.sh`. The Terminal Labs in the Course show output from this repository, so if you change a
snapshot, run the Labs' commands again and update their output.
