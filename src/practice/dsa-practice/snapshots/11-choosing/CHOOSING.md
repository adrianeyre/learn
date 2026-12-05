# Choosing the right structure

Start from the question: **what does this code need to do fastest?** Then pick the structure that makes that one
step quick. "n" is how many things there are.

| What you need to do fastest                      | Use                                      | Cost of that step     | In the café                      |
| ------------------------------------------------ | ---------------------------------------- | --------------------- | -------------------------------- |
| Keep things in order and reach one by position   | `list`                                   | O(1)                  | the items rung up on the till    |
| Add to and take from the end only (undo)         | `list` as a stack: `append`, `pop`       | O(1)                  | the till's undo button           |
| Add at one end, take from the other (first come) | `collections.deque`: `append`, `popleft` | O(1)                  | the order queue at the counter   |
| Always take the most urgent next                 | `heapq` on a list                        | O(log n)              | rush orders jumping the queue    |
| Look something up by its name or number          | `dict`                                   | O(1) on average       | the menu, by item name           |
| Ask "have we seen this before?"                  | `set`                                    | O(1) on average       | loyalty club members             |
| Count how many of each                           | `collections.Counter` (a `dict`)         | O(1) per thing        | best sellers in the daily report |
| Find things in a sorted list, or keep it sorted  | `bisect` on a sorted `list`              | O(log n) to find      | receipts by number               |
| Sort for a report                                | `sorted(..., key=...)` (stable)          | O(n log n)            | receipts grouped by customer     |
| The top few of many                              | `heapq.nlargest` / `heapq.nsmallest`     | O(n log k)            | the 3 best sellers               |
| Things inside things (a hierarchy)               | a tree (nested `dict`s or nodes)         | O(depth) to walk down | the menu's sections and groups   |
| Things joined to other things (a network)        | a graph as an adjacency list (`dict`)    | O(stops + streets)    | the delivery map                 |

Then **measure** with `python -m timeit`: a structure that's faster in theory can be slower for 10 items, and the
built-in version (written in C) almost always beats one built by hand in Python.

## What changed in `cafe/report.py`

| Step                          | Before                            | After                         |
| ----------------------------- | --------------------------------- | ----------------------------- |
| "Have we seen this customer?" | `in` on a `list`: O(n) every time | a `set`: O(1)                 |
| Count each item sold          | a list of `[name, count]` pairs   | `Counter`: O(1) for each item |
| The 3 best sellers            | sort every item                   | `heapq.nlargest(3, ...)`      |
