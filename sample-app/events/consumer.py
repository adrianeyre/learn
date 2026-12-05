"""Reads 'order placed' events from Kafka, like the café kitchen would (Kafka › Consumers & Consumer Groups).

    python -m events.consumer --max-messages 5

Settings: KAFKA_BOOTSTRAP_SERVERS (default localhost:9094 from your computer,
kafka:9092 inside Docker Compose) and KAFKA_GROUP_ID (default "kitchen").
"""

from __future__ import annotations

import argparse
import os
import signal
import sys
import time

from confluent_kafka import Consumer, KafkaException

from .orders import TOPIC, OrderPlaced


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Read 'order placed' events from Kafka.")
    parser.add_argument("--max-messages", type=int, default=0, help="stop after this many (0 = keep going)")
    parser.add_argument("--timeout", type=float, default=0.0, help="give up after this many seconds (0 = never)")
    parser.add_argument("--topic", default=TOPIC)
    args = parser.parse_args(argv)

    consumer = Consumer(
        {
            "bootstrap.servers": os.environ.get("KAFKA_BOOTSTRAP_SERVERS", "localhost:9094"),
            "group.id": os.environ.get("KAFKA_GROUP_ID", "kitchen"),
            # A new group starts from the oldest event it can find.
            "auto.offset.reset": "earliest",
        }
    )
    running = True

    def stop(*_):
        nonlocal running
        running = False

    signal.signal(signal.SIGTERM, stop)
    signal.signal(signal.SIGINT, stop)

    consumer.subscribe([args.topic])
    received = 0
    started = time.monotonic()
    try:
        while running:
            if args.max_messages and received >= args.max_messages:
                break
            if args.timeout and time.monotonic() - started > args.timeout:
                print(f"✗ timed out after {received} of {args.max_messages or '∞'} orders", file=sys.stderr)
                return 1
            msg = consumer.poll(1.0)
            if msg is None:
                continue
            if msg.error():
                raise KafkaException(msg.error())
            order = OrderPlaced.from_bytes(msg.value())
            received += 1
            print(
                f"☕ {order.customer} ordered {order.quantity} × {order.item} "
                f"(partition {msg.partition()}, offset {msg.offset()})",
                flush=True,
            )
    finally:
        consumer.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
