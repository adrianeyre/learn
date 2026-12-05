#!/usr/bin/env bash
# Print one trace from Tempo as a text waterfall: each span under its parent, with its service, when it started
# (after the trace began) and how long it took. Lesson 7, Traces with Tempo. Run it from the stack's tools
# container, which has curl and jq:
#   docker compose -f compose.monitoring.yaml run --rm tools bash lessons/07-traces-with-tempo/show-trace.sh <trace id>
set -euo pipefail

trace_id="${1:?usage: show-trace.sh <trace id>}"
tempo="${TEMPO_URL:-http://tempo:3200}"

curl -sf "$tempo/api/traces/$trace_id" | jq -r '
  def pad($n): tostring | . + (" " * ([$n - length, 1] | max));
  def ms: . * 10 | round / 10 | tostring + " ms";
  # Every span, with the service that sent it and its times in milliseconds.
  [.batches[]
    | (.resource.attributes[] | select(.key == "service.name") | .value.stringValue) as $service
    | .scopeSpans[].spans[]
    | {id: .spanId, parent: (.parentSpanId // ""), name, service: $service,
       start: ((.startTimeUnixNano | tonumber) / 1e6),
       took: (((.endTimeUnixNano | tonumber) - (.startTimeUnixNano | tonumber)) / 1e6),
       error: (.status.code == "STATUS_CODE_ERROR")}] as $spans
  | ($spans | map(.start) | min) as $t0
  | ($spans | map(.id)) as $ids
  # Print a span, then its children in the order they started, one level further in.
  | def show($span; $depth):
      ("  " * $depth + $span.name | pad(34)) + ($span.service | pad(9)) + ($span.start - $t0 | ms | pad(10))
        + ($span.took | ms) + (if $span.error then "  ERROR" else "" end),
      ($spans | map(select(.parent == $span.id)) | sort_by(.start)[] | show(.; $depth + 1));
  ("SPAN" | pad(34)) + ("SERVICE" | pad(9)) + ("STARTS" | pad(10)) + "TOOK",
  ($spans | map(select(.parent as $p | $ids | index($p) | not)) | sort_by(.start)[] | show(.; 0))
'
