# Choosing a concurrency model

Ask these questions in order, and stop at the first answer that fits.

| Question                                                               | If yes                                                                        |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Is one at a time fast enough?                                          | Don't add concurrency: it's the simplest code, with no races or deadlocks     |
| Is the job mostly **working** (CPU-bound), like adding up the tills?   | **Processes**: `ProcessPoolExecutor`, or `multiprocessing`                    |
| Is it mostly **waiting** (I/O-bound), with a library that has `async`? | **asyncio**: thousands of waits on one thread, and a switch only at `await`   |
| Is it waiting, with only blocking libraries (or a few dozen tasks)?    | **Threads**: `ThreadPoolExecutor`, with a lock or a queue for anything shared |

| Bug                 | Threads                                     | Processes                         | asyncio                                          |
| ------------------- | ------------------------------------------- | --------------------------------- | ------------------------------------------------ |
| Race condition      | Yes, anywhere: use a `Lock` or a `Queue`    | Only in what you share on purpose | Only across an `await`                           |
| Deadlock            | Yes, with two locks: take them in one order | Rare                              | Rare, but a task can wait for ever: use timeouts |
| Something blocks    | Only that thread                            | Only that process                 | **Everything**: never call `time.sleep`          |
| Cost of each worker | Small                                       | Large: a whole Python each        | Tiny: a coroutine each                           |

Run `python -m kitchen.compare` to see the café's numbers.
