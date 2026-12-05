# The Learn Café: the Sample App

One small Python web service used throughout Learn's Courses (PRD §10.1):

| Course                            | What it uses                                                                                                            |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Docker                            | [`Dockerfile`](Dockerfile), the image, volumes, networks and Compose                                                    |
| Kubernetes Fundamentals           | [`k8s/`](k8s/) on a local cluster (kind)                                                                                |
| Kubernetes in the Cloud           | the same [`k8s/`](k8s/) manifests on GKE, EKS and AKS                                                                   |
| Kafka                             | [`events/`](events/) and [`compose.yaml`](compose.yaml) (Kafka in KRaft mode)                                           |
| HTTP & curl                       | the café's `/api/` ([`app/api.py`](app/api.py)) and [`compose.http.yaml`](compose.http.yaml)                            |
| Nginx & HTTPS                     | [`compose.nginx.yaml`](compose.nginx.yaml) and [`nginx/`](nginx/): Nginx in front of two copies of the café             |
| CI/CD (GitHub Actions)            | your own GitHub copy: [`tests/`](tests/), [`ruff.toml`](ruff.toml) and [`ci-cd/`](ci-cd/)                               |
| Monitoring (Prometheus & Grafana) | [`compose.monitoring.yaml`](compose.monitoring.yaml) and [`monitoring/`](monitoring/): logs, metrics, traces and alerts |
| Helm & GitOps                     | [`helm/`](helm/): the café as a Helm chart, deployed by Argo CD on kind                                                 |

CI keeps every command here working: unit tests (including every `/api/` route), an image build and smoke test, the manifests on a kind cluster,
and a Kafka produce/consume test. Lessons should build on these files rather than inventing new examples.

## The app

A pretend café that takes orders. It's a [Flask](https://flask.palletsprojects.com/) app served by gunicorn on port 8000.

| Route            | What it does                                                                     |
| ---------------- | -------------------------------------------------------------------------------- |
| `GET /`          | A welcome message, the menu, and `served_by`: the container or Pod that answered |
| `GET /healthz`   | `{"status": "ok"}`, for health checks and probes                                 |
| `GET /orders`    | Every order so far                                                               |
| `POST /orders`   | Place an order: `{"item": "coffee", "customer": "Sam"}`                          |
| `DELETE /orders` | Clear all orders; needs `Authorization: Bearer <ADMIN_TOKEN>` when that is set   |

Settings come from environment variables: `GREETING`, `CAFE_NAME`, `DATA_DIR` (default `/data`, where orders are
saved as `orders.json`) and `ADMIN_TOKEN`.

```sh
cd sample-app
docker build --tag learn-cafe:1.0 .
docker run --rm --publish 8000:8000 learn-cafe:1.0
curl http://localhost:8000/
```

The [`Dockerfile`](Dockerfile) follows the Docker Course's own advice: a multi-stage build on a slim, pinned Python
base image, dependencies installed before the code is copied (for layer caching), a `.dockerignore`, a health check,
and a non-root user (uid 10001). [`Dockerfile.simple`](Dockerfile.simple) is the simpler single-stage version that
the Writing a Dockerfile Lesson builds step by step; CI builds it too.

To work on the app without Docker: `python3 -m venv .venv && .venv/bin/pip install -r requirements-dev.txt` then
`.venv/bin/python -m pytest`.

## Kubernetes

[`k8s/`](k8s/) holds a ConfigMap, Secret, PersistentVolumeClaim, Deployment, Service, Ingress and
HorizontalPodAutoscaler. Apply them all with `kubectl apply -k sample-app/k8s`, or one at a time as the Lessons
introduce each object. The Kubernetes Fundamentals Lessons run them on a practice cluster made by kind from
[`kind-cluster.yaml`](kind-cluster.yaml) (one control-plane Node and two workers):
`kind create cluster --name learn --config kind-cluster.yaml`. The Deployment uses the image `learn-cafe:1.0`: load it
into kind with `kind load docker-image learn-cafe:1.0 --name learn`, or (Kubernetes in the Cloud) push it to your provider's registry and change
the image name.

The Ingress needs an Ingress controller, and the HPA needs metrics-server; without them both objects are accepted but
wait. On the kind cluster, [`traefik.yaml`](traefik.yaml) installs Traefik as the default Ingress controller, answering
at `http://cafe.localtest.me:8080/`: `kubectl apply -f traefik.yaml`. [`scripts/k8s-test.sh`](scripts/k8s-test.sh) checks the manifests against the current cluster.

## Kafka

[`events/`](events/) has an "order placed" producer (the café's **till**) and consumer (the **kitchen**), using
[confluent-kafka](https://github.com/confluentinc/confluent-kafka-python). Each event is JSON keyed by customer, on
the `orders-placed` topic (3 partitions).

```sh
cd sample-app
docker compose up --detach --build --wait   # Kafka (KRaft, no ZooKeeper), the café, the till and the kitchen
docker compose logs --follow kitchen        # watch orders arrive
docker compose down --volumes               # stop and delete everything
```

From your own computer, Kafka is at `localhost:9094`; inside Compose it's `kafka:9092`.

Send a few orders by hand with `docker compose run --rm till python -m events.producer --count 3`; add
`--customer Ali` to key every order to one customer. Read as another consumer group with
`docker compose run --rm --env KAFKA_GROUP_ID=loyalty kitchen python -m events.consumer --max-messages 5`.

[`compose.cluster.yaml`](compose.cluster.yaml) runs the same till and kitchen on a **three-broker** KRaft cluster
(`kafka-1`, `kafka-2`, `kafka-3`, each a broker and a controller), with `orders-placed` replicated 3 times and
`min.insync.replicas=2`. It's its own Compose project (`learn-cafe-cluster`), publishes no ports and gives each broker
a small Java heap. Use it with `--file`, as the Brokers & Clusters and Replication & Fault Tolerance Lessons do:

```sh
docker compose --file compose.cluster.yaml up --detach --wait   # three brokers, the topic, the till and the kitchen
docker compose --file compose.cluster.yaml stop kafka-2          # take one broker away (start it again with start)
docker compose --file compose.cluster.yaml down --volumes        # stop and delete everything
```

[`compose.schema-registry.yaml`](compose.schema-registry.yaml) adds a schema registry (Confluent Schema Registry, at
`localhost:8081`) and a `curl` tool container for its REST API, for the Schemas & Serialisation Lesson. Use it with
`docker compose --file compose.yaml --file compose.schema-registry.yaml …`. [`schemas/`](schemas/) holds the "order
placed" event as an Avro schema (`order_placed.avsc`), a compatible version 2 and an incompatible one.

Two extra Compose files include `compose.yaml` and add one Lesson's services to the same `learn-cafe` project. Use
`docker compose --file <file> …` for them, including `down --volumes`:

- [`compose.connect.yaml`](compose.connect.yaml) (Kafka Connect) adds a `connect` service: a Kafka Connect worker in
  distributed mode with its REST API on `localhost:8083`. Its settings and the example connectors are in
  [`connect/`](connect/).
- [`compose.streams.yaml`](compose.streams.yaml) (Stream Processing) adds `wordcount` and `temperature`, two Kafka
  Streams examples that ship with Kafka, on an image from [`streams/Dockerfile`](streams/Dockerfile) that adds the
  library RocksDB needs.

## HTTP & curl

The HTTP & curl Course calls the café's `/api/` with `curl` and `jq`. It runs the café on its own, without Kafka,
from [`compose.http.yaml`](compose.http.yaml) (its own Compose project, `learn-cafe-http`). You need Docker and
`curl`; `jq` too, or use the `tools` container below, which has both. It works the same on macOS, Linux and Windows
(in WSL).

```sh
cd sample-app
docker compose -f compose.http.yaml up --detach --build --wait   # the café at http://localhost:8000/api/
curl http://localhost:8000/api/                                  # say hello
curl -X POST http://localhost:8000/api/reset                     # start a Lab afresh: no orders, sessions or counts
docker compose -f compose.http.yaml run --rm tools                # optional: a shell with curl 8.23.0 and jq 1.8.2
docker compose -f compose.http.yaml down                          # stop the café (and forget its orders)
```

In the `tools` shell, `localhost:8000` is the café too (it shares the café's network), so every command in the
Lessons works there unchanged. Every Lesson starts from a fresh café: run `curl -X POST http://localhost:8000/api/reset`,
or `down` and `up` again. The original `/`, `/healthz` and `/orders` routes are unchanged; `/api/` keeps its own
orders.

[`latte.jpg`](latte.jpg) (11,087 bytes) is a small practice photo for uploading feedback with
`curl -F 'photo=@latte.jpg' …` in the curl in Depth Lesson. It isn't part of the café's image.

### Endpoints

Every answer is JSON (pretty-printed, UTF-8, ending in a newline) unless it says otherwise. Errors always look like
`{"status": 404, "error": "Not Found", "message": "There is no order 7."}`, so `jq -r .message` works on any of them.
Bodies are deterministic: order ids count from 1 after a reset, and there are no times in bodies (only in the
`Date`, `Expires` and cookie `Expires` headers). Unknown `/api/` paths give a JSON 404; a method a route doesn't
have gives 405 with `Allow`. Every `/api/` route answers `OPTIONS` with `Allow`, and `HEAD` wherever there's `GET`.

| Method and path                           | What it does                                                                                                                                  | Statuses                |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| `GET /api/`                               | The café's name and links to the main routes                                                                                                  | 200                     |
| `GET /api/menu`                           | The menu as JSON (default), `text/plain` or `text/csv` by `Accept`, both text types with `charset=utf-8` (`Café`, `£`). Cacheable (see below) | 200, 304, 406           |
| `GET /api/menu/{id}`                      | One item, e.g. `flat-white`, `cafe-au-lait`, `creme-brulee`. JSON only                                                                        | 200, 304, 404, 406      |
| `GET /api/coffee-menu`                    | The menu's old address: **301** to `/api/menu`                                                                                                | 301                     |
| `GET /api/special`                        | Today's special: **302** to `/api/menu/carrot-cake`                                                                                           | 302                     |
| `POST /api/checkout`                      | Orders go to the new till for now: **307** to `/api/orders` (method and body kept)                                                            | 307                     |
| `GET`/`POST /api/order`                   | Renamed for good: **308** to `/api/orders` (method and body kept)                                                                             | 308                     |
| `GET /api/orders`                         | Every order; `?status=placed\|preparing\|ready\|collected` filters. `Cache-Control: no-cache` + `ETag`                                        | 200, 304, 400           |
| `POST /api/orders`                        | Place an order: `{"item": "flat-white", "customer": "Sam", "quantity": 2}` (quantity 1–10, default 1). `Location: /api/orders/1`              | 201, 400, 415, 422      |
| `GET /api/orders/{id}`                    | One order. `Cache-Control: no-cache` + `ETag`                                                                                                 | 200, 304, 404           |
| `PUT /api/orders/{id}`                    | Replace an order: `item`, `quantity` and `customer` all needed                                                                                | 200, 404, 409, 415, 422 |
| `PATCH /api/orders/{id}`                  | Change some fields, or move `status` on: placed → preparing → ready → collected (`application/json` or `application/merge-patch+json`)        | 200, 404, 409, 415, 422 |
| `DELETE /api/orders/{id}`                 | Cancel; deleting again gives 404                                                                                                              | 204, 404, 409           |
| `POST /api/loyalty/sign-in`               | `{"member": "sam", "pin": "1234"}`. Sets the `cafe_session` cookie                                                                            | 200, 401, 415           |
| `GET /api/loyalty/me`                     | Who the session cookie belongs to                                                                                                             | 200, 401                |
| `GET`/`POST`/`DELETE /api/basket`         | The signed-in member's basket: see it, add `{"item": "croissant", "quantity": 1}`, empty it. `Cache-Control: no-store`                        | 200, 204, 401, 415, 422 |
| `POST /api/loyalty/sign-out`              | Ends the session and clears the cookie (`Max-Age=0`)                                                                                          | 204                     |
| `GET /api/partner/orders`                 | Ready orders for the delivery partner. `X-API-Key`; 5 requests per 30 seconds, with `X-RateLimit-Limit`/`-Remaining`                          | 200, 401, 429           |
| `GET /api/staff/rota`                     | The staff rota. Basic auth, `barista` or `manager`                                                                                            | 200, 401                |
| `GET /api/staff/takings`                  | Orders and takings. Basic auth, `manager` only                                                                                                | 200, 401, 403           |
| `GET /api/kitchen/queue`                  | Orders still to make. `Authorization: Bearer`                                                                                                 | 200, 401                |
| `GET /api/coffee-machine?client={name}`   | Flaky on purpose: 503 + `Retry-After: 1` twice, then 200 once, then again. Each `client` has its own count                                    | 200, 503                |
| `GET /api/coffee-machine/brew?seconds=`   | Waits 0–10 seconds (default 2), for timing (`-w`) and timeouts (`--max-time`)                                                                 | 200, 400                |
| `GET /api/reports/today`                  | Broken on purpose: a 500 that hides the details (the traceback goes to the log)                                                               | 500                     |
| `POST /api/feedback`                      | A form: `message` (required), `rating` 1–5 and a `photo` file (`-F 'photo=@latte.jpg'`), up to 1 MB. `Location: /api/feedback/1`              | 201, 413, 415, 422      |
| `GET /api/feedback`, `/api/feedback/{id}` | The feedback so far                                                                                                                           | 200, 404                |
| `POST /api/reset`                         | Practice only: forget every `/api/` order, session, basket, count and limit                                                                   | 204                     |

**Caching.** `GET /api/menu` and `/api/menu/{id}` send `Cache-Control: public, max-age=300`, `Expires`, a fixed
`Last-Modified: Tue, 01 Dec 2026 09:00:00 GMT`, a strong `ETag` (each format has its own) and `Vary: Accept, Origin`.
`If-None-Match` with the ETag, or `If-Modified-Since` not older than that date, gives `304 Not Modified`. Orders
are `no-cache` (keep, but check first); sessions, baskets, staff and partner answers are `no-store`.

**Cookies.** Sign-in sets `cafe_session=…; Expires=…; Max-Age=3600; Secure; HttpOnly; Path=/api; SameSite=Lax`.
`Secure` cookies are kept for `http://localhost` and `127.0.0.1` by browsers and curl, so it works here
(`CAFE_COOKIE_SECURE`, `true` in `compose.http.yaml`, `false` otherwise). Session ids are an HMAC of a counter, so a
fresh café gives the same id every time: Sam's first sign-in is always `5647b9d1efb6ef3631d90a3234ac71a6`.

**CORS.** Browsers may read `/api/` answers from the origins in `CORS_ALLOWED_ORIGINS` (default
`http://localhost:3000`): they get `Access-Control-Allow-Origin` with that origin and
`Access-Control-Allow-Credentials: true`. A preflight (`OPTIONS` with `Access-Control-Request-Method`) answers 204
with `Access-Control-Allow-Methods`, `-Headers` (`Content-Type, Authorization, X-API-Key, If-None-Match`) and
`-Max-Age: 600`. Any other origin, such as `http://localhost:5173`, gets no CORS headers, so the browser blocks it.
To fix that, restart with both origins:

```sh
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173 docker compose -f compose.http.yaml up --detach --wait
```

### Practice credentials

These are public practice values, set in `compose.http.yaml` (and the defaults in [`app/api.py`](app/api.py)). Never
reuse them anywhere real.

| For                    | How to send it                                   | Value                                            | Setting                                          |
| ---------------------- | ------------------------------------------------ | ------------------------------------------------ | ------------------------------------------------ |
| Delivery partner       | `-H 'X-API-Key: partner-key-123'`                | `partner-key-123`                                | `CAFE_API_KEY`                                   |
| Staff (Basic)          | `-u barista:espresso` or `-u manager:flat-white` | `barista` / `espresso`, `manager` / `flat-white` | `CAFE_BARISTA_PASSWORD`, `CAFE_MANAGER_PASSWORD` |
| Kitchen screen         | `-H 'Authorization: Bearer kitchen-token-456'`   | `kitchen-token-456`                              | `CAFE_KITCHEN_TOKEN`                             |
| Loyalty members        | `--json '{"member": "sam", "pin": "1234"}'`      | `sam` / `1234`, `ali` / `2468`                   | fixed                                            |
| Session id signing key | (server side)                                    | `practice-only-secret`                           | `CAFE_SESSION_SECRET`                            |

Other settings: `COFFEE_MACHINE_FAILURES` (2), `PARTNER_RATE_LIMIT` (5) and `PARTNER_RATE_WINDOW` (30 seconds).

### What each Lesson uses

| Lesson                         | Routes and settings                                                                                                                                         |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| How the Web Talks              | `/api/`, `/api/menu`, `/api/menu/tea`, `/api/orders?status=ready` (URL parts); `/api/basket` without a cookie (stateless)                                   |
| Anatomy of an HTTP Request     | `curl -v` on `/api/menu` and on `POST /api/orders`                                                                                                          |
| Methods & Status Codes         | Every `/api/orders` method, `HEAD`, `OPTIONS`; 405, 409, 422, 500; the 301, 302, 307 and 308 redirects with `-L`                                            |
| Headers & Content Types        | `/api/menu` by `Accept` (JSON, text, CSV, 406); 415 from `curl -d` without a JSON `Content-Type`; `charset=utf-8`                                           |
| Cookies & Sessions             | `/api/loyalty/sign-in`, `/api/basket`, `/api/loyalty/sign-out` with `curl -c` and `-b`                                                                      |
| Caching & Conditional Requests | `/api/menu` headers, `If-None-Match` / `If-Modified-Since` → 304; `no-cache` orders; `no-store` basket                                                      |
| CORS                           | `-H 'Origin: …'` on `/api/menu`, a preflight `OPTIONS /api/orders/1`; `CORS_ALLOWED_ORIGINS` to break and fix                                               |
| Authentication on the Wire     | `/api/partner/orders` (API key), `/api/staff/rota` and `/takings` (Basic, 401 vs 403), `/api/kitchen/queue` (Bearer)                                        |
| curl in Depth                  | `--json` and `-d @order.json`, `-F` and `--data-urlencode` to `/api/feedback`, `-L`, `-o`, `-w` and `--max-time` with `/api/coffee-machine/brew`, `--trace` |
| Calling APIs from the Shell    | `jq` on `/api/menu` and `/api/orders`; scripted orders; `/api/coffee-machine` retries with back-off; 429 `Retry-After`                                      |

## Nginx & HTTPS

The Nginx & HTTPS Course puts **Nginx** in front of the café and writes its config Lesson by Lesson: static files,
reverse proxying, routing, HTTPS with your own certificate authority, load balancing, caching, rate limits, security
headers and logs. It runs from [`compose.nginx.yaml`](compose.nginx.yaml) (its own Compose project,
`learn-cafe-nginx`): Nginx 1.31.0 on ports **8080** (HTTP) and **8443** (HTTPS), and two copies of the café, `cafe-1`
and `cafe-2`, that you only reach through Nginx. You need Docker and `curl`; nothing else, because `openssl` runs in a
container. It works the same on macOS, Linux and Windows (in WSL), and runs beside `compose.yaml` and
`compose.http.yaml`.

```sh
cd sample-app
docker compose -f compose.nginx.yaml up --detach --build --wait      # Nginx at http://localhost:8080/
curl http://localhost:8080/                                          # Hello from Nginx
docker compose -f compose.nginx.yaml exec nginx nginx -t             # test the config
docker compose -f compose.nginx.yaml exec nginx nginx -s reload      # load it, without a restart
docker compose -f compose.nginx.yaml logs nginx                      # Nginx's access and error logs
docker compose -f compose.nginx.yaml run --rm make-certs             # a local CA and a certificate, in nginx/certs/
docker compose -f compose.nginx.yaml run --rm tools                  # a shell with curl 8.23.0, openssl 3.5.9 and jq
docker compose -f compose.nginx.yaml down                            # stop everything
```

In the `tools` shell, `localhost:8080` and `localhost:8443` are Nginx too (it shares Nginx's network) and the working
folder is `nginx/`, so every command in the Lessons works there unchanged. If port 8080 or 8443 is taken, set
`NGINX_HTTP_PORT` or `NGINX_HTTPS_PORT` (the Lessons' HTTPS redirects still say 8443).

### What's in `nginx/`

| Path                                               | What it is                                                                                               |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| [`nginx.conf`](nginx/nginx.conf)                   | The main config (the image's own, with 2 worker processes). It includes `conf.d/*.conf` in `http`        |
| [`conf.d/default.conf`](nginx/conf.d/default.conf) | **Your config**: the file each Lesson changes. It starts as Lesson 1's starting point                    |
| [`html/`](nginx/html/)                             | The café's web pages: `index.html`, `menu.html`, `404.html`, `50x.html`, `css/`, `images/`, `downloads/` |
| [`make-certs.sh`](nginx/make-certs.sh)             | Makes `certs/ca.crt` and `ca.key` (the CA) and `server.crt` and `server.key` for `localhost`             |
| `certs/`                                           | Made on your computer by `make-certs`; never committed (git ignores everything in it)                    |
| `acme/`                                            | Where an ACME client would put its HTTP-01 tokens: served at `/.well-known/acme-challenge/`              |
| [`lessons/`](nginx/lessons/)                       | Each Lesson's `start/` and `end/` config. Each Lesson starts where the one before it ends                |

The café copies log the headers Nginx passes on (`xff=… proto=… host=…`), so
`docker compose -f compose.nginx.yaml logs cafe-1` shows what the app was told. Each copy keeps its own orders.

### Each Lesson's starting point

`scripts/nginx-lesson.sh <number>` puts a Lesson's starting config in `nginx/conf.d/`, makes the certificates if
it needs them, starts everything and reloads Nginx: one command, no editing. Copy your own `conf.d/default.conf`
somewhere first if you want to keep it. `scripts/nginx-lesson.sh <number> end` puts the finished config there instead,
to compare with yours, and `scripts/nginx-lesson.sh stop` stops everything.

| Lesson                                    | Its config adds                                                                                      |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| 1 What Nginx Does                         | One `server` and one `location` that answers with `return 200`                                       |
| 2 Serving Static Files                    | `root`, `index`, `try_files` and the café's own 404 page                                             |
| 3 Reverse-Proxying the Sample App         | `/api/` and `/cafe/` with `proxy_pass` to `cafe-1`, the forwarded headers and timeouts               |
| 4 `location` Blocks & Routing             | `^~ /api/`, a regular expression for pictures, `return 301`/`302` and one `rewrite`                  |
| 5 HTTPS with Your Own Certificate         | `listen 8443 ssl`, the certificate, TLS 1.2 and 1.3 only, and HTTP moved to HTTPS                    |
| 6 Real Certificates: Let's Encrypt & ACME | The ACME HTTP-01 folder on plain HTTP, and `Strict-Transport-Security` (HSTS)                        |
| 7 Load Balancing & Health Checks          | An `upstream` of `cafe-1` and `cafe-2` with `max_fails` and `fail_timeout`                           |
| 8 Caching & Compression                   | `expires 7d` for pictures and CSS, `proxy_cache` for `/api/menu`, `X-Cache-Status` and gzip          |
| 9 Rate Limits & Security Headers          | `limit_req` on `/api/orders` (429), security headers, `server_tokens off` and `client_max_body_size` |
| 10 Logs & Troubleshooting                 | A log format with request and upstream times, and the café's own 502/503/504 page                    |

Useful app routes: `GET /cafe/` (through Nginx) answers with `served_by`, the copy that answered;
`/api/coffee-machine/brew?seconds=5` is slower than the 3-second `proxy_read_timeout`, so it gives a 504; and
`POST /api/feedback` with a photo bigger than 8 KB gives a 413 from Lesson 9 on.

### Checks

[`scripts/nginx-test.sh`](scripts/nginx-test.sh) runs in CI on every push to `main` and every pull request that
changes the Sample App: `make-certs` works and git ignores its files, every Lesson's starting and end config passes
`nginx -t`, and each end config is checked with `curl` (pages, the proxied API, redirects, HTTPS and TLS versions, the
ACME token, both copies taking turns and one stopping, cache hits, gzip, 429s, headers, 413, the log format, 502 and
504).

## Monitoring with Prometheus & Grafana

The Monitoring with Prometheus & Grafana Course runs a real monitoring stack next to the café. The café writes JSON
logs, has a Prometheus `/metrics` endpoint and traces every request across **two services**: the café, and a small
**kitchen** service ([`app/kitchen.py`](app/kitchen.py)) that it asks to make every order. A **fault switch** makes
either one slow or makes it fail, so there's always something to find. Lessons 1–8 and 10 run on Docker Compose,
from [`compose.monitoring.yaml`](compose.monitoring.yaml); Lesson 9 runs the same stack on a local kind cluster. You
need Docker (and kind and kubectl for Lesson 9). It works the same on macOS, Linux and Windows (in WSL), and needs
about 1.5 GB of memory.

```sh
cd sample-app
export COMPOSE_FILE=compose.monitoring.yaml        # so every docker compose command below uses it
docker compose up --detach --build --wait          # the café, the kitchen and the whole stack (about a minute)
docker compose ps                                  # ten services, all Up
docker compose run --rm tools                      # a shell with curl and jq on the stack's network
docker compose down --volumes                      # stop everything and delete the data
```

On Windows PowerShell, set the variable with `$env:COMPOSE_FILE = "compose.monitoring.yaml"`, or add
`-f compose.monitoring.yaml` after `docker compose` instead. Open **Grafana** at <http://localhost:3000> (no
sign-in: you're an admin), **Prometheus** at <http://localhost:9090> and **Alertmanager** at <http://localhost:9093>.
They're published on `127.0.0.1` only; if a port is taken, pick another with `GRAFANA_PORT`, `PROMETHEUS_PORT` or
`ALERTMANAGER_PORT`, for example `GRAFANA_PORT=3300 docker compose up --detach --wait`.

### What runs

| Service          | Image                                          | What it does                                                                 | Address on the network           |
| ---------------- | ---------------------------------------------- | ---------------------------------------------------------------------------- | -------------------------------- |
| `cafe`           | `learn-cafe:monitoring` (built from here)      | The café. `POST /orders` asks the kitchen first, and answers 502 if it can't | `http://cafe:8000`               |
| `kitchen`        | `learn-cafe:monitoring`                        | Makes each item: `POST /tickets` with `{"item": "tea"}` answers 201          | `http://kitchen:8000`            |
| `traffic`        | `learn-cafe:monitoring`                        | Pretend customers: about 2 requests a second (`TRAFFIC_RATE`), forever       | (none)                           |
| `pager`          | `learn-cafe:monitoring`                        | Where Alertmanager sends alerts: prints one line per alert (`logs pager`)    | `http://pager:8000/alerts`       |
| `otel-collector` | `otel/opentelemetry-collector-contrib:0.166.0` | Receives spans (OTLP) and tails the log files; sends them to Tempo and Loki  | `otel-collector:4317` and `4318` |
| `prometheus`     | `prom/prometheus:v3.16.0`                      | Scrapes `/metrics`, evaluates rules, sends alerts; also takes OTLP metrics   | `http://prometheus:9090`         |
| `alertmanager`   | `prom/alertmanager:v0.35.1`                    | Groups, routes and silences alerts                                           | `http://alertmanager:9093`       |
| `loki`           | `grafana/loki:3.7.11`                          | Stores logs; LogQL                                                           | `http://loki:3100`               |
| `tempo`          | `grafana/tempo:3.1.1`                          | Stores traces; TraceQL                                                       | `http://tempo:3200`              |
| `grafana`        | `grafana/grafana:13.3.2`                       | Dashboards and Explore over all four data sources, provisioned from files    | `http://grafana:3000`            |

How the signals flow: the café and the kitchen write each JSON log line to stdout and to a file in the shared
`app-data` volume (`LOG_FILE`); the Collector tails those files and sends them to Loki, where the `service` field
becomes the `service_name` label. They send their spans over OTLP/HTTP to the Collector, which sends them to Tempo
and turns them into request metrics (`traces_span_metrics_*`) for Prometheus. Prometheus scrapes both services'
`/metrics` itself. Grafana's data sources have fixed uids (`prometheus`, `loki`, `tempo`, `alertmanager`), and link a
log line's `trace_id` to its trace and a span to its logs.

All the config is in [`monitoring/`](monitoring/):

| Path                                                                                             | What it is                                                                                     |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| [`prometheus/prometheus.yml`](monitoring/prometheus/prometheus.yml)                              | Scrape jobs `cafe`, `kitchen`, `prometheus`, `alertmanager`, `otel-collector`, `loki`, `tempo` |
| [`prometheus/rules/`](monitoring/prometheus/rules/)                                              | `cafe-alerts.yml` (CafeHighErrorRate, KitchenSlow, TargetDown) and `cafe-slo.yml` (SLO rules)  |
| [`prometheus/tests/`](monitoring/prometheus/tests/)                                              | `promtool test rules` unit tests for both rule files                                           |
| [`alertmanager/alertmanager.yml`](monitoring/alertmanager/alertmanager.yml)                      | Routes by `team` and `severity` to three pager receivers; groups by alert and service          |
| [`otel-collector/config.yaml`](monitoring/otel-collector/config.yaml)                            | Receivers, processors, exporters and the traces, logs and metrics pipelines                    |
| [`loki/loki.yaml`](monitoring/loki/loki.yaml), [`tempo/tempo.yaml`](monitoring/tempo/tempo.yaml) | Single-process Loki and Tempo, storing on their own disk                                       |
| [`grafana/`](monitoring/grafana/)                                                                | Provisioned data sources, and the **Café overview** and **Café SLO** dashboards as JSON        |
| [`lessons/`](monitoring/lessons/)                                                                | Each Lesson's starting point (below)                                                           |
| [`kustomization.yaml`](monitoring/kustomization.yaml), [`k8s/`](monitoring/k8s/)                 | The same stack on Kubernetes (Lesson 9)                                                        |

After you change a config, reload it without a restart:
`docker compose run --rm tools curl -X POST http://prometheus:9090/-/reload` (Prometheus and its rules), the same
with `http://alertmanager:9093/-/reload`, or `docker compose restart otel-collector`. Grafana picks up dashboard
files within 10 seconds.

### The app's monitoring settings

[`app/telemetry.py`](app/telemetry.py) adds them to both services. Only `/metrics` is on by default (and it changes
nothing else); the rest are set in `compose.monitoring.yaml` and the Lesson 9 manifests only, so every other Course
sees the café exactly as before.

| Setting                                            | What it does                                                                                                                                                                                                                                                                                                                                    |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| (always)                                           | `GET /metrics`: `http_requests_total`, `http_request_duration_seconds` (histogram) and `http_requests_in_progress`, labelled by `method`, `route` (the pattern, such as `/api/menu/<item_id>`; `unmatched` for 404s) and `status`; plus `cafe_orders_total` and `kitchen_tickets_total` by `item`, `fault_delay_seconds` and `fault_error_rate` |
| `LOG_FORMAT=json`                                  | One JSON line per request (`time`, `level`, `service`, `msg`, `method`, `path`, `route`, `status`, `duration_ms`, `trace_id`, `span_id`) and per event (`order placed`, `ticket made`, …)                                                                                                                                                       |
| `LOG_FILE=/data/cafe.log`                          | Also write those lines to a file (rotated at 10 MB), for the Collector to tail                                                                                                                                                                                                                                                                  |
| `OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_SERVICE_NAME` | Send a span for every request over OTLP/HTTP; the café's call to the kitchen carries the trace on (`traceparent`)                                                                                                                                                                                                                               |
| `KITCHEN_URL`, `KITCHEN_TIMEOUT_SECONDS`           | The café asks the kitchen to make every `POST /orders`; 502 if it can't                                                                                                                                                                                                                                                                         |
| `FAULTS_ENABLED=true`                              | Adds the fault switch: `GET`, `PUT` and `DELETE /faults`                                                                                                                                                                                                                                                                                        |
| `FAULT_DELAY_SECONDS`, `FAULT_ERROR_RATE`          | Where the switch starts. In Compose: `CAFE_FAULT_DELAY_SECONDS`, `KITCHEN_FAULT_ERROR_RATE` and so on                                                                                                                                                                                                                                           |

`/metrics`, `/healthz` and `/faults` are left out of the request metrics, logs and traces. Flip the fault switch
from the tools container; `error_rate` 0.1 fails exactly every 10th request, so numbers come out the same each run:

```sh
docker compose run --rm tools curl -s -X PUT http://kitchen:8000/faults --json '{"delay_seconds": 0.5}'   # slow kitchen
docker compose run --rm tools curl -s -X PUT http://cafe:8000/faults --json '{"error_rate": 0.1}'         # 1 in 10 fail
docker compose run --rm tools curl -s -X DELETE http://kitchen:8000/faults                                # back to normal
```

### promtool, amtool and logcli

You don't need to install them: `compose.monitoring.yaml` runs each from its pinned image, on the stack's network,
with [`monitoring/`](monitoring/) mounted as the working folder (so paths start at `monitoring/`).

```sh
docker compose run --rm promtool check config prometheus/prometheus.yml
docker compose run --rm promtool check rules prometheus/rules/cafe-alerts.yml
docker compose run --rm promtool test rules prometheus/tests/cafe-alerts.test.yml
docker compose run --rm promtool query instant http://prometheus:9090 'sum by (job) (up)'
docker compose run --rm amtool check-config alertmanager/alertmanager.yml
docker compose run --rm amtool alert query                       # amtool already points at http://alertmanager:9093
docker compose run --rm amtool silence add alertname=KitchenSlow --duration=1h --comment="Fixing it"
docker compose run --rm logcli labels service_name               # logcli already points at http://loki:3100
docker compose run --rm logcli query --since 10m '{service_name="cafe"} | json | status >= 500'
```

Without Compose, the same tools run with `docker run` on the stack's network:
`docker run --rm --network learn-cafe-monitoring_default -v "$PWD/monitoring:/monitoring:ro" -w /monitoring --entrypoint promtool prom/prometheus:v3.16.0 check rules prometheus/rules/cafe-alerts.yml`
(`--entrypoint amtool prom/alertmanager:v0.35.1`, or `-e LOKI_ADDR=http://loki:3100 grafana/logcli:3.7.11`).

### Each Lesson's starting point

One command resets the stack and starts a Lesson from where it begins. It runs `docker compose down --volumes`,
then `docker compose --env-file monitoring/lessons/<lesson>.env up --detach --build --wait`. Each `.env` file says
which config folders the tools read (`PROMETHEUS_DIR`, `PROMETHEUS_RULES_DIR`, `ALERTMANAGER_DIR`, `COLLECTOR_DIR`,
`GRAFANA_DASHBOARDS_DIR`) and how the fault switch starts. Unset, they're the finished files in `monitoring/`.

| Command                             | Starts with                                                                                         |
| ----------------------------------- | --------------------------------------------------------------------------------------------------- |
| `scripts/monitoring-lesson.sh 1`    | The finished stack, nothing broken                                                                  |
| `scripts/monitoring-lesson.sh 2`    | The finished stack; the kitchen fails 1 order in 10                                                 |
| `scripts/monitoring-lesson.sh 3`    | Prometheus doesn't scrape the café or kitchen yet (`lessons/03-metrics-prometheus/prometheus/`)     |
| `scripts/monitoring-lesson.sh 4`    | The kitchen is 0.2 s slow and fails 1 in 20                                                         |
| `scripts/monitoring-lesson.sh 5`    | As Lesson 4, with no dashboards (`lessons/05-dashboards-with-grafana/dashboards/`)                  |
| `scripts/monitoring-lesson.sh 6`    | No alerting rules, and one Alertmanager receiver (`lessons/06-alerting-with-alertmanager/`)         |
| `scripts/monitoring-lesson.sh 7`    | The kitchen is 0.4 s slow: the slow hop to find in Tempo                                            |
| `scripts/monitoring-lesson.sh 8`    | The Collector passes on traces only (`lessons/08-the-opentelemetry-collector/otel-collector/`)      |
| `scripts/monitoring-lesson.sh 9`    | A kind cluster, `learn-monitoring`, with the café in namespace `cafe` and the stack in `monitoring` |
| `scripts/monitoring-lesson.sh 10`   | No SLO rules or SLO dashboard, with unit tests ready; the café fails 2 requests in 100              |
| `scripts/monitoring-lesson.sh stop` | Stops the Compose stack and deletes its data (`stop 9` deletes the kind cluster)                    |

### Kubernetes (Lesson 9)

[`monitoring/k8s/`](monitoring/k8s/) runs the same stack on a one-Node kind cluster
([`kind.yaml`](monitoring/k8s/kind.yaml)). `scripts/monitoring-lesson.sh 9` does it all; by hand:

```sh
kind create cluster --name learn-monitoring --config monitoring/k8s/kind.yaml
docker build --tag learn-cafe:monitoring .
kind load docker-image learn-cafe:monitoring --name learn-monitoring
kubectl apply -k monitoring                                     # namespaces cafe and monitoring
kubectl -n monitoring rollout status deployment
kubectl -n monitoring port-forward svc/grafana 3000:3000         # then open http://localhost:3000
kind delete cluster --name learn-monitoring
```

The differences from Compose: Prometheus **discovers** Pods with the annotations `prometheus.io/scrape: "true"` and
`prometheus.io/port`, and the Pod's `app` label becomes `job` (so `job="cafe"` and every rule still work), with
`namespace` and `pod` labels; it also scrapes **kube-state-metrics** (v2.20.0: restarts, replicas, Pod phases) and
each Node's **cAdvisor** (container CPU and memory). The café runs 2 replicas. The Collector is a **DaemonSet** that
reads every `cafe` container's output from the Node's `/var/log/pods` (the apps log to stdout only), and watches the
cluster's **events**, which reach Loki as `service_name="kubernetes-events"`. Loki, Tempo, Alertmanager and Grafana use
the same config files as on Compose, turned into ConfigMaps by [`monitoring/kustomization.yaml`](monitoring/kustomization.yaml).

### Checks

[`scripts/monitoring-smoke-test.sh`](scripts/monitoring-smoke-test.sh) runs in CI on every push to `main` and every
pull request that changes the Sample App: every Lesson's
`.env` file, Prometheus and Alertmanager config is valid, the rules' unit tests pass, the Collector accepts all three
of its configs, the Kubernetes manifests build, and on a running stack logs, metrics and traces from both services
reach Loki, Prometheus and Tempo, the fault switch works, a test alert reaches the right pager and Grafana's data
sources and dashboards load. The unit tests for the app's side are in
[`tests/test_monitoring.py`](tests/test_monitoring.py).

## CI/CD with GitHub Actions

The CI/CD with GitHub Actions Course builds a pipeline for the café in **your own GitHub repository**: you copy the
Sample App there, then add a workflow in each Lesson. Everything fits in a free GitHub account. Make the repository
**public**: public repositories get unlimited free Actions minutes, and on the Free plan only public repositories can
have an environment with a required reviewer (Environments, Approvals & Deployments). Never put a real secret in it.

### What you need

| Tool                                                        | Why                                                          | Check it with       |
| ----------------------------------------------------------- | ------------------------------------------------------------ | ------------------- |
| A free [GitHub](https://github.com/) account                | Your repository, and the runners that run your workflows     |                     |
| Git 2.28 or newer                                           | Commit and push                                              | `git --version`     |
| [GitHub CLI](https://cli.github.com/) (`gh`) 2.103 or newer | `gh repo create`, `gh workflow`, `gh run watch`, `gh secret` | `gh --version`      |
| Docker                                                      | Build the café's image yourself                              | `docker --version`  |
| Python 3.12 or newer (optional)                             | Run the tests and lint before you push                       | `python3 --version` |

- **macOS:** `brew install git gh python@3.15`, and [Docker Desktop](https://docs.docker.com/desktop/setup/install/mac-install/).
- **Linux (Debian or Ubuntu):** `sudo apt install git python3 python3-venv`, `gh` from
  [GitHub's apt repository](https://github.com/cli/cli/blob/trunk/docs/install_linux.md), and
  [Docker Engine](https://docs.docker.com/engine/install/).
- **Windows:** use WSL. Install Ubuntu with `wsl --install` in PowerShell, then follow the Linux steps inside it, and
  turn on [Docker Desktop's WSL integration](https://docs.docker.com/desktop/features/wsl/). Keep your copy in the
  Linux home folder (`~`), not under `/mnt/c`.

Then sign in once: `gh auth login` (choose GitHub.com, HTTPS, and log in with a web browser). `gh auth status`
shows who you are.

### Make your copy

[`ci-cd/start-lesson.sh`](ci-cd/start-lesson.sh) copies the Sample App into a new folder and makes it a Git repository
on the branch `main`. Then you commit it and create the GitHub repository with `gh repo create`:

```sh
git clone --depth 1 https://github.com/adrianeyre/learn.git      # this repository, for the Sample App
learn/sample-app/ci-cd/start-lesson.sh 1 ~/learn-cafe-ci          # your copy, ready for Lesson 1
cd ~/learn-cafe-ci
git add .
git commit -m "Start from the Learn Café Sample App"
gh repo create learn-cafe-ci --public --source . --remote origin --push
```

Check it before your first workflow, the same way CI will:

```sh
python3 -m venv .venv
.venv/bin/pip install -r requirements-dev.txt   # Flask, gunicorn, pytest and ruff, all pinned
.venv/bin/python -m pytest -q                   # the tests
.venv/bin/ruff check .                          # the lint step (settings in ruff.toml)
docker build --tag learn-cafe:ci .              # the image
```

Prefer a button to a script? Once your copy is on GitHub, tick **Template repository** in its Settings (or run
`gh repo edit --template`). Then **Use this template** (or `gh repo create learn-cafe-ci-2 --template YOU/learn-cafe-ci --public --clone`)
makes a fresh copy whenever you want to start again.

### Start any Lesson

Run `start-lesson.sh` with a Lesson's number (or slug) and your copy. It replaces your copy's `.github/workflows/`,
`.github/actions/` and `.github/dependabot.yml` with the ones the Lesson starts from, and leaves your code alone.
Nothing is committed or pushed: check the change with `git status` and `git diff`, then commit and push it.

```sh
learn/sample-app/ci-cd/start-lesson.sh 5 ~/learn-cafe-ci          # the start of Lesson 5
learn/sample-app/ci-cd/start-lesson.sh --done 5 ~/learn-cafe-ci   # the end of Lesson 5, to compare with yours
```

Each Lesson's end state is in [`ci-cd/lessons/`](ci-cd/lessons/), laid out as it is in your repository; a Lesson
starts where the one before it ends.

| Lesson                                   | At the end, your repository has                                                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| 1. What Is CI/CD?                        | The Sample App on GitHub, and no workflows yet                                                                     |
| 2. Workflows, Jobs & Steps               | `hello.yml`: two jobs on every push, with `run` and `uses` steps                                                   |
| 3. Triggers & Events                     | `hello.yml` on `push` and `pull_request` to `main` (not Markdown-only changes), `workflow_dispatch` and `schedule` |
| 4. Running Tests on Every Push           | `ci.yml` in its place: the **Lint** (`ruff check`) and **Test** (`pytest`) jobs, made required checks              |
| 5. Matrix Builds & Caching               | Tests on Python 3.13, 3.14 and 3.15, with pip's downloads cached                                                   |
| 6. Secrets & Variables                   | A **Smoke test** job that starts the café with the `CAFE_NAME` variable and the `ADMIN_TOKEN` secret               |
| 7. Building & Pushing a Docker Image     | A **Docker image** job: built and tagged with the commit SHA, pushed to `ghcr.io` from `main`                      |
| 8. Artifacts & Reusable Workflows        | `python-checks.yml` (reusable), the `setup-cafe` composite action, test results and the image passed as artifacts  |
| 9. Environments, Approvals & Deployments | Pretend deploys to `staging`, then `production` after a reviewer approves                                          |
| 10. Securing Your Pipelines              | Actions pinned to commit SHAs, least-privilege `permissions`, an OIDC token for production, and `dependabot.yml`   |

Lessons 6 to 10 need some settings in your repository. The workflows' comments say which; in short:

```sh
gh variable set CAFE_NAME --body "Learn Café (CI)"
gh secret set ADMIN_TOKEN                       # gh asks for the value, so it isn't saved in your shell history
gh secret set DEPLOY_TOKEN --env staging        # Lesson 9, after creating the staging and production environments
gh secret set DEPLOY_TOKEN --env production
```

The image is pushed to `ghcr.io/YOU/learn-cafe-ci`. GitHub makes a new package private; to pull it without logging
in, make it public in the package's settings.

[`ci-cd/test.sh`](ci-cd/test.sh) checks all of this in this repository's CI: every Lesson's starting point, and every
workflow with [actionlint](https://github.com/rhysd/actionlint) 1.7.12. The workflows were also run with
[act](https://github.com/nektos/act) 0.2.99, which runs a workflow's jobs in Docker on your own computer.

## Helm & GitOps

[`helm/`](helm/) holds everything the Helm & GitOps Course uses. Its Lessons package the café's [`k8s/`](k8s/)
manifests as a Helm chart, install it on a local kind cluster, then let Argo CD deploy it from a Git repository you
own, called `cafe-gitops`.

| Path                                                                     | What it is                                                                                       |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| [`helm/start.sh`](helm/start.sh)                                         | **One command per Lesson**: `bash sample-app/helm/start.sh 4` gets everything ready for Lesson 4 |
| [`helm/kind-cluster.yaml`](helm/kind-cluster.yaml)                       | The practice cluster: one Node, Kubernetes 1.37, no ports published on your computer             |
| [`helm/copy-paste/`](helm/copy-paste/)                                   | The café's manifests copied once per environment, by hand: the problem Lesson 1 starts with      |
| [`helm/reference/`](helm/reference/)                                     | The finished `cafe-gitops` repository, as it is at the end of the Course                         |
| [`helm/reference/charts/learn-cafe/`](helm/reference/charts/learn-cafe/) | The finished chart, with `values-dev.yaml` and `values-prod.yaml`                                |
| [`helm/reference/apps/`](helm/reference/apps/)                           | The Argo CD Applications `cafe-dev` and `cafe-prod`                                              |
| [`helm/setup.sh`](helm/setup.sh)                                         | Builds `cafe-gitops` with a `lesson-N-start` and `lesson-N-done` tag for Lessons 4 to 10         |
| [`helm/git-server.yaml`](helm/git-server.yaml)                           | A practice Git server (Gitea) in the cluster, if you'd rather not use GitHub                     |
| [`helm/versions.env`](helm/versions.env)                                 | Every pinned version: helm, argocd, kind, the node image, podinfo, Gitea                         |

### Install the tools

You need Docker and four command-line tools: [kind](https://kind.sigs.k8s.io/) v0.33.0, kubectl, [Helm](https://helm.sh/)
v4.3.2 and the [Argo CD CLI](https://argo-cd.readthedocs.io/en/stable/cli_installation/) v3.6.4 (from Lesson 8),
plus Git 2.28 or newer (from Lesson 4). Give Docker at least 4 GB of memory: Argo CD needs about 1 GB of it.

- **macOS**: install [Docker Desktop](https://docs.docker.com/desktop/setup/install/mac-install/), then
  `brew install kind kubectl helm argocd git`.
- **Linux**: install [Docker Engine](https://docs.docker.com/engine/install/), then download each tool's pinned
  release:

  ```sh
  curl -fsSLo kind https://kind.sigs.k8s.io/dl/v0.33.0/kind-linux-amd64
  curl -fsSLo kubectl "https://dl.k8s.io/release/v1.37.0/bin/linux/amd64/kubectl"
  curl -fsSLo argocd https://github.com/argoproj/argo-cd/releases/download/v3.6.4/argocd-linux-amd64
  curl -fsSL https://get.helm.sh/helm-v4.3.2-linux-amd64.tar.gz | tar -xz --strip-components 1 linux-amd64/helm
  sudo install kind kubectl argocd helm /usr/local/bin/
  ```

  On an Arm computer, use `arm64` in place of `amd64`.

- **Windows**: use WSL 2 (the Windows Subsystem for Linux) with Ubuntu. Install
  [Docker Desktop](https://docs.docker.com/desktop/setup/install/windows-install/) and turn on its WSL integration,
  then follow the Linux steps inside Ubuntu, and run everything there.

Check them with `kind version`, `kubectl version --client`, `helm version` and `argocd version --client`.

### Start a Lesson

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/sample-app/helm/start.sh 1      # Lesson 1; use any number from 1 to 10
```

`start.sh` creates the kind cluster `learn-helm` if it isn't there, builds the café's image as `learn-cafe:1.0` and
`learn-cafe:1.1` (the same café under a second tag, standing in for a new release) and loads both into the cluster,
then clears away anything a later Lesson left behind. Run it again at any time to start a Lesson afresh.

| Lesson                            | What `start.sh` sets up                                                                  |
| --------------------------------- | ---------------------------------------------------------------------------------------- |
| 1 Why Package Kubernetes Apps?    | The cluster and the café's image                                                         |
| 2 Charts, Releases & Repositories | The same                                                                                 |
| 3 Installing & Upgrading Releases | The same, with the `podinfo` chart repository added                                      |
| 4 Writing Your First Chart        | `./cafe-gitops`, a Git repository with only a README                                     |
| 5 Templates & Values              | `./cafe-gitops` with the café's manifests as a first chart, made from `helm create`      |
| 6 Dependencies & Hooks            | The chart with templates, values, helpers, `values-dev.yaml` and `values-prod.yaml`      |
| 7 What Is GitOps?                 | The finished chart, installed in `cafe-dev` with `helm install`; the practice Git server |
| 8 Argo CD Basics                  | The finished chart, not pushed anywhere yet; the practice Git server                     |
| 9 Promoting Between Environments  | Argo CD installed, deploying `cafe-dev` and `cafe-prod` from Git                         |
| 10 Rollbacks & Drift              | The same, with `learn-cafe:1.1` promoted to both environments                            |

From Lesson 4, `start.sh` replaces `./cafe-gitops` only if you add `--force`; `--dir` puts it somewhere else. Inside
it, `git tag` lists where every Lesson starts and ends, so you can compare your work with `git diff lesson-5-done`.

### Your own Git repository

The GitOps Lessons (7 to 10) show your repository as `https://github.com/<your-user>/cafe-gitops`. To use your own,
create an empty public repository called `cafe-gitops` on GitHub (or another Git host), then start the Lesson with
its address. Argo CD's Applications will point at it, and you push to it yourself:

```sh
bash learn/sample-app/helm/start.sh 9 --repo-url https://github.com/<your-user>/cafe-gitops.git
git -C cafe-gitops push --force origin main
```

Without `--repo-url`, Lessons 7 to 10 use the **practice Git server** instead: Gitea, running in the cluster, with the
user `learner` and the password `learn-cafe-practice`. Argo CD reads it at
`http://git-server.git-server.svc:3000/learner/cafe-gitops.git`, and `cafe-gitops`'s `origin` points at it through
port 3000 on your computer. Keep this running in a second terminal while you push, or to open it in your browser at
`http://localhost:3000/`, where you can also open and merge pull requests:

```sh
kubectl --namespace git-server port-forward service/git-server 3000:3000
```

Argo CD's web UI works the same way, at `https://localhost:8443/` with the user `admin`:

```sh
kubectl --namespace argocd port-forward service/argocd-server 8443:443
argocd admin initial-password --namespace argocd   # the password
```

### Clean up

`bash learn/sample-app/helm/start.sh clean` deletes the cluster, with Argo CD, the Git server and everything in them.
Your `cafe-gitops` folder stays.

[`helm/test.sh`](helm/test.sh) is what CI runs: `helm lint`, `helm template` and kubeconform on the chart at every
Lesson's tag, then, with `--kind`, an install, `helm test`, an upgrade and a rollback on a real cluster.

## Scripts

| Script                                                                 | What it checks                                                                               |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| [`scripts/smoke-test.sh`](scripts/smoke-test.sh)                       | Both images build; healthy, serve every route (and `/api/`), aren't root, log no errors      |
| [`scripts/k8s-test.sh`](scripts/k8s-test.sh)                           | The manifests work on the current Kubernetes cluster                                         |
| [`scripts/kafka-smoke-test.sh`](scripts/kafka-smoke-test.sh)           | Compose brings up Kafka and the apps; orders flow                                            |
| [`ci-cd/test.sh`](ci-cd/test.sh)                                       | Every CI/CD Lesson's starting point, and its workflows pass actionlint                       |
| [`scripts/monitoring-smoke-test.sh`](scripts/monitoring-smoke-test.sh) | The monitoring stack's config and rule tests pass, and logs, metrics, traces and alerts flow |
| [`helm/test.sh`](helm/test.sh)                                         | The Helm chart lints and renders at every Lesson; installs, upgrades and rolls back          |
