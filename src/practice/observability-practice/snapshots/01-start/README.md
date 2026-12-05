# Learn Café: observability practice

Two small Learn Café services, for the Observability Course: **Orders** takes each customer's order and asks the
**Kitchen** to make it. Each is a plain Python `http.server`, so a request really does travel from one program to
another. The Lessons add logs, metrics and traces, and use them to find out why some orders fail and some are slow.

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt     # the OpenTelemetry API and SDK, and pytest, every version pinned
python -m pytest
python -m cafe up                   # start Orders (http://127.0.0.1:8401) and Kitchen (http://127.0.0.1:8402)
python load.py                      # send them 20 orders, 4 at a time
python -m cafe down                 # stop them
git switch --create lesson-3 lesson-3-start
```

| Command                           | What it does                                                                   |
| --------------------------------- | ------------------------------------------------------------------------------ |
| `python -m cafe up`               | starts both services in the background, with an empty `telemetry/` folder      |
| `python -m cafe down`             | stops them, letting them write out the telemetry they're holding               |
| `python load.py`                  | sends the same 20 orders every time: some with oat milk, toasties and muffins  |
| `python -m cafe trace`            | lists the traces in `telemetry/` (add `--slowest` to see the slowest first)    |
| `python -m cafe trace <trace-id>` | draws one trace as a waterfall (add `--attributes` to see each span's details) |
| `python -m cafe metrics [name]`   | sums up the latest metrics (add `--buckets` to see a histogram's buckets)      |
| `python -m cafe slo`              | checks the service level objectives in `slos.json` against the metrics         |

| File                                                         | What it is                                                          |
| ------------------------------------------------------------ | ------------------------------------------------------------------- |
| `cafe/orders.py`                                             | the Orders service                                                  |
| `cafe/kitchen.py`                                            | the Kitchen service                                                 |
| `cafe/menu.py`                                               | the menu: prices, and the steps the kitchen takes to make each item |
| `cafe/web.py`                                                | answering with JSON and calling another service, for both services  |
| `load.py`                                                    | the load script                                                     |
| `cafe/processes.py`                                          | `up` and `down`                                                     |
| `cafe/waterfall.py`, `cafe/metrics_report.py`, `cafe/slo.py` | the tools for reading telemetry                                     |

Each service writes its logs to `telemetry/orders.log` and `telemetry/kitchen.log`. Once the Lessons add them,
metrics and traces go to `telemetry/<service>-metrics.jsonl` and `telemetry/<service>-traces.jsonl`: one JSON object
per line, from OpenTelemetry's console exporters. Set `CAFE_ORDERS_PORT` or `CAFE_KITCHEN_PORT` to use other ports.
