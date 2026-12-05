# Event-Driven Architecture practice repository

The Event-Driven Architecture Course's Lessons use a small **Practice Repository**: the Learn Café in Python 3, with
a till, a kitchen, a screen over the counter, a stock room and a loyalty scheme, wired together by a tiny in-process
event bus, with a `pytest` suite (PRD §10.8). It's broker-agnostic: everything runs in one Python program until the
last Lesson, which runs the same café on Kafka with Docker Compose.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/eda-practice/setup.sh            # creates ./learn-eda-practice
bash learn/src/practice/eda-practice/setup.sh --force    # start again from scratch
cd learn-eda-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt             # pytest, with every version pinned
python -m pytest
python -m cafe order latte scone --customer Ali
```

It works on macOS, Linux and Windows (in WSL). It needs Git 2.28 or newer and Python 3.12 or newer, and never changes
your global Git settings. Lesson 11 also needs Docker with Compose. Every commit has a fixed author and date, so commit
ids are the same on every computer. The café is plain Python: the standard library plus `pytest`. Only Lesson 11's
Docker image adds a Kafka client (`confluent-kafka`, pinned in `requirements-kafka.txt`).

| Tag                                  | Used for                                                    |
| ------------------------------------ | ----------------------------------------------------------- |
| `lesson-1-start` … `lesson-11-start` | Where each Lesson starts, so you can take them in any order |
| `lesson-1-done` … `lesson-11-done`   | How each Lesson ends                                        |
| `main`                               | The café after every Lesson (the same as `lesson-11-done`)  |

Start a Lesson with, for example, `git switch --create lesson-3 lesson-3-start`.

| Lesson                                         | What the café gains                                             |
| ---------------------------------------------- | --------------------------------------------------------------- |
| 1. Event-Driven Architecture Explained         | The till announces orders on an event bus instead of calling    |
| 2. Events, Commands & Messages                 | Commands with one handler, events with any number               |
| 3. Publish/Subscribe vs Queues                 | A work queue that shares drinks between baristas                |
| 4. Event Notification vs Event-Carried State   | `OrderPlaced` carries the whole order                           |
| 5. Choreography vs Orchestration (Sagas)       | A pay-first checkout, built both ways                           |
| 6. Event Sourcing                              | An event store (`cafe-events.jsonl`); points worked out from it |
| 7. CQRS                                        | The manager's dashboard, a separate read model                  |
| 8. Idempotency, Ordering & Delivery            | Consumers that cope with duplicate and late events              |
| 9. Event Schemas & Versioning                  | Event versions, and an upcaster for last week's events          |
| 10. Observing & Debugging Event-Driven Systems | Correlation ids, `trace`, dead letters and `retry`              |
| 11. EDA on a Real Broker                       | A `KafkaBus`, a `Dockerfile` and `compose.yaml`                 |

## How it's built

[`setup.sh`](setup.sh) lays each folder in [`snapshots/`](snapshots/) over the one before and commits it:
`01-direct-calls` is the whole starting café, and every later folder holds only the files that change (plus
`_remove.txt`, listing any files to delete). [`test.sh`](test.sh) checks every exercise the Lessons rely on; CI runs it
on Linux and macOS, and `test.sh --kafka` also runs Lesson 11's café on Kafka. The Terminal Labs in the Course show
output from this repository, so if you change a snapshot, run the Labs' commands again and update their output.
