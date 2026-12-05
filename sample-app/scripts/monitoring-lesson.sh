#!/usr/bin/env bash
# Start a Monitoring with Prometheus & Grafana Lesson from its starting point, afresh.
#   scripts/monitoring-lesson.sh 3          Lessons 1–8 and 10: Docker Compose (compose.monitoring.yaml)
#   scripts/monitoring-lesson.sh 9          Lesson 9: a kind cluster called learn-monitoring
#   scripts/monitoring-lesson.sh stop       stop the Compose stack and delete its data
#   scripts/monitoring-lesson.sh stop 9     delete the kind cluster
#
# Each Lesson's settings are in monitoring/lessons/<number>-<slug>.env: which config folders the tools read and how
# the fault switch starts. Run it from anywhere; it needs Docker (and kind and kubectl for Lesson 9).
set -euo pipefail

cd "$(dirname "$0")/.."
CLUSTER="${KIND_CLUSTER:-learn-monitoring}"
compose() { docker compose -f compose.monitoring.yaml "$@"; }
say() { printf '› %s\n' "$*"; }

usage() {
  sed -n '2,6p' "$0" | sed 's/^# \{0,1\}//'
  exit 2
}

kind_lesson() {
  if ! kind get clusters 2>/dev/null | grep -qx "$CLUSTER"; then
    say "kind create cluster --name $CLUSTER --config monitoring/k8s/kind.yaml"
    kind create cluster --name "$CLUSTER" --config monitoring/k8s/kind.yaml
  fi
  say "docker build --tag learn-cafe:monitoring ."
  docker build --quiet --tag learn-cafe:monitoring . >/dev/null
  # The café's image is only on your computer, so copy it into the cluster. The Node downloads the others itself.
  say "kind load docker-image learn-cafe:monitoring --name $CLUSTER"
  kind load docker-image learn-cafe:monitoring --name "$CLUSTER" >/dev/null
  say "kubectl apply -k monitoring"
  kubectl --context "kind-$CLUSTER" apply -k monitoring
  say "kubectl wait for every Deployment and the Collector"
  kubectl --context "kind-$CLUSTER" -n monitoring rollout status deployment --timeout=300s
  kubectl --context "kind-$CLUSTER" -n monitoring rollout status daemonset/otel-collector --timeout=300s
  kubectl --context "kind-$CLUSTER" -n cafe rollout status deployment --timeout=300s
  echo "✓ Lesson 9 is ready. Open Grafana with: kubectl -n monitoring port-forward svc/grafana 3000:3000"
}

[ $# -ge 1 ] || usage
case "$1" in
  stop)
    if [ "${2:-}" = 9 ]; then
      say "kind delete cluster --name $CLUSTER"
      kind delete cluster --name "$CLUSTER"
    else
      say "docker compose -f compose.monitoring.yaml down --volumes"
      compose down --volumes --remove-orphans
    fi
    ;;
  9 | 09)
    kind_lesson
    ;;
  [1-9] | 0[1-9] | 10)
    number="$(printf '%02d' "$((10#$1))")"
    env_file="$(ls monitoring/lessons/"$number"-*.env 2>/dev/null | head -n 1)"
    [ -n "$env_file" ] || { echo "✗ no starting point for Lesson $1 in monitoring/lessons/"; exit 1; }
    say "docker compose -f compose.monitoring.yaml down --volumes"
    compose down --volumes --remove-orphans
    say "docker compose -f compose.monitoring.yaml --env-file $env_file up --detach --build --wait"
    compose --env-file "$env_file" up --detach --build --wait
    echo "✓ Lesson $((10#$1)) is ready: Grafana http://localhost:${GRAFANA_PORT:-3000}, Prometheus http://localhost:${PROMETHEUS_PORT:-9090}"
    ;;
  *)
    usage
    ;;
esac
