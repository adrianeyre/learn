import threading


def test_tickets_are_counted_by_item_and_outcome(cafe):
    cafe.order(customer="C-1001", item="latte")
    cafe.order(customer="C-1004", item="blueberry muffin")
    assert cafe.metric("kitchen.tickets") == {
        (("item", "latte"), ("outcome", "made")): 1,
        (("item", "blueberry muffin"), ("outcome", "failed")): 1,
    }


def test_every_ticket_is_timed(cafe):
    cafe.order(customer="C-1001", item="latte", milk="oat")
    [latte] = cafe.metric("kitchen.ticket.duration").values()
    assert latte.count == 1
    assert latte.sum > 300


def test_nothing_is_in_progress_once_the_tickets_are_done(cafe):
    cafe.order(customer="C-1001", item="tea")
    assert cafe.metric("kitchen.tickets.in_progress") == {(): 0}


def test_toasties_at_the_same_time_wait_for_the_one_oven(cafe):
    toasties = [threading.Thread(target=cafe.order, kwargs={"customer": "C-1001", "item": "cheese toastie"}) for _ in range(3)]
    for toastie in toasties:
        toastie.start()
    for toastie in toasties:
        toastie.join()
    [wait] = cafe.metric("kitchen.oven.wait").values()
    assert wait.count == 3
    assert wait.max >= 100  # the last one waited for at least one other toastie
    [busy] = cafe.metric("kitchen.oven.busy_time").values()
    assert busy >= 3 * 115
    # Each ticket's time is its other steps, its wait and its toasting, so the toasting alone is at most
    # tickets.sum - wait.sum, however slow the computer is. Counting the wait as busy time too goes past that.
    [tickets] = cafe.metric("kitchen.ticket.duration").values()
    assert busy <= tickets.sum - wait.sum + 1  # + 1 ms for rounding each reading to 0.1 ms
