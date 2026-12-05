"""Follows one order through the café: every event it caused, and every delivery that failed."""

from cafe.messages import OrderPlaced


def trace(bus, dead_letters, order_id):
    placed = [e for e in bus.store.events(OrderPlaced) if e.order_id == order_id]
    if not placed:
        print(f"No order {order_id} in the event store")
        return 1
    correlation = placed[0].correlation_id
    records = [r for r in bus.store.records if r.get("correlation_id") == correlation]
    print(f"Order {order_id}: {len(records)} event{'' if len(records) == 1 else 's'} with correlation id {correlation}")

    def show(record, depth):
        print(f"{'  ' * depth}{'└─ ' if depth else ''}{record['id']} {record['type']}")
        for letter in dead_letters.letters:
            if letter["event_id"] == record["id"]:
                print(f"{'  ' * (depth + 1)}✗ {letter['handler']} failed: {letter['error']} (dead letter)")
        for child in records:
            if child.get("causation_id") == record["id"]:
                show(child, depth + 1)

    for record in records:
        if record.get("causation_id") is None:
            show(record, 0)
    return 0
