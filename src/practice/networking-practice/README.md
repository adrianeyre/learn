# Networking for Developers practice repository

The Networking for Developers Course's Lessons use a small **Practice Repository**: the Learn Café's own network,
running in Docker Compose on your computer (PRD §10.23). An nginx reverse proxy sits in front of two small Python
services, `menu` (twice) and `orders`; a stock room hides on an internal network; CoreDNS serves the café's own
`learn-cafe.test` names; the proxy has a self-signed certificate; and a toolbox container has every debugging tool
the Course uses. One route is broken on purpose, for the last Lesson.

## Set it up

You need Git 2.28 or newer and Docker with Compose (Docker Desktop on macOS and Windows, or Docker Engine on
Linux). It works on macOS, Linux and Windows (in WSL), and never changes your global Git settings.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/networking-practice/setup.sh             # creates ./learn-networking-practice
cd learn-networking-practice
docker compose up --detach --wait                   # start the café (the first time downloads the images)
curl http://localhost:8080/menu/                    # ask the proxy for the menu
docker compose exec toolbox bash                    # a computer inside the café, with the debugging tools
docker compose down                                 # stop the café when you've finished
```

**Start any Lesson in one command**, from the folder above `learn-networking-practice`. It makes a fresh copy,
moves to that Lesson's starting point and starts the café:

```sh
bash learn/src/practice/networking-practice/setup.sh --force --lesson 7
```

Already inside the repository? Move to a Lesson's tag and recreate the containers so they pick up the change:

```sh
git switch --detach lesson-7-start && docker compose up --detach --wait --force-recreate
```

| Lesson                       | Starting point    | What the Lesson uses                                                       |
| ---------------------------- | ----------------- | -------------------------------------------------------------------------- |
| 1. How Networks Fit Together | `lesson-1-start`  | `curl` through the proxy to the menu; the toolbox; `docker compose ps`     |
| 2. IP Addresses & Subnets    | `lesson-2-start`  | `ip addr` in the toolbox (172.30.80.0/24 and 172.30.81.0/24), `localhost`  |
| 3. TCP, UDP & Ports          | `lesson-3-start`  | `ss -ltn` in the proxy (`proxy-tools`), `nc -zv orders 8002`, `nc -zu dns` |
| 4. DNS                       | `lesson-4-start`  | `dig` A, AAAA, CNAME, MX and TXT records (TTL 60), `/etc/hosts`            |
| 5. HTTP Over the Wire        | `lesson-5-start`  | `curl -v` over HTTP/1.1 (port 8080) and HTTP/2 (HTTPS), keep-alive         |
| 6. TLS & HTTPS               | `lesson-6-start`  | the self-signed chain: `curl -v`, `openssl s_client`, `--cacert`           |
| 7. Proxies & Reverse Proxies | `lesson-7-start`  | `/orders/` isn't routed yet: add it; `X-Forwarded-For`, `Host`             |
| 8. Load Balancers            | `lesson-8-start`  | round robin across `menu-1` and `menu-2`, `/menu/slow`, then `least_conn`  |
| 9. Firewalls & NAT           | `lesson-9-start`  | published ports, the internal kitchen network, then an nginx allow/deny    |
| 10. Debugging Connections    | `lesson-10-start` | `/orders/` gives 502 Bad Gateway: DNS, route, port, TLS, then the app      |

`lesson-7-done` to `lesson-10-done` show how Lessons 7 to 10 end, and `main` is the café after every Lesson (the
same as `lesson-10-done`). Every commit has a fixed author and date, so commit ids are the same on every computer.

## What's inside

| Name           | What it is                                                        | Address on the café's networks | Port                 |
| -------------- | ----------------------------------------------------------------- | ------------------------------ | -------------------- |
| `proxy`        | nginx, the reverse proxy (`proxy/conf.d/cafe.conf`)               | 172.30.80.10                   | 80, 443 (8080, 8443) |
| `menu-1`, `-2` | the menu service (`services/menu.py`), twice                      | 172.30.80.11, 172.30.80.12     | 8001 (not published) |
| `orders`       | the orders service (`services/orders.py`); asks the stock room    | 172.30.80.20, 172.30.81.20     | 8002 (not published) |
| `stock`        | the stock room (`services/stock.py`), on the kitchen network      | 172.30.81.30                   | 8003 (not published) |
| `dns`          | CoreDNS, serving `learn-cafe.test` (`dns/learn-cafe.test.db`)     | 172.30.80.53                   | 53 (127.0.0.1:8053)  |
| `toolbox`      | `ping`, `dig`, `nc`, `ss`, `traceroute`, `curl`, `openssl` …      | 172.30.80.100, 172.30.81.100   |                      |
| `certs`        | makes the certificates on the first start (`certs/make-certs.sh`) | none                           |                      |
| `proxy-tools`  | the toolbox's tools inside the proxy's network, on demand         | the proxy's                    |                      |

- The café network (172.30.80.0/24) is the dining room. The kitchen network (172.30.81.0/24) is `internal`, so
  nothing on it has a published port and it can't reach the internet. (On Linux, the computer running Docker sits
  on every Docker network itself, so it can still reach a kitchen container's own address directly; on Docker
  Desktop for macOS and Windows it can't. Nothing else on your network can.)
- From your computer, only the proxy (8080 for HTTP, 8443 for HTTPS) and the DNS server (`dig @127.0.0.1 -p 8053
learn-cafe.test`) are published. Everything else is reached from the toolbox, so the Labs give the same output
  on every computer: `docker compose exec toolbox dig learn-cafe.test`. macOS has no `ss`, which is another reason
  the tools live in the toolbox.
- `docker compose run --rm --no-deps proxy-tools ss -ltn` shows what the proxy listens on.
- The certificate is made on your computer the first time the café starts, by `openssl` in the toolbox's image,
  so you don't need `openssl` installed. It's signed by the café's own CA (`certs/learn-cafe-ca.crt`), which
  nobody else trusts, so `curl` and browsers warn until you trust it: `curl --cacert certs/learn-cafe-ca.crt
https://localhost:8443/`. The certificates are never committed; delete them and restart the café to make new
  ones.
- The café uses host ports 8080, 8443 and 8053, and the subnets 172.30.80.0/24 and 172.30.81.0/24. If something
  else on your computer already uses one of them, `docker compose up` says so; stop that first.

## Versions (Last verified 2026-12-05)

Every image is pinned to an exact version ([ADR 0013](../../../docs/architectural-decision-record/0013-always-on-latest-stable-versions.md)):

| Image                       | Gives                                                                                                                                                                 |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nginx:1.30.8-alpine`       | nginx 1.30.8 (the stable line), Alpine 3.24.4                                                                                                                         |
| `python:3.15.2-slim-trixie` | Python 3.15.2, Debian 13.8 (standard library only)                                                                                                                    |
| `coredns/coredns:1.15.0`    | CoreDNS 1.15.0                                                                                                                                                        |
| `nicolaka/netshoot:v0.17`   | Alpine 3.24.4, curl 8.23.0, OpenSSL 3.5.9, DiG 9.20.30, OpenBSD netcat 1.234.1, iproute2 7.0.0 (`ss`, `ip`), iputils 20250605 (`ping`), BusyBox 1.37.0 (`traceroute`) |

Checked with Docker 29.10.1 and Docker Compose 5.8.1.

## How it's built

[`setup.sh`](setup.sh) lays each folder in [`snapshots/`](snapshots/) over the one before and commits it:
`01-cafe` is the whole starting café, and every later folder holds only the files that change. [`test.sh`](test.sh)
builds it from scratch, starts the café with its own Compose project name and checks every Lesson's exercise for
real (DNS records, the certificate chain, both routes, load balancing, the internal network, the broken route and
its fix), then removes it. CI runs it on Linux, which is also what Windows Learners use in WSL. Run it yourself
with `bash src/practice/networking-practice/test.sh` (stop your own café first, as it needs the same ports). The Terminal Labs
in the Course show output from this repository, so if you change a snapshot, run the Labs' commands again and
update their output.
