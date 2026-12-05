#!/usr/bin/env bash
# Applies the Sample App's Kubernetes manifests to the current cluster and checks they work.
# CI runs it against kind; locally any throwaway cluster will do. The image must already be
# available to the cluster as learn-cafe:1.0 (for kind: `kind load docker-image learn-cafe:1.0`).
# Usage: sample-app/scripts/k8s-test.sh   (uses the current kubectl context; namespace learn-cafe-test)
set -euo pipefail

cd "$(dirname "$0")/.."
NS="${K8S_TEST_NAMESPACE:-learn-cafe-test}"
PORT="${K8S_TEST_PORT:-18082}"
k() { kubectl --namespace "$NS" "$@"; }

stop_forward() {
  if [ -n "${PF_PID:-}" ]; then
    kill "$PF_PID" 2>/dev/null || true
    wait "$PF_PID" 2>/dev/null || true
    PF_PID=
  fi
}
cleanup() {
  stop_forward
  [ "${KEEP_NAMESPACE:-}" = 1 ] || kubectl delete namespace "$NS" --wait=false >/dev/null 2>&1 || true
}
trap cleanup EXIT

fail() {
  echo "✗ $1"
  k get all,pvc,ingress,hpa 2>&1 || true
  k describe pods 2>&1 | tail -40 || true
  exit 1
}

# Start clean, even if an earlier run's namespace is still being deleted.
kubectl delete namespace "$NS" --ignore-not-found --wait=true --timeout=120s >/dev/null

echo "› server-side dry run of every manifest"
kubectl create namespace "$NS" --dry-run=client --output yaml | kubectl apply --filename - >/dev/null
k apply --dry-run=server --kustomize k8s >/dev/null || fail "the API server rejected a manifest"

echo "› kubectl apply -k k8s"
k apply --kustomize k8s

echo "› waiting for the rollout"
k rollout status deployment/cafe --timeout=180s || fail "Deployment did not become ready"

for kind in configmap/cafe-config secret/cafe-secret pvc/cafe-data service/cafe ingress/cafe hpa/cafe; do
  k get "$kind" >/dev/null || fail "$kind is missing"
done
[ "$(k get pvc cafe-data --output jsonpath='{.status.phase}')" = Bound ] || fail "PVC is not Bound"

echo "› port-forward service/cafe $PORT:80"
k port-forward service/cafe "$PORT:80" >/dev/null 2>&1 &
PF_PID=$!
for _ in $(seq 1 20); do curl --silent --fail "http://localhost:$PORT/healthz" >/dev/null && break; sleep 1; done

base="http://localhost:$PORT"
curl --fail --silent "$base/healthz" | grep -q '"status":"ok"' || fail "/healthz through the Service"
curl --fail --silent "$base/" | grep -q 'now on Kubernetes' || fail "GREETING from the ConfigMap not used"
curl --fail --silent -X POST "$base/orders" -H 'Content-Type: application/json' \
  -d '{"item":"tea","customer":"Kube"}' | grep -q '"item":"tea"' || fail "POST /orders"
code="$(curl --silent --output /dev/null --write-out '%{http_code}' -X DELETE "$base/orders")"
[ "$code" = 401 ] || fail "DELETE /orders without the Secret's token returned $code, expected 401"

echo "› the order survives a Pod being replaced (PVC)"
stop_forward
k delete pod --selector app.kubernetes.io/name=learn-cafe --wait=true >/dev/null
k rollout status deployment/cafe --timeout=180s >/dev/null || fail "Pods did not come back (self-healing)"
k port-forward service/cafe "$PORT:80" >/dev/null 2>&1 &
PF_PID=$!
for _ in $(seq 1 20); do curl --silent --fail "$base/healthz" >/dev/null && break; sleep 1; done
curl --fail --silent "$base/orders" | grep -q '"customer":"Kube"' || fail "order lost when Pods were replaced"

echo "✓ all manifests apply; Deployment ready; Service, ConfigMap, Secret and PVC work; HPA and Ingress accepted"
