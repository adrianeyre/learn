# Observability practice repository

The Observability Course's Lessons use a small **Practice Repository** (PRD §10.33): two Learn Café services in
Python 3, **Orders** and **Kitchen**, each a plain standard-library `http.server`, so a request really does travel
from one program to another. Orders takes each customer's order, takes payment and asks the Kitchen to make it. A
load script sends the same 20 orders every time, with a **slow path** (oat milk lives in the fridge in the back
room) and a **failing path** (the menu says "blueberry muffin", but the kitchen's cabinet still says "muffin").

It starts with `print` for logs and nothing else. Each Lesson adds to it: structured JSON logs, correlation IDs,
metrics, traces across both services, OpenTelemetry's semantic conventions and service level objectives. The last
Lesson brings a new feature that makes some orders slow, for you to track down from the telemetry.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/observability-practice/setup.sh            # creates ./learn-observability-practice
bash learn/src/practice/observability-practice/setup.sh --force    # start again from scratch
cd learn-observability-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt             # the OpenTelemetry API and SDK, and pytest, every version pinned
python -m pytest
python -m cafe up                           # Orders on http://127.0.0.1:8401, Kitchen on http://127.0.0.1:8402
python load.py                              # 20 orders, 4 at a time
python -m cafe down
```

It works on macOS, Linux and Windows (in WSL), needs Git 2.28 or newer, Python 3.12 or newer and `curl`, and never
changes your global Git settings. Both services only listen on `127.0.0.1`. Every commit has a fixed author and
date, so commit ids are the same on every computer and Lessons can quote them.

The code uses the standard library plus the **OpenTelemetry API and SDK**, which the Course is about
([ADR 0020](../../../docs/architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md)), and
`pytest` runs the tests. There's no Grafana, Prometheus or Jaeger to install: OpenTelemetry's **console exporters**
write metrics and spans as JSON, one object per line, into files in `telemetry/`, and three small commands read them
back. `python -m cafe trace` draws a trace as a text **waterfall**, `python -m cafe metrics` sums up the metrics and
`python -m cafe slo` checks the service level objectives. A real backend would read the same data.

## Commands

| Command                                        | What it does                                                                   |
| ---------------------------------------------- | ------------------------------------------------------------------------------ |
| `python -m cafe up`                            | starts both services in the background, with an empty `telemetry/` folder      |
| `python -m cafe down`                          | stops them, letting them write out any telemetry they're holding               |
| `python load.py [--orders N] [--at-once N]`    | sends the same orders every time (default 20, 4 at a time)                     |
| `python -m cafe trace [--slowest] [--limit N]` | lists the traces, newest last, or slowest first                                |
| `python -m cafe trace <id> [--attributes]`     | draws one trace as a waterfall; the first few characters of its id are enough  |
| `python -m cafe metrics [name] [--buckets]`    | the latest value of each metric whose name starts with `name`                  |
| `python -m cafe slo`                           | checks `slos.json` against the metrics; exits with 1 if an objective is missed |

Set `CAFE_ORDERS_PORT` and `CAFE_KITCHEN_PORT` to use other ports, if something else is using 8401 or 8402.

| File                                                      | What it holds                                                                                    |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `telemetry/orders.log`, `telemetry/kitchen.log`           | each service's logs: free text at first, one JSON object per line from Lesson 2                  |
| `telemetry/orders-metrics.jsonl`, `kitchen-metrics.jsonl` | every metric, every 2 seconds, as one line of JSON (Orders from Lesson 4, Kitchen from Lesson 5) |
| `telemetry/orders-traces.jsonl`, `kitchen-traces.jsonl`   | each span as it ends, as one line of JSON (Orders from Lesson 6, Kitchen from Lesson 7)          |

## Every Lesson

Start a Lesson with, for example, `git switch --create lesson-3 lesson-3-start`. Each `lesson-N-start` is the same
commit as `lesson-(N-1)-done`, except Lesson 10's, which adds the café's new loyalty feature. `main` is the same commit
as `lesson-10-done`. Each Lesson's new tests are in its `lesson-N-done`: `git checkout lesson-3-done -- tests/` brings
them in to work against, and `git checkout lesson-3-done -- cafe/` brings in the finished code.

| Lesson                                 | At `lesson-N-start`                                                        | At `lesson-N-done`                                                                                               |
| -------------------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| 1 Why Observability?                   | `print` logs; `/health` says `ok` while 2 of the 20 orders fail with `502` | (Lesson 1 changes nothing: Lesson 2 starts at the same commit)                                                   |
| 2 Logs That Help                       | free-text logs, with the customer's card number in them                    | `cafe/logs.py`: a JSON formatter; `ticket failed` says `KeyError: 'blueberry muffin'` and where; no card numbers |
| 3 Log Context & Correlation IDs        | log lines from different orders can't be told apart                        | `cafe/context.py`: a `contextvars` correlation ID on every line, sent to the Kitchen in `X-Correlation-ID`       |
| 4 Metrics                              | no metrics                                                                 | `cafe/telemetry.py` sets up the SDK; Orders has a counter, a histogram and a gauge, and no customer attribute    |
| 5 What to Measure                      | the Kitchen has no metrics                                                 | RED for the Kitchen's tickets; USE for its one oven (`kitchen.oven.busy_time`, `kitchen.oven.wait`)              |
| 6 Traces & Spans                       | no traces                                                                  | Orders makes spans: `POST /orders`, with `take payment` and `call kitchen` inside it                             |
| 7 Following a Request Across Services  | the Kitchen isn't traced; Orders' trace stops at `call kitchen`            | `traceparent` from Orders to Kitchen; Kitchen spans each step; log lines carry `trace_id` and `span_id`          |
| 8 OpenTelemetry                        | made-up attribute names (`method`, `path`, `status`)                       | semantic convention names (`http.request.method`, `http.response.status_code`, `error.type`); `service.version`  |
| 9 Alerts That Matter                   | no `slos.json`                                                             | `slos.json`: 99% of orders placed, and 95% ready within 500 ms                                                   |
| 10 Debugging Production with Telemetry | orders show loyalty points; C-1004's orders take over a second             | the points balance is read in one go, so every order is quick again                                              |

## What the Lessons see

Timings depend on the computer, so yours will differ a little; the shape won't. `test.sh` checks each of these.

- **Lesson 1** (`lesson-1-start`): `python load.py` ends with `20 orders: 18 placed, 2 failed.`, orders 9 and 17
  (blueberry muffins) answer `502 Bad Gateway`, and `curl -s http://127.0.0.1:8401/health` still says
  `{"status": "ok"}`. `telemetry/kitchen.log` says only `kitchen: something went wrong`, and `telemetry/orders.log`
  prints every order in full, test card number and all.
- **Lesson 2** (`lesson-2-done`): `grep '"level": "ERROR"' telemetry/kitchen.log` shows two `ticket failed` lines with
  `"error": "KeyError: 'blueberry muffin'"` and `"where": "cafe/kitchen.py:…"`. No log line has a card number.
- **Lesson 3** (`lesson-3-done`): an order sent with `curl -H 'X-Correlation-ID: lab-order-1'` gets the header back,
  and `grep lab-order-1 telemetry/*.log` finds one line in each service.
- **Lesson 4** (`lesson-4-done`): after `python -m cafe down`, `python -m cafe metrics` shows `cafe.orders` (a counter
  by item and outcome, with `item=blueberry muffin  outcome=failed  2`), `cafe.order.duration` (a histogram in ms)
  and `cafe.orders.in_progress` (a gauge, 0 once the orders are answered).
- **Lesson 5** (`lesson-5-done`): `python -m cafe metrics kitchen` adds `kitchen.tickets`, `kitchen.ticket.duration`,
  `kitchen.tickets.in_progress`, `kitchen.oven.busy_time` and `kitchen.oven.wait`. With the usual load the oven never
  has a queue; with `python load.py --orders 60 --at-once 8`, some toasties wait for it.
- **Lesson 6** (`lesson-6-done`): `python -m cafe trace --slowest` lists the slowest orders (oat milk ones, about
  450 ms); the waterfall shows `call kitchen` taking almost all of it, and `--attributes` shows `cafe.milk = oat`.
- **Lesson 7** (`lesson-7-done`): the same trace has 8 spans across 2 services, and `fetch oat milk` (about 300 ms) is
  the long bar. `curl` to the Kitchen with
  `-H 'traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01'` makes trace `4bf92f35…`; a failed
  order's trace id finds the `KeyError` in `telemetry/kitchen.log`.
- **Lesson 8** (`lesson-8-done`): `grep -rl opentelemetry.sdk cafe/` finds only `cafe/telemetry.py`. Starting the café
  with `OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=laptop` adds that to every span's resource, without
  changing any code.
- **Lesson 9** (`lesson-9-done`): `python -m cafe slo` says `Orders are placed` measured 90.0% (18 of 20) against
  99%, using 1000% of its error budget (`MISSED`), and `Orders are ready within 500 ms` measured 100.0%.
- **Lesson 10** (`lesson-10-start`): `Orders are ready within 500 ms` drops to 90.0% (`MISSED`, 200% of the budget).
  The metrics show slow `flat white` and `cheese toastie` orders, but not why. `python -m cafe trace --slowest` leads
  to C-1004's orders, where `loyalty points` takes 600 ms or more with `cafe.loyalty.pages_read = 61`; the trace id
  finds the matching `loyalty points read` log line. At `lesson-10-done` it's 100.0% again.
