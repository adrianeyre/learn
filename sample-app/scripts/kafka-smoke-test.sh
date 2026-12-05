#!/usr/bin/env bash
# Brings up Kafka (KRaft), the café and the order events with Docker Compose, and checks
# that orders are produced and consumed. Usage: sample-app/scripts/kafka-smoke-test.sh
set -euo pipefail

cd "$(dirname "$0")/.."
export COMPOSE_PROJECT_NAME="${COMPOSE_PROJECT_NAME:-learn-cafe-smoke}"
compose() { docker compose "$@"; }

cleanup() { compose down --volumes --remove-orphans >/dev/null 2>&1 || true; }
trap cleanup EXIT

fail() {
  echo "✗ $1"
  compose ps --all || true
  compose logs --tail 40 || true
  exit 1
}

echo "› docker compose up --detach --build --wait"
compose up --detach --build --wait --wait-timeout 180 kafka cafe || fail "services did not become healthy"
compose up --detach --build till kitchen || fail "till or kitchen did not start"

echo "› KRaft mode: no ZooKeeper anywhere"
quorum="$(compose exec -T kafka /opt/kafka/bin/kafka-metadata-quorum.sh --bootstrap-server localhost:9092 describe --status)"
grep -q 'LeaderId: *1' <<<"$quorum" || fail "the KRaft quorum has no leader"

echo "› the topic has 3 partitions"
topic="$(compose exec -T kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --describe --topic orders-placed)"
grep -q 'PartitionCount: 3' <<<"$topic" || fail "orders-placed is missing or has the wrong number of partitions"

echo "› produce 5 orders, then consume them with a new consumer group"
produced="$(compose run --rm --no-deps till python -m events.producer --count 5)" || fail "the producer failed"
echo "$produced"
[ "$(grep -c '✓ order placed' <<<"$produced")" = 5 ] || fail "the producer did not deliver 5 orders"
compose run --rm --no-deps --env KAFKA_GROUP_ID="smoke-$$" kitchen \
  python -m events.consumer --max-messages 5 --timeout 60 || fail "the consumer did not read 5 orders"

echo "› the kitchen service is reading the till's orders"
seen() { [[ "$(compose logs kitchen)" == *ordered* ]]; }
for _ in $(seq 1 30); do seen && break; sleep 1; done
seen || fail "the kitchen has not seen any orders"

[[ "$(curl --fail --silent http://localhost:8000/healthz)" == *'"status":"ok"'* ]] || fail "the café is not answering"
echo "✓ Kafka (KRaft) is up; orders are produced and consumed; the café answers"
