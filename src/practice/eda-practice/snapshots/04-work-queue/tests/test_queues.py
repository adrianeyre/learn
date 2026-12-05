from cafe.queues import WorkQueue


def queue_of(*drinks):
    queue = WorkQueue()
    for order_id, drink in enumerate(drinks, start=1):
        queue.put((drink, order_id))
    return queue


def test_each_job_goes_to_exactly_one_worker():
    done, _ = queue_of("tea", "tea", "tea", "tea").work(["Bea", "Sam"])
    assert done == {"Bea": 2, "Sam": 2}


def test_more_workers_finish_sooner():
    _, alone = queue_of("latte", "latte", "tea", "tea").work(["Bea"])
    _, together = queue_of("latte", "latte", "tea", "tea").work(["Bea", "Sam"])
    assert (alone, together) == (6, 3)


def test_the_queue_is_empty_afterwards():
    queue = queue_of("espresso")
    queue.work(["Bea"])
    assert not queue.jobs
