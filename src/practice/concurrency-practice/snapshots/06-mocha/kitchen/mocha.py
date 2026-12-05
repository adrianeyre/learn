"""python -m kitchen.mocha: Ana makes a mocha and Ben makes a hot chocolate. Both need the milk jug and the
chocolate tin, and only one barista can hold each at a time, so each one is a lock.

Ana picks up the milk jug first. Ben, arriving a moment later, picks up the chocolate tin first. If they're still
busy after a second, the kitchen reports a deadlock and stops, so this never hangs your terminal.
"""

import threading
import time

GIVE_UP_AFTER = 1.0  # seconds
REACH_SECONDS = 0.1  # how long it takes to reach for the second thing

tools = {"milk jug": threading.Lock(), "chocolate tin": threading.Lock()}
holding: dict[str, str] = {}  # who is holding what, for the report


def barista(name: str, drink: str, first: str, second: str) -> None:
    with tools[first]:
        holding[first] = name
        print(f"{name} picks up the {first}")
        time.sleep(REACH_SECONDS)
        print(f"{name} reaches for the {second}")
        with tools[second]:
            print(f"{name} picks up the {second} and makes a {drink}")
        del holding[first]


def main() -> None:
    # A daemon thread doesn't stop Python from exiting, even if it's stuck.
    ana = threading.Thread(target=barista, args=("Ana", "mocha", "milk jug", "chocolate tin"), daemon=True)
    ben = threading.Thread(target=barista, args=("Ben", "hot chocolate", "chocolate tin", "milk jug"), daemon=True)
    give_up_at = time.monotonic() + GIVE_UP_AFTER
    ana.start()
    time.sleep(REACH_SECONDS / 2)  # Ben arrives a moment after Ana
    ben.start()
    for thread in (ana, ben):
        thread.join(timeout=max(0, give_up_at - time.monotonic()))
    if ana.is_alive() or ben.is_alive():
        held = " and ".join(f"{who} holds the {tool}" for tool, who in holding.items())
        print(f"Deadlock! After {GIVE_UP_AFTER:.0f}s {held}, and each is waiting for the other's")
        raise SystemExit(1)
    print("Both drinks made")


if __name__ == "__main__":
    main()
