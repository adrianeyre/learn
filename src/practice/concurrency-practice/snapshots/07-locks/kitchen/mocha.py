"""python -m kitchen.mocha: Ana makes a mocha and Ben makes a hot chocolate. Both need the milk jug and the
chocolate tin, and only one barista can hold each at a time, so each one is a lock.

    python -m kitchen.mocha              both pick up the tools in the kitchen's order: milk jug, then tin
    python -m kitchen.mocha --timeouts   Ben picks up the tin first, but nobody waits for ever

If they're ever still busy after a second, the kitchen reports a deadlock and stops, so this never hangs your
terminal.
"""

import argparse
import threading
import time

GIVE_UP_AFTER = 1.0  # seconds
REACH_SECONDS = 0.1  # how long it takes to reach for the second thing
WAIT_SECONDS = 0.3  # with --timeouts, how long to wait for the second thing before putting the first one down
BACK_OFF_SECONDS = 0.2  # ...and how long to step back before trying again

TOOLS = ("milk jug", "chocolate tin")  # the kitchen's rule: always pick tools up in this order
tools = {name: threading.Lock() for name in TOOLS}
holding: dict[str, str] = {}  # who is holding what, for the report


def barista(name: str, drink: str, first: str, second: str) -> None:
    """Pick up both tools in the kitchen's order, whichever order the recipe lists them in."""
    first, second = sorted((first, second), key=TOOLS.index)
    with tools[first]:
        holding[first] = name
        print(f"{name} picks up the {first}")
        time.sleep(REACH_SECONDS)
        print(f"{name} reaches for the {second}")
        with tools[second]:
            print(f"{name} picks up the {second} and makes a {drink}")
        del holding[first]


def barista_with_timeouts(name: str, drink: str, first: str, second: str) -> None:
    """Pick up the tools in the recipe's order, but put the first one down if the second doesn't come free."""
    while True:
        with tools[first]:
            holding[first] = name
            print(f"{name} picks up the {first}")
            time.sleep(REACH_SECONDS)
            print(f"{name} reaches for the {second}")
            if tools[second].acquire(timeout=WAIT_SECONDS):
                try:
                    print(f"{name} picks up the {second} and makes a {drink}")
                finally:
                    tools[second].release()
                del holding[first]
                return
            print(f"{name} gives up on the {second} and puts the {first} down")
            del holding[first]
        time.sleep(BACK_OFF_SECONDS)


def main() -> None:
    parser = argparse.ArgumentParser(prog="python -m kitchen.mocha")
    parser.add_argument("--timeouts", action="store_true", help="wait a while for each tool, then back off")
    args = parser.parse_args()
    work = barista_with_timeouts if args.timeouts else barista
    # A daemon thread doesn't stop Python from exiting, even if it's stuck.
    ana = threading.Thread(target=work, args=("Ana", "mocha", "milk jug", "chocolate tin"), daemon=True)
    ben = threading.Thread(target=work, args=("Ben", "hot chocolate", "chocolate tin", "milk jug"), daemon=True)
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
