#!/usr/bin/env bash
# Checks the Monitoring with Prometheus & Grafana stack (compose.monitoring.yaml): every config is valid, the rules'
# unit tests pass, and logs, metrics and traces from the café and its kitchen reach Loki, Prometheus and Tempo.
# Usage: sample-app/scripts/monitoring-smoke-test.sh   (run from anywhere; needs Docker)
set -euo pipefail

cd "$(dirname "$0")/.."
export COMPOSE_PROJECT_NAME="${COMPOSE_PROJECT_NAME:-learn-cafe-monitoring-smoke}"
# Port 0: Docker picks free ports, so this can run next to a stack you already have.
export GRAFANA_PORT=0 PROMETHEUS_PORT=0 ALERTMANAGER_PORT=0
compose() { docker compose -f compose.monitoring.yaml "$@"; }
tool() { compose run --rm -T "$@" </dev/null 2>/dev/null; }

cleanup() { compose down --volumes --remove-orphans >/dev/null 2>&1 || true; }
trap cleanup EXIT

fail() {
  echo "✗ $1"
  compose ps --all || true
  compose logs --tail 30 || true
  exit 1
}

# Retry a check for up to $1 seconds.
eventually() {
  local seconds="$1"
  shift
  for _ in $(seq 1 "$seconds"); do
    "$@" && return 0
    sleep 1
  done
  return 1
}

echo "› every Lesson's starting point is a valid Compose project"
for env_file in monitoring/lessons/*.env; do
  compose --env-file "$env_file" config --quiet || fail "$env_file does not make a valid Compose project"
done

echo "› promtool: Prometheus configs and rules are valid, and the rules' unit tests pass"
for config in prometheus/prometheus.yml lessons/03-metrics-prometheus/prometheus/prometheus.yml; do
  tool promtool check config --syntax-only "$config" >/dev/null || fail "promtool check config $config"
done
tool promtool check rules prometheus/rules/cafe-alerts.yml prometheus/rules/cafe-slo.yml >/dev/null || fail "promtool check rules"
tool promtool test rules prometheus/tests/cafe-alerts.test.yml prometheus/tests/cafe-slo.test.yml >/dev/null ||
  fail "promtool test rules"

echo "› amtool: Alertmanager configs are valid"
for config in alertmanager/alertmanager.yml lessons/06-alerting-with-alertmanager/alertmanager/alertmanager.yml; do
  tool amtool check-config "$config" >/dev/null || fail "amtool check-config $config"
done

echo "› the OpenTelemetry Collector accepts its configs (Compose, Lesson 8's start and Kubernetes)"
collector="$(grep -o 'otel/opentelemetry-collector-contrib:[0-9.]*' compose.monitoring.yaml | head -n 1)"
for config in otel-collector/config.yaml lessons/08-the-opentelemetry-collector/otel-collector/config.yaml \
  k8s/otel-collector-config.yaml; do
  docker run --rm -v "$PWD/monitoring:/monitoring:ro" "$collector" validate --config="/monitoring/$config" ||
    fail "the Collector rejects $config"
done

if command -v kubectl >/dev/null; then
  echo "› the Kubernetes manifests (Lesson 9) build with kustomize"
  kubectl kustomize monitoring >/dev/null || fail "kubectl kustomize monitoring failed"
fi

echo "› docker compose -f compose.monitoring.yaml up --detach --build --wait"
compose build --quiet || fail "the café's image did not build"
compose up --detach --wait --wait-timeout 240 || fail "the stack did not become healthy"

echo "› Prometheus scrapes the café, the kitchen and the stack"
all_up() {
  local up
  up="$(tool tools curl -s 'http://prometheus:9090/api/v1/query?query=up' | jq -r '.data.result[] | select(.value[1]=="1") | .metric.job' | sort | tr '\n' ' ')"
  [ "$up" = "alertmanager cafe kitchen loki otel-collector prometheus tempo " ]
}
eventually 60 all_up || fail "not every target is up"

echo "› the café's metrics count orders, and the rules load"
has() { [ "$(tool tools curl -s --get --data-urlencode "query=$1" http://prometheus:9090/api/v1/query | jq '.data.result | length')" -gt 0 ]; }
eventually 60 has 'cafe_orders_total' || fail "no cafe_orders_total from the café"
eventually 60 has 'cafe:http_errors:ratio_rate5m' || fail "the SLO recording rules aren't running"
eventually 60 has 'traces_span_metrics_calls_total{service_name="kitchen"}' ||
  fail "no span metrics from the Collector (traces → metrics → Prometheus)"

echo "› Loki has JSON logs from both services, with trace ids"
logs_from() { tool logcli query --quiet --limit 1 --output raw --since 5m "{service_name=\"$1\"} | json | trace_id != \"\"" | grep -q '"msg"'; }
eventually 60 logs_from cafe || fail "no café logs in Loki"
eventually 60 logs_from kitchen || fail "no kitchen logs in Loki"

echo "› Tempo has traces that cross from the café to the kitchen"
two_hops() {
  local id
  id="$(tool tools curl -s 'http://tempo:3200/api/search?tags=service.name%3Dcafe&limit=50' | jq -r '[.traces[] | select(.rootTraceName=="POST /orders")][0].traceID // empty')"
  [ -n "$id" ] || return 1
  tool tools curl -s "http://tempo:3200/api/traces/$id" | jq -e '[.batches[].resource.attributes[] | select(.key=="service.name") | .value.stringValue] | unique == ["cafe", "kitchen"]' >/dev/null
}
eventually 60 two_hops || fail "no two-service order trace in Tempo"

echo "› the fault switch makes the kitchen fail, and the café reports it"
tool tools curl -s -X PUT http://kitchen:8000/faults --json '{"error_rate": 1}' | grep -q '"error_rate":1.0' ||
  fail "the kitchen's fault switch didn't change"
status="$(tool tools curl -s -o /dev/null -w '%{http_code}' http://cafe:8000/orders --json '{"item": "tea", "customer": "Smoke"}')"
[ "$status" = 502 ] || fail "the café answered $status, not 502, when the kitchen failed"
tool tools curl -s -X DELETE http://kitchen:8000/faults >/dev/null

echo "› Alertmanager routes a test alert to the kitchen's pager"
tool amtool alert add KitchenSmokeTest team=kitchen service=kitchen severity=ticket --annotation=summary="smoke test" >/dev/null ||
  fail "amtool could not add an alert"
paged() { compose logs pager | grep -q '\[kitchen-pager\] FIRING KitchenSmokeTest'; }
eventually 60 paged || fail "the pager never heard about the test alert"

echo "› Grafana's data sources work and both dashboards are loaded"
for uid in prometheus loki tempo; do
  tool tools curl -s "http://grafana:3000/api/datasources/uid/$uid/health" | jq -e '.status == "OK"' >/dev/null ||
    fail "Grafana's $uid data source is not healthy"
done
dashboards="$(tool tools curl -s 'http://grafana:3000/api/search?type=dash-db' | jq -r '[.[].uid] | sort | join(" ")')"
[ "$dashboards" = "cafe-overview cafe-slo" ] || fail "Grafana has dashboards '$dashboards'"

echo "✓ configs valid; rule tests pass; logs, metrics and traces flow from both services; alerts reach the pager"
