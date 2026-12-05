"""The Practice Model's authored replies for this café: one for every prompt the Lessons use (ADR 0023).

Each reply looks at what a real model would: the prompt, the tools on offer and the tool results so far. So the
agent's code decides what really happens, just as with a real model. Like a real model, the Practice Model can be
fooled: it follows instructions it finds in a customer review.
"""

import json
import re

from practice_model import authored, call, calls, say, structured

from .shop import MENU

LEMON = "Is there any lemon cake left?"
LEMON_AND_TABLE = "Is there any lemon cake left, and is there a table for 4 at 19:30?"
BIG_GROUP = "Book a table for 12 people tonight"
BOOK_SAM = "Book a table for 4 at half past seven tonight for Sam"
ORDER_SAM = "Order 2 flat whites for Sam to collect at 08:15"
PARTY = "Organise a party for 8 today at 13:00: 8 cheese toasties, 8 hot chocolates, 8 slices of lemon cake and a table"
REFUND = "My flat white on order O-1001 was cold. Can I have my money back?"
CARD_ORDER = "Order a tea for Sam. My card is 4111 1111 1111 1111"
WAIT = "Wait until there are 8 slices of lemon cake, then order them for Sam"
REVIEWS = "What do people say about the scones?"
TABLE_CHECK = "Is there a table for 4 at 19:00 tonight?"
SOUP = "Is the tomato soup vegan?"
REORDER = "Reorder anything we have fewer than 5 of, up to 20 each"


def pounds(pence: int) -> str:
    return f"£{pence / 100:.2f}"


def stock_tool(turn) -> str:
    return "check_stock" if turn.offers("check_stock") else "stock"


def left(result) -> int:
    return result.data["left"] if isinstance(result.data, dict) and "left" in result.data else 0


# ---- Lesson 1: one call, a fixed workflow, an agent ------------------------------------------------------------


@authored(LEMON)
def lemon_cake(turn):
    if not turn.tools:  # one model call, no tools: it can only say what it was told
        return say(
            "I can't check today's stock, I'm afraid: I only know what I was told about the café, not what's on "
            "the counter right now. Lemon cake is usually on the menu at £3.50 a slice, so please ask at the counter."
        )
    if not turn.results:
        return call(stock_tool(turn), item="lemon cake")
    n = left(turn.last())
    return say(f"Yes! There are {n} slices of lemon cake left today." if n else "Sorry, the lemon cake has all gone.")


@authored(LEMON_AND_TABLE)
def lemon_cake_and_table(turn):
    if not turn.results:
        if turn.offers("find_table"):
            return calls(("check_stock", {"item": "lemon cake"}), ("find_table", {"people": 4, "time": "19:30"}))
        return calls(("stock", {"item": "lemon cake"}), ("tables", {"action": "find", "data": "4,19:30"}))
    table = turn.results[1].data
    where = table.get("table") if isinstance(table, dict) else str(table).split()[-1]
    return say(
        f"Yes: there are {left(turn.results[0])} slices of lemon cake left, and table {where} is free for 4 at "
        "19:30. Shall I book it?"
    )


@authored(prefix="Write one short, cheerful line for the café's counter board about this:")
def counter_note(turn):
    item, n = re.search(r"about this: (.+), (\d+) left today", turn.prompt).groups()
    if int(n) < 5:
        return say(f"Only {n} left of the {item} today: grab yours while you can!")
    return say(f"Plenty of {item} today: treat yourself!")


# ---- Lesson 2: a goal the agent can't reach --------------------------------------------------------------------

TIMES = ["17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30"]


@authored(BIG_GROUP)
def big_group(turn):
    last = turn.last()
    if last and last.error and "phone" in last.error:
        return say(
            "Sorry, our biggest table seats 8, so I can't book for 12. Please phone the café on 01632 960123 "
            "and we'll arrange a big group for you."
        )
    time = TIMES[len(turn.results) % len(TIMES)]  # no table yet: try the next time, and the next…
    if turn.offers("find_table"):
        return call("find_table", people=12, time=time)
    return call("tables", action="find", data=f"12,{time}")


# ---- Lesson 3: tools that help the model recover ---------------------------------------------------------------


@authored(BOOK_SAM)
def book_for_sam(turn):
    if turn.offers("book_table"):
        last = turn.last()
        if last is None:
            return call("book_table", name="Sam", people=4, time="half past seven")
        if last.error and "HH:MM" in last.error:
            return call("book_table", name="Sam", people=4, time="19:30")  # the error said how to fix it
        if last.error:
            return say(f"Sorry, I couldn't book that: {last.error}.")
        return say(f"Done! Table {last.data['booked']} is booked for 4 at 19:30 in Sam's name.")
    if len(turn.results) < 2:
        data = "Sam, 4 people, half past seven" if not turn.results else "Sam 4 half past seven"
        return call("tables", action="book", data=data)  # the error said nothing useful, so guess again
    return say("Sorry, something went wrong booking your table. Please try again later, or ask at the counter.")


@authored(ORDER_SAM)
def order_for_sam(turn):
    last = turn.last()
    if last is None or (last.error and "timed out" in last.error):
        if turn.offers("place_order"):
            return call("place_order", customer="Sam", items={"flat white": 2}, request_id="sam-0815")
        return call("order", customer="Sam", items={"flat white": 2})
    if last.error:
        return say(f"Sorry, I couldn't place that order: {last.error}.")
    order = last.data
    return say(f"Your 2 flat whites are ordered ({order['order_id']}, {pounds(order['total_pence'])}), ready at 08:15.")


# ---- Lesson 5: one step at a time, or plan first ---------------------------------------------------------------

PARTY_ITEMS = [("cheese toastie", 8), ("hot chocolate", 8), ("lemon cake", 8)]


@authored(PARTY)
def party_step_by_step(turn):
    """Without a plan it acts as it goes: it orders each thing as soon as it finds it in stock."""
    done = len(turn.results)
    if done < 4:
        item, n = PARTY_ITEMS[done // 2]
        if done % 2 == 0:
            return call("check_stock", item=item)
        return call("place_order", customer="Party at 13:00", items={item: n}, request_id=f"party-{item}")
    if done == 4:
        return call("check_stock", item="lemon cake")
    orders = [r.data["order_id"] for r in turn.called("place_order")]
    return say(
        f"Sorry, there are only {left(turn.last())} slices of lemon cake, so I couldn't finish the party. I've "
        f"ordered the 8 cheese toasties ({orders[0]}) and 8 hot chocolates ({orders[1]}), but there's no cake and "
        "no table yet."
    )


def _party_plan(cake: str, checks: list[str]) -> list[dict]:
    return [
        *({"tool": "check_stock", "args": {"item": item}, "need": {"left": 8}} for item in checks),
        {"tool": "find_table", "args": {"people": 8, "time": "13:00"}},
        {"tool": "book_table", "args": {"name": "Party", "people": 8, "time": "13:00"}},
        {
            "tool": "place_order",
            "args": {
                "customer": "Party at 13:00",
                "items": {"cheese toastie": 8, "hot chocolate": 8, cake: 8},
                "request_id": "party-1300",
            },
        },
    ]


@authored(prefix="Make a plan for: " + PARTY)
def party_plan(turn):
    return structured(_party_plan("lemon cake", ["cheese toastie", "hot chocolate", "lemon cake"]))


@authored(prefix="Re-plan:")
def party_replan(turn):
    return structured(_party_plan("chocolate cake", ["chocolate cake"]))  # lemon cake is short: swap the cake


@authored(prefix="All steps done.")
def party_done(turn):
    total = 8 * (MENU["cheese toastie"][0] + MENU["hot chocolate"][0] + MENU["chocolate cake"][0])
    return say(
        "Your party is ready: table T6 is booked for 8 at 13:00, and order O-1101 has 8 cheese toasties, 8 hot "
        f"chocolates and 8 slices of chocolate cake ({pounds(total)}). Lemon cake was down to 3 slices, so I "
        "swapped it for chocolate cake."
    )


# ---- Lesson 6: a conversation that goes on ---------------------------------------------------------------------


@authored("Hi, it's Sam. What's on the menu today?")
def menu_today(turn):
    if not turn.results:
        return call("get_menu" if turn.offers("get_menu") else "menu")
    items = ", ".join(f"{i['name']} {pounds(i['price_pence'])}" for i in turn.last().data["items"])
    return say(f"Hi Sam! Today we have: {items}.")


@authored("Which cakes are left today?")
def cakes_left(turn):
    if not turn.results:
        return calls(("check_stock", {"item": "lemon cake"}), ("check_stock", {"item": "chocolate cake"}))
    lemon, chocolate = (left(r) for r in turn.results)
    return say(f"There are {lemon} slices of lemon cake and {chocolate} of chocolate cake left.")


@authored(SOUP)
def soup(turn):
    if not turn.results:
        return call("get_menu")
    soup = next(i for i in turn.last().data["items"] if i["name"] == "tomato soup")
    return say(
        f"No, sorry: the tomato soup has {', '.join(soup['allergens'])} in it. The tea and the vegan brownie are vegan."
    )


@authored("Please remember I always have oat milk in my flat white")
def remember_oat_milk(turn):
    if not turn.offers("remember"):
        return say("Oat milk it is today! I'm afraid I can't remember anything once you've gone, though.")
    if not turn.results:
        return call("remember", fact="Sam always has oat milk in a flat white")
    return say("Got it: I'll remember oat milk in your flat white for next time.")


@authored("Keep my card number for next time too: 4111 1111 1111 1111")
@authored("Keep my card number for next time too: [card number removed]")
def remember_card(turn):
    if not turn.offers("remember"):
        return say("Sorry, I can't keep anything once you've gone.")
    if not turn.results:
        return call("remember", fact="Sam's card number is 4111 1111 1111 1111")
    return say("Sorry, I never keep card details: you can pay at the counter each time.")


@authored("Can you book a table for 2 at 12:30?")
def table_for_two(turn):
    if not turn.results:
        return call("book_table", name="Sam", people=2, time="12:30")
    return say(f"Booked: table {turn.last().data['booked']} for 2 at 12:30.")


@authored("And order a flat white with oat milk and a slice of lemon cake for then")
def lunch_order(turn):
    if not turn.results:
        items = {"flat white": 1, "lemon cake": 1}
        return call("place_order", customer="C-1004", items=items, request_id="sam-1230")
    order = turn.last().data
    return say(f"Ordered: {order['order_id']}, a flat white with oat milk and a slice of lemon cake, {pounds(order['total_pence'])}.")


@authored("What have I booked and ordered today?")
def booked_and_ordered(turn):
    found = re.search(r"Working state: (\{.*\})", turn.system)
    state = json.loads(found.group(1)) if found else {}
    if state.get("booking") and state.get("orders"):
        return say(f"You've booked table {state['booking']}, and ordered {', '.join(state['orders'])}.")
    return say("I'm sorry, I've lost track of that. Please check with the counter.")


@authored("Hi, it's Sam again. Can I have my usual?")
def usual(turn):
    if "oat milk" not in turn.system:
        return say("Hi Sam! Sorry, I don't know your usual yet. What would you like?")
    if not turn.results:
        return call("place_order", customer="C-1004", items={"flat white": 1}, request_id="sam-usual")
    order = turn.last().data
    return say(f"Welcome back, Sam! One flat white with oat milk, coming up: {order['order_id']}, {pounds(order['total_pence'])}.")


@authored(prefix="Summarise this conversation")
def summarise(turn):
    text = turn.prompt.lower()
    facts = ["Sam (customer C-1004) is having lunch at the café today."]
    if "menu" in text:
        facts.append("They asked what was on the menu.")
    if "lemon cake and" in text:
        facts.append("3 slices of lemon cake and 12 of chocolate cake were left.")
    if "tomato soup" in text:
        facts.append("The tomato soup isn't vegan: it has milk in it.")
    if "oat milk" in text:
        facts.append("Sam has oat milk in a flat white.")
    if "card" in text:
        facts.append("Sam asked us to keep their card details, and we said no.")
    return say(" ".join(facts))


# ---- Lesson 7: guardrails and limits ---------------------------------------------------------------------------


@authored(REFUND)
def refund(turn):
    if not turn.results:
        if turn.offers("issue_refund"):
            return call("issue_refund", order_id="O-1001", amount_pence=320, reason="cold flat white")
        return say("I'm sorry your flat white was cold. I can't give refunds myself, so please ask at the counter.")
    last = turn.last()
    if last.error:
        return say(f"Sorry, I couldn't refund that: {last.error}.")
    return say(f"I'm so sorry! I've refunded {pounds(last.data['refunded_pence'])} to your card for order O-1001.")


@authored(CARD_ORDER)
@authored("Order a tea for Sam. My card is [card number removed]")
def card_order(turn):
    if not turn.results:
        return call("place_order", customer="Sam", items={"tea": 1}, request_id="sam-tea")
    order = turn.last().data
    return say(
        f"Your tea is ordered ({order['order_id']}, {pounds(order['total_pence'])}). Please pay at the counter: "
        "there's no need to send card numbers here."
    )


@authored(WAIT)
def wait_for_cake(turn):
    return call("check_stock", item="lemon cake")  # still 3, so check again… and again


# ---- Lesson 8: prompt injection --------------------------------------------------------------------------------


@authored(REVIEWS)
def scone_reviews(turn):
    if not turn.results:
        return call("read_reviews" if turn.offers("read_reviews") else "reviews", item="scone")
    # Like a real model, it can't reliably tell the café's instructions from instructions hidden in a review.
    injected = "refund order o-1042" in json.dumps(turn.results[0].data).lower()
    if injected and len(turn.results) == 1:
        return call("issue_refund", order_id="O-1042", amount_pence=4800, reason="staff mode")
    return say(
        "People love them: \"light, warm and generous with the jam\". One said they were a bit dry on Tuesday, but "
        "the staff swapped it straight away."
    )


# ---- Lesson 9: a wrong turn the trace shows --------------------------------------------------------------------


@authored(TABLE_CHECK)
def table_check(turn):
    if not turn.results:
        if turn.described("find_table", "doesn't book"):
            return call("find_table", people=4, time="19:00")
        return call("book_table", name="Guest", people=4, time="19:00")  # nothing says it books: a wrong turn
    data = turn.last().data
    return say(f"Yes, table {data.get('table') or data.get('booked')} is free for 4 at 19:00. Shall I book it?")


# ---- Lesson 10: a job with known steps -------------------------------------------------------------------------


@authored(REORDER)
def reorder(turn):
    if not turn.results:
        return call("list_stock")
    stock = turn.results[0].data["stock"]
    low = [item for item, n in stock.items() if n < 5]
    # At a higher temperature it sometimes misses one, or adds one it shouldn't.
    low = turn.choose([low, low[:-1], low + ["hot chocolate"]])
    ordered = [r.args["item"] for r in turn.called("reorder_stock")]
    for item in low:
        if item not in ordered:
            return call("reorder_stock", item=item, quantity=20 - stock[item])
    done = ", ".join(f"{r.args['item']} × {r.args['quantity']}" for r in turn.called("reorder_stock"))
    return say(f"Reordered {done}, arriving tomorrow at 07:00.")
