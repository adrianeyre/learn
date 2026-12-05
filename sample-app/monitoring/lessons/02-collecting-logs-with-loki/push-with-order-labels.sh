#!/usr/bin/env bash
# Lesson 2, Collecting Logs with Loki: what a high-cardinality label does. DON'T do this in real life.
#   docker compose run --rm tools bash lessons/02-collecting-logs-with-loki/push-with-order-labels.sh
#
# Pushes 50 "order placed" lines straight to Loki's push API, each with the order's id as a LABEL, under
# service_name="cafe-bad-labels". Every different label value makes a new stream, so 50 lines make 50 streams.
set -euo pipefail

LOKI="${LOKI_ADDR:-http://loki:3100}"
now="$(date +%s)"
for id in $(seq 1 50); do
  stream="{\"service_name\": \"cafe-bad-labels\", \"order_id\": \"$id\"}"
  line="{\\\"msg\\\": \\\"order placed\\\", \\\"order_id\\\": $id}"
  curl -sf -X POST "$LOKI/loki/api/v1/push" -H 'Content-Type: application/json' \
    --data "{\"streams\": [{\"stream\": $stream, \"values\": [[\"${now}000000000\", \"$line\"]]}]}"
done
echo "pushed 50 lines, each with its own order_id label, to $LOKI"
