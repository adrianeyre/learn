# Concurrency & Async practice repository

The Concurrency & Async Course's Lessons use a small **Practice Repository**: the Learn Café's kitchen in plain
Python 3 (PRD §10.37). Orders are tasks, baristas are workers and the stock count is shared between them. Brewing
waits on the coffee machine with `sleep`, like a program waiting on the network. Each Lesson runs the kitchen a new
way: one after another, on threads, with locks and queues, in processes, on a pool from `concurrent.futures`, and
with `asyncio`, including a tiny local server built on `asyncio` streams.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/concurrency-practice/setup.sh            # creates ./learn-concurrency-practice
bash learn/src/practice/concurrency-practice/setup.sh --force    # start again from scratch
cd learn-concurrency-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt                     # pytest, with every version pinned
python -m pytest -q
python -m kitchen.sequential
git switch --create lesson-1 lesson-1-start
```

It works on macOS, Linux and Windows (in WSL), needs Git 2.28 or newer and Python 3.12 or newer, and never changes
your global Git settings. The kitchen uses only the standard library. `pytest` is the one pinned developer tool
(PRD §10.1, ADR 0020): `requirements.txt` pins `pytest==9.2.0` and everything it needs. A free-threaded Python
(3.13t or newer) is explained in Lesson 6 but not needed. Every commit has a fixed author and date, so commit ids
are the same on every computer and Lessons can quote them.

**Everything comes out the same on every run.** The race conditions and the deadlock are forced on purpose with a
short `sleep` between reading and writing (or between picking up two tools), so they happen every time; and every
time is rounded **down** to a tenth of a second, so the few milliseconds a busy computer adds never change what's
printed. The one exception is real CPU work (adding up the tills), whose time depends on the computer.

## Tags

Start a Lesson with, for example, `git switch --create lesson-3 lesson-3-start`. Each `lesson-N-start` is either
`lesson-(N-1)-done` or the one commit after it that adds the code Lesson N starts from. `main` is `lesson-10-done`.

| Lesson                              | `lesson-N-start` (what to run)                                                                                                           | `lesson-N-done` (what changed)                                                                                                                                                                          |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Why Concurrency?                  | `python -m kitchen.sequential`: 6 orders in 1.8s; `python -m kitchen.sales`: four tills, real CPU work                                   | `kitchen/timer.py` also prints how much of the time was **working** (`time.process_time`): 1.8s on the clock, 0.0s working                                                                              |
| 2 Threads                           | the same                                                                                                                                 | `kitchen/threaded.py`: a `threading.Thread` per order, `start` then `join`: 0.3s, but `Milk left: 19` (should be 14)                                                                                    |
| 3 Race Conditions                   | adds `kitchen/rush.py`: 4 baristas × 5 lattes; `Lost updates: 15` every run; `--pour 0` hides the race (`Lost updates: 0`)               | `tests/test_race.py`: the race as a strict `xfail` test (`1 xfailed`)                                                                                                                                   |
| 4 Locks & Deadlocks                 | adds `kitchen/mocha.py`: Ana and Ben take the milk jug and chocolate tin in opposite orders: `Deadlock!` after 1s, exit status 1         | `Stock` has a `threading.Lock` (`with self._lock:`); `mocha.py` picks tools up in one order, or `--timeouts`; the race test runs 50 times                                                               |
| 5 Producers, Consumers & Queues     | adds `kitchen/tills.py`: 2 tills and 2 baristas share a list and a `tills_closed` flag; 4 orders are left on the counter                 | `queue.Queue`, a `None` sentinel per barista, `task_done` and `join`: all 6 made                                                                                                                        |
| 6 Processes & the GIL               | adds `python -m kitchen.sales --threads` (no faster) and `python -m kitchen.gil` (Python version, free-threaded build, GIL, cores)       | `python -m kitchen.sales --processes`, with `multiprocessing.Pool`                                                                                                                                      |
| 7 Executors with concurrent.futures | the hand-made threads and processes from Lessons 2 and 6                                                                                 | `kitchen/pool.py`: `submit`, futures and `map`; an exception from a worker; **`lesson-7-threads`** uses a thread pool for the tills, and `lesson-7-done` changes that one line to `ProcessPoolExecutor` |
| 8 async and await                   | adds `kitchen/async_kitchen.py`: coroutines, but `time.sleep` blocks the event loop: 1.8s, and the clock stops for 1.8s                  | `await asyncio.sleep(...)`: 0.3s, and the clock never stops                                                                                                                                             |
| 9 Async in Practice                 | adds `kitchen/server.py` (an `asyncio` streams server on 127.0.0.1:8470) and `kitchen/client.py`, which orders one drink at a time: 1.8s | the client orders everything at once in a `TaskGroup` (or `--gather`): 0.3s; `asyncio.timeout` gives up on a cold brew after 1s                                                                         |
| 10 Choosing a Model                 | everything above                                                                                                                         | `python -m kitchen.compare` (every model side by side) and `CHOOSING.md`                                                                                                                                |

## Every Lesson's commands

These are the commands the Lessons run, at the tag shown, with what they print (run with Python 3.15.2 on macOS).
`test.sh` checks each one.

### Lesson 1 (`lesson-1-start`, then `lesson-1-done`)

```text
$ python -m kitchen.sequential          # lesson-1-start
order 1: latte
order 2: flat white
order 3: cappuccino
order 4: tea
order 5: mocha
order 6: hot chocolate
6 orders in 1.8s
Milk left: 14 (started with 20, 6 drinks made)
$ python -m kitchen.sequential          # lesson-1-done: the same, but the time line is
6 orders: 1.8s on the clock, 0.0s of it working
$ python -m kitchen.sales               # lesson-1-done (the time depends on your computer)
4 tills: 1.4s on the clock, 1.4s of it working
Till 1: £10,482,034.40
Till 2: £10,483,093.44
Till 3: £10,484,503.04
Till 4: £10,486,435.52
All tills: £41,936,066.40
```

### Lesson 2 (`lesson-2-done`)

```text
$ python -m kitchen.threaded
6 orders: 0.3s on the clock, 0.0s of it working
order 1: latte
...
order 6: hot chocolate
Milk left: 19 (started with 20, 6 drinks made)
```

### Lesson 3 (`lesson-3-start`)

```text
$ python -m kitchen.rush
4 baristas poured 5 lattes each: 20 portions of milk used
Milk left: 35 of 40 (it should be 20)
Lost updates: 15
$ python -m kitchen.rush --pour 0       # Milk left: 20 of 40 (it should be 20), Lost updates: 0
$ python -m pytest -q                   # lesson-3-done: 8 passed, 1 xfailed
```

### Lesson 4 (`lesson-4-start`, then `lesson-4-done`)

```text
$ python -m kitchen.mocha               # lesson-4-start, exit status 1
Ana picks up the milk jug
Ben picks up the chocolate tin
Ana reaches for the chocolate tin
Ben reaches for the milk jug
Deadlock! After 1s Ana holds the milk jug and Ben holds the chocolate tin, and each is waiting for the other's
$ python -m kitchen.mocha               # lesson-4-done: Ana makes her mocha, then Ben his hot chocolate
$ python -m kitchen.mocha --timeouts    # lesson-4-done: Ana gives up after 0.3s, Ben goes first, Ana tries again
$ python -m kitchen.rush                # lesson-4-done: Lost updates: 0 (and it takes 2s: one pour at a time)
$ python -m kitchen.threaded            # lesson-4-done: 0.8s, Milk left: 14
$ python -m pytest -q                   # lesson-4-done: 65 passed
```

### Lesson 5 (`lesson-5-start`, then `lesson-5-done`)

```text
$ python -m kitchen.tills               # lesson-5-start
Tills took 6 orders, and the baristas made 2
Left on the counter: order 3 (cappuccino), order 4 (tea), order 5 (mocha), order 6 (hot chocolate)
$ python -m kitchen.tills               # lesson-5-done
Tills took 6 orders, and the baristas made 6
Left on the counter: nothing
```

### Lesson 6 (`lesson-6-start`, then `lesson-6-done`)

```text
$ python -m kitchen.gil                 # Python 3.15.2 / Free-threaded build: no / GIL enabled: yes / CPU cores: N
$ python -m kitchen.sales --threads     # about as long as one after another: the GIL lets one thread work at a time
$ python -m kitchen.sales --processes   # lesson-6-done: much faster on a computer with 4 or more cores
```

### Lesson 7 (`lesson-7-threads`, then `lesson-7-done`)

```text
$ python -m kitchen.pool orders
order 1: latte
...
order 6: hot chocolate
Sorry, order 7: we don't make milkshake
7 orders: 0.8s on the clock, 0.0s of it working
Milk left: 14 (started with 20)
$ python -m kitchen.pool sales          # thread pool at lesson-7-threads, process pool at lesson-7-done
$ git diff lesson-7-threads lesson-7-done   # one line: ThreadPoolExecutor becomes ProcessPoolExecutor
```

### Lesson 8 (`lesson-8-start`, then `lesson-8-done`)

```text
$ python -m kitchen.async_kitchen       # lesson-8-start
6 orders: 1.8s on the clock, 0.0s of it working
order 1: latte
...
Milk left: 14 (started with 20, 6 drinks made)
Longest the clock stopped ticking: 1.8s
$ python -m kitchen.async_kitchen       # lesson-8-done: 0.3s on the clock; Longest the clock stopped ticking: 0.0s
```

### Lesson 9 (`lesson-9-start`, then `lesson-9-done`)

The server listens on `127.0.0.1` only, on port 8470 (change it with `--port` or `KITCHEN_PORT`). Run it in the
background, or in a second terminal:

```text
$ python -m kitchen.server &
Kitchen server listening on 127.0.0.1:8470 (Ctrl+C to stop)
$ python -m kitchen.client              # lesson-9-start: READY latte ... READY hot chocolate, then 6 drinks: 1.8s
$ python -m kitchen.client              # lesson-9-done: 6 drinks: 0.3s, then the six READY lines
$ python -m kitchen.client latte "cold brew" milkshake
3 drinks: 1.0s on the clock, 0.0s of it working
READY latte
GAVE UP on cold brew after 1s
SORRY we don't make milkshake
$ kill %1
```

### Lesson 10 (`lesson-10-done`)

```text
$ python -m kitchen.compare
6 orders (waiting)            on the clock  working
  one after another               1.8s     0.0s
  a thread for each order         0.8s     0.0s
  a pool of 3 threads             0.8s     0.0s
  asyncio, on one thread          0.3s     0.0s
4 tills (working)
  ...                                       (CPU times depend on your computer)
```

## How it's built

[`setup.sh`](setup.sh) lays each folder in [`snapshots/`](snapshots/) over the one before and commits it: `01-start`
is the whole starting kitchen, and every later folder holds only the files that change (plus `_remove.txt`, listing
any files to delete, though none do yet). [`test.sh`](test.sh) checks every command above; CI runs it on Linux and
macOS. The Terminal Labs in the Course show output from this repository, so if you change a snapshot, run the
Labs' commands again and update their output.
