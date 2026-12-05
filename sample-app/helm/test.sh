#!/usr/bin/env bash
# Checks the Helm & GitOps Course's files (PRD §10.39). CI runs it on every change.
#
#   bash sample-app/helm/test.sh          lint and render every chart, validate the output with kubeconform,
#                                         and build the cafe-gitops repository with setup.sh
#   bash sample-app/helm/test.sh --kind   also install the finished chart on the current cluster, run its hook
#                                         and `helm test`, and upgrade it from dev to prod values. The image must be
#                                         loaded as learn-cafe:1.0 and learn-cafe:1.1
#                                         (kind load docker-image learn-cafe:1.0 learn-cafe:1.1).
#
# Needs helm and git; kubeconform if it's installed, otherwise Docker runs it.
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
# shellcheck source=versions.env
. "$HERE/versions.env"
WORK="$(mktemp -d)"
NS="${HELM_TEST_NAMESPACE:-learn-cafe-helm-test}"
PORT="${HELM_TEST_PORT:-18083}"
cleanup() {
  if [ -n "${PF_PID:-}" ]; then
    kill "$PF_PID" 2>/dev/null || true
    wait "$PF_PID" 2>/dev/null || true
  fi
  if [ "${KIND:-0}" = 1 ] && [ "${KEEP_NAMESPACE:-}" != 1 ]; then
    kubectl delete namespace "$NS" --wait=false >/dev/null 2>&1 || true
  fi
  rm -rf "$WORK"
}
trap cleanup EXIT
KIND=0
[ "${1:-}" != --kind ] || KIND=1

fail() {
  echo "✗ $1"
  exit 1
}
kubeconform_() {
  if command -v kubeconform >/dev/null; then
    kubeconform -strict -summary
  else
    docker run --rm --interactive "ghcr.io/yannh/kubeconform:$KUBECONFORM_VERSION" -strict -summary
  fi
}

echo "› setup.sh builds cafe-gitops with every Lesson's tags"
bash "$HERE/setup.sh" "$WORK/repo" >/dev/null
for n in 4 5 6 7 8 9 10; do
  git -C "$WORK/repo" rev-parse --quiet --verify "lesson-$n-start" >/dev/null || fail "tag lesson-$n-start is missing"
  git -C "$WORK/repo" rev-parse --quiet --verify "lesson-$n-done" >/dev/null || fail "tag lesson-$n-done is missing"
done
diff -r --exclude charts "$HERE/reference/charts/learn-cafe" "$WORK/repo/charts/learn-cafe" ||
  fail "the repository's finished chart differs from reference/"

echo "› the finished chart: helm dependency build and helm lint"
CHART="$WORK/repo/charts/learn-cafe"
helm dependency build "$CHART" >/dev/null
for env in dev prod; do
  helm lint --strict "$CHART" --values "$CHART/values-$env.yaml" >/dev/null ||
    fail "helm lint with $env values"
done

echo "› every Lesson's chart renders, and kubeconform accepts the output"
for tag in lesson-5-start lesson-6-start lesson-6-done; do
  rm -rf "$WORK/at-tag"
  git -C "$WORK/repo" worktree add --quiet --detach "$WORK/at-tag" "$tag"
  [ "$tag" != lesson-6-done ] || helm dependency build "$WORK/at-tag/charts/learn-cafe" >/dev/null
  helm lint "$WORK/at-tag/charts/learn-cafe" >/dev/null || fail "helm lint at $tag"
  for env in dev prod; do
    values=()
    file="$WORK/at-tag/charts/learn-cafe/values-$env.yaml"
    [ ! -f "$file" ] || values=(--values "$file")
    helm template cafe "$WORK/at-tag/charts/learn-cafe" --namespace "cafe-$env" ${values[@]+"${values[@]}"} \
      >"$WORK/$tag-$env.yaml" || fail "helm template at $tag with $env values"
    kubeconform_ <"$WORK/$tag-$env.yaml" >/dev/null || fail "kubeconform at $tag with $env values"
  done
  git -C "$WORK/repo" worktree remove --force "$WORK/at-tag"
done
grep -q 'name: cafe-redis' "$WORK/lesson-6-done-prod.yaml" || fail "prod should include the Redis dependency"
! grep -q 'name: cafe-redis' "$WORK/lesson-6-done-dev.yaml" || fail "dev shouldn't include Redis"
grep -q '"helm.sh/hook": post-install,post-upgrade' "$WORK/lesson-6-done-dev.yaml" || fail "the smoke-test hook is missing"
grep -q 'replicas: 3' "$WORK/lesson-6-done-prod.yaml" || fail "prod should run 3 replicas"

echo "› Lesson 1's copy-pasted manifests are valid"
awk 'FNR == 1 { print "---" } { print }' "$HERE"/copy-paste/dev/*.yaml "$HERE"/copy-paste/prod/*.yaml |
  kubeconform_ >/dev/null || fail "kubeconform on copy-paste/"

if [ "$KIND" = 1 ]; then
  h() { helm --namespace "$NS" "$@"; }
  echo "› helm install with dev values (waits for the smoke-test hook)"
  kubectl delete namespace "$NS" --ignore-not-found --wait=true --timeout=120s >/dev/null
  h install cafe "$CHART" --create-namespace --values "$CHART/values-dev.yaml" \
    --wait --timeout 5m >/dev/null || fail "helm install"
  h test cafe >/dev/null || fail "helm test"

  echo "› helm upgrade with prod values (3 replicas, Redis, new greeting)"
  # kind's StorageClass can't resize a volume, so keep dev's smaller one.
  h upgrade cafe "$CHART" --values "$CHART/values-prod.yaml" --set persistence.size=256Mi \
    --wait --timeout 5m >/dev/null ||
    fail "helm upgrade"
  [ "$(kubectl --namespace "$NS" get deployment cafe --output jsonpath='{.status.readyReplicas}')" = 3 ] ||
    fail "prod should have 3 ready replicas"
  kubectl --namespace "$NS" port-forward service/cafe "$PORT:80" >/dev/null 2>&1 &
  PF_PID=$!
  for _ in $(seq 1 20); do curl --silent --fail "http://localhost:$PORT/healthz" >/dev/null && break; sleep 1; done
  curl --fail --silent "http://localhost:$PORT/" | grep -q '"cafe":"Learn Caf' || fail "GET / after the upgrade"
  curl --fail --silent "http://localhost:$PORT/" | grep -q 'Welcome to the Learn Caf\\u00e9!' ||
    fail "the prod greeting didn't reach the Pods (checksum/config)"

  echo "› helm rollback to revision 1"
  h rollback cafe 1 --wait --timeout 5m >/dev/null || fail "helm rollback"
  [ "$(h history cafe --output json | grep -o '"revision":[0-9]*' | wc -l | tr -d ' ')" = 3 ] ||
    fail "history should have 3 revisions"
fi

done_kind=""
[ "$KIND" = 0 ] || done_kind="; install, hook, helm test, upgrade and rollback work"
echo "✓ charts lint and render at every Lesson; setup.sh builds every tag$done_kind"
