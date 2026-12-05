#!/usr/bin/env bash
# Builds the Sample App image and checks the commands the Docker Lessons use still work.
# Usage: sample-app/scripts/smoke-test.sh [image-tag]   (run from anywhere; needs Docker)
set -euo pipefail

cd "$(dirname "$0")/.."
IMAGE="${1:-learn-cafe:smoke}"
NAME="learn-cafe-smoke-$$"
PORT="${SMOKE_PORT:-18080}"

cleanup() { docker rm --force "$NAME" >/dev/null 2>&1 || true; }
trap cleanup EXIT

echo "› docker build --tag $IMAGE ."
docker build --quiet --tag "$IMAGE" . >/dev/null

echo "› docker run --detach --publish $PORT:8000 --name $NAME $IMAGE"
docker run --detach --publish "$PORT:8000" --env GREETING="Hello from the smoke test" --name "$NAME" "$IMAGE" >/dev/null

echo "› waiting for the container to report healthy"
for _ in $(seq 1 30); do
  status="$(docker inspect --format '{{.State.Health.Status}}' "$NAME")"
  [ "$status" = healthy ] && break
  sleep 1
done
[ "$status" = healthy ] || { docker logs "$NAME"; echo "✗ container is $status"; exit 1; }

fail() { echo "✗ $1"; docker logs "$NAME"; exit 1; }
base="http://localhost:$PORT"

curl --fail --silent "$base/healthz" | grep -q '"status":"ok"' || fail "/healthz"
curl --fail --silent "$base/" | grep -q 'Hello from the smoke test' || fail "GREETING not used"
curl --fail --silent -X POST "$base/orders" -H 'Content-Type: application/json' \
  -d '{"item":"coffee","customer":"Smoke"}' | grep -q '"id":1' || fail "POST /orders"
curl --fail --silent "$base/orders" | grep -q '"customer":"Smoke"' || fail "GET /orders"

uid="$(docker exec "$NAME" id -u)"
[ "$uid" != 0 ] || fail "the container runs as root"
docker exec "$NAME" test -e /app/requirements.txt && fail "build-stage files leaked into the final image (multi-stage build broken)"
docker exec "$NAME" python -c 'import flask, gunicorn' || fail "dependencies missing from the final image"

logs="$(docker logs "$NAME" 2>&1)"
[[ "$logs" != *"[ERROR]"* ]] || fail "the container logged an error"

size="$(docker image inspect --format '{{.Size}}' "$IMAGE")"
echo "✓ healthy, serves /, /healthz and /orders, runs as uid $uid, logs no errors, image $((size / 1000000)) MB"

# The HTTP & curl Course's /api/, through gunicorn's two worker processes (they share the state file).
# Checked after the log check above, because /api/reports/today logs a traceback on purpose.
status() { curl --silent --output /dev/null --write-out '%{http_code}' "$@"; }
expect() { local want="$1"; shift; local got; got="$(status "$@")"; [ "$got" = "$want" ] || fail "$* gave $got, not $want"; }
expect 204 -X POST "$base/api/reset"
expect 200 "$base/api/menu"
curl --silent -H 'Accept: text/plain' "$base/api/menu" | grep -q 'Café au lait            £3.10' || fail "menu as text/plain"
expect 406 -H 'Accept: image/png' "$base/api/menu"
etag="$(curl --silent --output /dev/null --write-out '%header{etag}' "$base/api/menu")"
expect 304 -H "If-None-Match: $etag" "$base/api/menu"
expect 301 "$base/api/coffee-menu"
expect 302 "$base/api/special"
expect 201 -L -H 'Content-Type: application/json' -d '{"item":"tea","customer":"Smoke"}' "$base/api/checkout"
expect 201 -L -H 'Content-Type: application/json' -d '{"item":"tea","customer":"Smoke"}' "$base/api/order"
expect 415 -d '{"item":"tea","customer":"Smoke"}' "$base/api/orders"
expect 422 -H 'Content-Type: application/json' -d '{"item":"pizza","customer":"Smoke"}' "$base/api/orders"
for i in 1 2 3 4; do expect 201 -H 'Content-Type: application/json' -d '{"item":"tea","customer":"Smoke"}' "$base/api/orders"; done
curl --silent "$base/api/orders" | grep -q '"id": 6' || fail "workers don't share the API's orders"
expect 200 -X PUT -H 'Content-Type: application/json' -d '{"item":"tea","quantity":2,"customer":"Smoke"}' "$base/api/orders/1"
expect 200 -X PATCH -H 'Content-Type: application/json' -d '{"status":"ready"}' "$base/api/orders/2"
expect 409 -X DELETE "$base/api/orders/2"
expect 204 -X DELETE "$base/api/orders/3"
expect 404 -X DELETE "$base/api/orders/3"
expect 405 -X DELETE "$base/api/menu"
expect 500 "$base/api/reports/today"
jar="$(mktemp)"
expect 200 -c "$jar" -H 'Content-Type: application/json' -d '{"member":"sam","pin":"1234"}' "$base/api/loyalty/sign-in"
expect 200 -b "$jar" "$base/api/basket"
expect 204 -b "$jar" -c "$jar" -X POST "$base/api/loyalty/sign-out"
expect 401 -b "$jar" "$base/api/basket"
rm -f "$jar"
curl --silent -i -H 'Origin: http://localhost:3000' "$base/api/menu" | grep -qi '^Access-Control-Allow-Origin: http://localhost:3000' \
  || fail "CORS for the default allowed origin"
expect 401 "$base/api/partner/orders"
expect 200 -H 'X-API-Key: partner-key-123' "$base/api/partner/orders"
expect 403 -u barista:espresso "$base/api/staff/takings"
expect 200 -u manager:flat-white "$base/api/staff/takings"
expect 200 -H 'Authorization: Bearer kitchen-token-456' "$base/api/kitchen/queue"
for want in 503 503 200; do expect "$want" "$base/api/coffee-machine?client=smoke"; done
echo "✓ /api/ answers with every method, redirect and status the HTTP & curl Labs use"

# The Writing a Dockerfile Lesson's single-stage version must keep working too.
SIMPLE="${IMAGE%%:*}:simple-smoke"
echo "› docker build --file Dockerfile.simple --tag $SIMPLE ."
docker build --quiet --file Dockerfile.simple --tag "$SIMPLE" . >/dev/null
out="$(docker run --rm "$SIMPLE" python -c "import app.main; print(app.main.create_app().name)")"
[ "$out" = app.main ] || fail "Dockerfile.simple image cannot load the app"
[ "$(docker run --rm "$SIMPLE" id -u)" != 0 ] || fail "Dockerfile.simple runs as root"
docker image rm "$SIMPLE" >/dev/null
echo "✓ Dockerfile.simple builds and runs the app as a non-root user"
