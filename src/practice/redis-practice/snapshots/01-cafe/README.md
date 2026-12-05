# The Learn Café's menu service

A practice repository for the Redis & Caching Course: the café's menu service, which is slow on purpose, running
next to Redis in Docker on your computer. Try anything: `./reset.sh` puts it all back in a few seconds.

```sh
docker compose up --detach --wait          # start Redis and the menu service (the first start builds the service)
curl http://localhost:8090/menu            # the whole menu: about a second, every time
docker compose exec redis redis-cli        # talk to Redis with redis-cli (type quit to leave)
docker compose logs menu                   # what the menu service has done, and how long each request took
./reset.sh --lesson 4                      # empty Redis and restart everything, as Lesson 4 starts
docker compose down                        # stop it (add --volumes to throw Redis's data away too)
```

| File or folder     | What it is                                                                                 |
| ------------------ | ------------------------------------------------------------------------------------------ |
| `menu/app.py`      | the menu service: a small web API. The functions at the top are where caching goes         |
| `menu/kitchen.py`  | the kitchen's database: it waits a second before every answer, like a slow database        |
| `menu/menu.json`   | the café's eight menu items and their prices                                               |
| `redis/redis.conf` | Redis's settings: memory, eviction and persistence                                         |
| `compose.yaml`     | `redis`, `menu`, and a `replica` of Redis that only starts when you ask for it             |
| `valkey.yaml`      | swaps Redis for Valkey: `docker compose -f compose.yaml -f valkey.yaml up --detach --wait` |
| `reset.sh`         | empties Redis and restarts everything with the settings in `redis/redis.conf`              |

| Request                                                    | What it does                                                        |
| ---------------------------------------------------------- | ------------------------------------------------------------------- |
| `curl localhost:8090/menu`                                 | the whole menu                                                      |
| `curl localhost:8090/menu/2`                               | one item, the flat white                                            |
| `curl -X PUT -d '{"price": "3.40"}' localhost:8090/menu/2` | change the flat white's price                                       |
| `curl -X POST localhost:8090/orders/42/ready`              | tell everyone that order 42 is ready (pub/sub, and a stream)        |
| `curl localhost:8090/stats`                                | how many times the kitchen has been asked since the service started |

Add `-i` to see the headers: `X-Served-From` says whether an answer came from the `kitchen` or the `cache`. Add
`-w '%{time_total}s\n'` to see how long it took. After you change `menu/app.py`, run `docker compose restart menu`.

Branches and tags: `main` is the slow café, `answers` is the café after every Lesson, and `lesson-N-start` is where
Lesson N starts: `git switch --create lesson-6 lesson-6-start`.
