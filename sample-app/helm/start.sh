#!/usr/bin/env bash
# Gets everything ready for one Lesson of the Helm & GitOps Course (PRD §10.39), from nothing or from any other
# Lesson: the kind cluster, the café's image, your cafe-gitops repository and, for the GitOps Lessons,
# Argo CD and a practice Git server.
#
#   bash sample-app/helm/start.sh 1                 Lesson 1's starting point
#   bash sample-app/helm/start.sh 9 --force         replaces ./cafe-gitops if it's already there
#   bash sample-app/helm/start.sh 9 --dir ~/code/cafe-gitops
#   bash sample-app/helm/start.sh 9 --repo-url https://github.com/<your-user>/cafe-gitops.git
#   bash sample-app/helm/start.sh clean             deletes the cluster
#
# Without --repo-url, Lessons 7 to 10 use the practice Git server in the cluster (git-server.yaml) instead of
# GitHub. With it, Argo CD reads your own repository, and you push to it yourself.
# Environment: CLUSTER (default learn-helm) names the kind cluster; GIT_SERVER_PORT (default 3000) is the port
# on your computer that `git push` uses to reach the practice Git server.
# Works on macOS, Linux and Windows (in WSL). Needs Docker, kind, kubectl and helm; Lessons 4 on need Git 2.28+,
# and Lessons 8 on need the argocd CLI. Versions are pinned in versions.env.
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
SAMPLE_APP="$(cd "$HERE/.." && pwd)"
# shellcheck source=versions.env
. "$HERE/versions.env"
CLUSTER="${CLUSTER:-learn-helm}"
GIT_SERVER_PORT="${GIT_SERVER_PORT:-3000}"
GIT_USER=learner
GIT_PASSWORD=learn-cafe-practice
IN_CLUSTER_REPO="http://git-server.git-server.svc:3000/$GIT_USER/cafe-gitops.git"

LESSON=""
DIR="cafe-gitops"
REPO_URL=""
FORCE=0
while [ $# -gt 0 ]; do
  case "$1" in
    --dir)
      DIR="${2:?--dir needs a folder}"
      shift
      ;;
    --repo-url)
      REPO_URL="${2:?--repo-url needs a URL}"
      shift
      ;;
    -f | --force) FORCE=1 ;;
    -h | --help)
      sed -n '2,18p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    -*)
      echo "Unknown option: $1 (try --help)" >&2
      exit 2
      ;;
    *) LESSON="$1" ;;
  esac
  shift
done

say() { printf '› %s\n' "$*"; }
need() { command -v "$1" >/dev/null || {
  echo "$1 isn't installed. See sample-app/README.md#helm--gitops for how to install it." >&2
  exit 1
}; }

if [ "$LESSON" = clean ]; then
  need kind
  kind delete cluster --name "$CLUSTER"
  exit 0
fi
case "$LESSON" in
  [1-9] | 10) ;;
  *)
    echo "Usage: start.sh <lesson number, 1 to 10> [--force] [--dir DIR] [--repo-url URL]   (or: start.sh clean)" >&2
    exit 2
    ;;
esac

need docker
need kind
need kubectl
need helm
[ "$LESSON" -lt 4 ] || need git
[ "$LESSON" -lt 8 ] || need argocd
if [ "$LESSON" -ge 4 ] && [ -e "$DIR" ] && [ "$FORCE" != 1 ]; then
  echo "$DIR already exists. Add --force to replace it with Lesson $LESSON's starting point, or use --dir." >&2
  exit 1
fi

# ---- The cluster and the café's image -------------------------------------------------------------------------
if ! kind get clusters 2>/dev/null | grep -qx "$CLUSTER"; then
  say "creating the kind cluster $CLUSTER"
  kind create cluster --name "$CLUSTER" --config "$HERE/kind-cluster.yaml" --wait 120s
fi
kubectl config use-context "kind-$CLUSTER" >/dev/null
k() { kubectl --context "kind-$CLUSTER" "$@"; }

# 1.1 is the same café under a new tag: it stands in for a new release in the Lessons that upgrade and promote it.
say "building the café's image as learn-cafe:1.0 and learn-cafe:1.1, and loading them into the cluster"
docker build --quiet --tag learn-cafe:1.0 --tag learn-cafe:1.1 "$SAMPLE_APP" >/dev/null
kind load docker-image learn-cafe:1.0 learn-cafe:1.1 --name "$CLUSTER" >/dev/null 2>&1

# ---- Clear away anything a later Lesson left behind ------------------------------------------------------------
say "clearing away earlier Lessons' releases and namespaces"
if k get crd applications.argoproj.io >/dev/null 2>&1; then
  k delete applications.argoproj.io --all --namespace argocd --wait=true --timeout=120s >/dev/null 2>&1 || true
fi
for ns in default cafe-dev cafe-prod podinfo; do
  for release in $(helm --kube-context "kind-$CLUSTER" list --namespace "$ns" --short 2>/dev/null); do
    helm --kube-context "kind-$CLUSTER" uninstall "$release" --namespace "$ns" --wait >/dev/null 2>&1 || true
  done
done
# The practice Git server always starts empty, so the repository on it matches this Lesson's.
namespaces="cafe-dev cafe-prod podinfo git-server"
[ "$LESSON" -ge 9 ] || namespaces="$namespaces argocd"
for ns in $namespaces; do
  k delete namespace "$ns" --ignore-not-found --wait=true --timeout=180s >/dev/null
done

# ---- Lesson 3 starts with the podinfo chart repository added (Lesson 2 adds it) ---------------------------------
if [ "$LESSON" -ge 3 ]; then
  helm repo add podinfo "$PODINFO_REPO" --force-update >/dev/null
  helm repo update podinfo >/dev/null
fi

# ---- Your cafe-gitops repository, from Lesson 4 ----------------------------------------------------------
if [ "$LESSON" -ge 4 ]; then
  ARGO_REPO="${REPO_URL:-$IN_CLUSTER_REPO}"
  say "creating $DIR at lesson-$LESSON-start"
  bash "$HERE/setup.sh" --force --repo-url "$ARGO_REPO" "$DIR" >/dev/null
  git -C "$DIR" checkout --quiet -B main "lesson-$LESSON-start"
fi

# ---- The practice Git server, from Lesson 7 (unless you use your own Git host) ----------------------------------
start_git_server() {
  say "starting the practice Git server"
  k apply --filename "$HERE/git-server.yaml" >/dev/null
  k --namespace git-server rollout status deployment/git-server --timeout=180s >/dev/null
  for _ in $(seq 1 30); do
    if k --namespace git-server exec deployment/git-server -- gitea admin user list 2>/dev/null | grep -q "$GIT_USER"; then
      return
    fi
    k --namespace git-server exec deployment/git-server -- gitea admin user create --username "$GIT_USER" \
      --password "$GIT_PASSWORD" --email "$GIT_USER@learn.invalid" --must-change-password=false >/dev/null 2>&1 || sleep 2
  done
  echo "The practice Git server didn't start." >&2
  exit 1
}
push_to_git_server() {
  local pf
  k --namespace git-server port-forward service/git-server "$GIT_SERVER_PORT:3000" >/dev/null 2>&1 &
  pf=$!
  for _ in $(seq 1 20); do curl --silent --fail "http://localhost:$GIT_SERVER_PORT/api/healthz" >/dev/null && break; sleep 1; done
  git -C "$DIR" push --quiet --force origin main
  kill "$pf" 2>/dev/null || true
  wait "$pf" 2>/dev/null || true
}
if [ "$LESSON" -ge 7 ]; then
  if [ -z "$REPO_URL" ]; then
    start_git_server
    git -C "$DIR" remote add origin "http://$GIT_USER:$GIT_PASSWORD@localhost:$GIT_SERVER_PORT/$GIT_USER/cafe-gitops.git"
  else
    git -C "$DIR" remote add origin "$REPO_URL"
  fi
fi

# ---- Lesson 7 starts with the café deployed the push way, with helm ----------------------------------------------
if [ "$LESSON" = 7 ]; then
  say "installing the café in cafe-dev with helm"
  helm dependency build "$DIR/charts/learn-cafe" >/dev/null
  helm --kube-context "kind-$CLUSTER" install cafe "$DIR/charts/learn-cafe" --namespace cafe-dev \
    --create-namespace --values "$DIR/charts/learn-cafe/values-dev.yaml" --wait --timeout 5m >/dev/null
fi

# ---- Lessons 9 and 10 start with Argo CD deploying dev and prod from Git ------------------------------------------
if [ "$LESSON" -ge 9 ]; then
  if [ -z "$REPO_URL" ]; then
    say "pushing $DIR to the practice Git server"
    push_to_git_server
  else
    say "push $DIR to $REPO_URL yourself before Argo CD can sync: git -C $DIR push --force origin main"
  fi
  if ! k get namespace argocd >/dev/null 2>&1; then
    say "installing Argo CD $ARGOCD_VERSION"
    k create namespace argocd >/dev/null
    k apply --namespace argocd --server-side --force-conflicts \
      --filename "https://raw.githubusercontent.com/argoproj/argo-cd/$ARGOCD_VERSION/manifests/install.yaml" >/dev/null
  fi
  k --namespace argocd rollout status deployment/argocd-server deployment/argocd-repo-server --timeout=300s >/dev/null
  k --namespace argocd rollout status statefulset/argocd-application-controller --timeout=300s >/dev/null
  say "creating the Argo CD Applications for dev and prod"
  k apply --filename "$DIR/apps/" >/dev/null
  if [ -z "$REPO_URL" ]; then
    for app in cafe-dev cafe-prod; do
      k --namespace argocd wait "application/$app" --for=jsonpath='{.status.health.status}'=Healthy --timeout=600s >/dev/null
    done
  fi
fi

echo "✓ Ready for Lesson $LESSON on the kind cluster $CLUSTER (kubectl context kind-$CLUSTER)."
[ "$LESSON" -lt 4 ] || echo "  Your repository: $DIR, on main at lesson-$LESSON-start."
if [ "$LESSON" -ge 7 ] && [ -z "$REPO_URL" ]; then
  echo "  Practice Git server: kubectl --namespace git-server port-forward service/git-server $GIT_SERVER_PORT:3000"
  echo "    then http://localhost:$GIT_SERVER_PORT/ (user $GIT_USER, password $GIT_PASSWORD)"
fi
if [ "$LESSON" -ge 9 ]; then
  echo "  Argo CD: kubectl --namespace argocd port-forward service/argocd-server 8443:443"
  echo "    then https://localhost:8443/ (user admin, password: argocd admin initial-password --namespace argocd)"
fi
