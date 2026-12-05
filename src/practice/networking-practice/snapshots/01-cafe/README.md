# The Learn Café's network

A practice repository for the Networking for Developers Course: the café's own small network, running in Docker
on your computer. Try anything: you can always start again by running the setup script with `--force`.

```sh
docker compose up --detach --wait    # start the café
curl http://localhost:8080/menu/     # ask the proxy for the menu
docker compose exec toolbox bash     # a computer inside the café, with the debugging tools
docker compose down                  # stop it
```

| Name      | What it is                                    | Address                      | Port                         |
| --------- | --------------------------------------------- | ---------------------------- | ---------------------------- |
| `proxy`   | nginx, the reverse proxy (`proxy/conf.d/`)    | 172.30.80.10                 | 80, 443 (8080, 8443 for you) |
| `menu-1`  | the menu service (`services/menu.py`)         | 172.30.80.11                 | 8001                         |
| `menu-2`  | a second copy of the menu service             | 172.30.80.12                 | 8001                         |
| `orders`  | the orders service (`services/orders.py`)     | 172.30.80.20, 172.30.81.20   | 8002                         |
| `stock`   | the stock room (`services/stock.py`)          | 172.30.81.30 (kitchen only)  | 8003                         |
| `dns`     | CoreDNS, for `learn-cafe.test` names (`dns/`) | 172.30.80.53                 | 53 (8053 for you)            |
| `toolbox` | ping, dig, nc, ss, traceroute, curl, openssl  | 172.30.80.100, 172.30.81.100 |                              |

The café network (172.30.80.0/24) is the dining room; the kitchen network (172.30.81.0/24) is internal, so
nothing on it can be reached from your computer or reach the internet. The first `docker compose up` makes the
café's certificates in `certs/` (see `certs/make-certs.sh`).

Each Lesson starts from a tag: `git switch --detach lesson-7-start`, then
`docker compose up --detach --wait --force-recreate` so every container picks up the change.
