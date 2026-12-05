#!/usr/bin/env bash
# Checks the Nginx & HTTPS Course's set-up (compose.nginx.yaml and nginx/): every Lesson's starting and end config
# passes `nginx -t`, and each end config does what its Lesson says, checked with curl.
# Usage: sample-app/scripts/nginx-test.sh   (run from anywhere; needs Docker). Leaves nginx/conf.d/ as Lesson 1 starts.
set -euo pipefail

cd "$(dirname "$0")/.."
export NGINX_HTTP_PORT="${NGINX_HTTP_PORT:-18080}" NGINX_HTTPS_PORT="${NGINX_HTTPS_PORT:-18443}"
compose() { docker compose -f compose.nginx.yaml "$@"; }
# curl from inside the Nginx container (curl 8.23.0), where Nginx is localhost:8080 and :8443, as in the Lessons.
ncurl() { compose exec -T nginx curl --silent --show-error "$@"; }
say() { printf '› %s\n' "$*"; }
fail() {
  echo "✗ $*"
  compose logs --tail 30 nginx || true
  exit 1
}
expect() { # expect <description> <actual> <pattern>: the actual output is joined onto one line first
  if printf '%s' "$2" | tr '\r\n' '  ' | grep -qE -- "$3"; then echo "  ✓ $1"; else fail "$1: wanted /$3/, got: $2"; fi
}
status() { ncurl --output /dev/null --write-out '%{http_code}' "$@"; }

had_certs=false
[ -f nginx/certs/server.crt ] && had_certs=true
cleanup() {
  cp nginx/lessons/01-what-nginx-does/start/default.conf nginx/conf.d/default.conf
  rm -f nginx/acme/.well-known/acme-challenge/test-token
  $had_certs || rm -f nginx/certs/ca.* nginx/certs/server.*
  compose down --volumes >/dev/null 2>&1 || true
}
trap cleanup EXIT

say 'make-certs: a local certificate authority and a certificate for localhost'
compose run --rm make-certs bash make-certs.sh --force >/dev/null 2>&1 || fail 'make-certs failed'
for f in ca.crt ca.key server.crt server.key server.csr; do [ -f "nginx/certs/$f" ] || fail "make-certs made no $f"; done
git check-ignore --quiet nginx/certs/server.key || fail 'nginx/certs/ is not ignored by git'

say 'docker compose -f compose.nginx.yaml up --detach --build --wait'
compose up --detach --build --wait >/dev/null 2>&1 || {
  compose ps
  fail 'the stack did not start'
}

use() { # use <number> <start|end>: put a Lesson's config in place, nginx -t, reload
  local dir
  dir="$(find nginx/lessons -mindepth 1 -maxdepth 1 -type d -name "$(printf '%02d' "$1")-*")"
  rm -f nginx/conf.d/*.conf
  cp "$dir/$2/"*.conf nginx/conf.d/
  compose exec -T nginx nginx -t >/dev/null 2>&1 || {
    compose exec -T nginx nginx -t || true
    fail "Lesson $1 $2: nginx -t failed"
  }
  compose exec -T nginx nginx -s reload >/dev/null 2>&1
  sleep 1
}

for n in 1 2 3 4 5 6 7 8 9 10; do
  say "Lesson $n: start passes nginx -t"
  use "$n" start
  echo "  ✓ nginx -t"
  say "Lesson $n: end"
  use "$n" end
  case "$n" in
    1)
      expect 'GET / says welcome' "$(ncurl http://localhost:8080/)" '^Welcome to the Learn Café$'
      expect 'one master process and two workers' "$(compose exec -T nginx ps -o args | grep -c 'nginx: \(master\|worker\)')" '^3$'
      ;;
    2)
      expect 'GET / is the home page' "$(ncurl http://localhost:8080/)" '<h1>The Learn Café</h1>'
      expect 'the style sheet is text/css' "$(ncurl -I http://localhost:8080/css/styles.css)" 'Content-Type: text/css'
      expect 'the photo is image/jpeg' "$(ncurl -I http://localhost:8080/images/latte.jpg)" 'Content-Type: image/jpeg'
      expect 'a missing page is 404' "$(status http://localhost:8080/cakes.html)" '^404$'
      expect "…with the café's own page" "$(ncurl http://localhost:8080/cakes.html)" "not on the menu"
      expect 'a folder without index.html is not listed' "$(status http://localhost:8080/downloads/)" '^403$'
      ;;
    3)
      expect '/api/menu comes from the app' "$(ncurl http://localhost:8080/api/menu)" '"id": "flat-white"'
      expect '/cafe/healthz goes to /healthz' "$(ncurl http://localhost:8080/cafe/healthz)" '"status": ?"ok"'
      expect 'the app sees the forwarded headers' \
        "$(ncurl http://localhost:8080/cafe/ >/dev/null; compose logs --no-log-prefix cafe-1 | tail -n 1)" \
        'xff=[0-9a-f.:]+ proto=http host=localhost'
      expect 'a slow answer times out with 504' "$(status 'http://localhost:8080/api/coffee-machine/brew?seconds=5')" '^504$'
      ;;
    4)
      expect '/menu moves for good to /menu.html' "$(ncurl -I http://localhost:8080/menu)" 'HTTP/1.1 301 .*Location: http://localhost:8080/menu.html'
      expect '/specials moves for now' "$(status http://localhost:8080/specials)" '^302$'
      expect '/menu/flat-white is rewritten to the API' "$(ncurl http://localhost:8080/menu/flat-white)" '"name": "Flat white"'
      expect '^~ keeps /api/logo.svg with the app' "$(ncurl http://localhost:8080/api/logo.svg)" '"status": 404'
      expect 'pictures are matched by the regular expression' "$(ncurl -I http://localhost:8080/images/logo.svg)" 'image/svg\+xml'
      ;;
    5)
      expect 'HTTP moves to HTTPS' "$(ncurl -I http://localhost:8080/menu.html)" 'Location: https://localhost:8443/menu.html'
      expect 'HTTPS works with the CA' "$(status --cacert /etc/nginx/certs/ca.crt https://localhost:8443/)" '^200$'
      expect 'without the CA, curl refuses' "$(ncurl https://localhost:8443/ 2>&1 || true)" 'certificate'
      expect 'TLS 1.1 is refused' "$(ncurl --cacert /etc/nginx/certs/ca.crt --tlsv1.1 --tls-max 1.1 https://localhost:8443/ 2>&1 || true)" '(alert|error|unsupported)'
      expect 'TLS 1.3 is used' "$(ncurl --cacert /etc/nginx/certs/ca.crt -v -o /dev/null https://localhost:8443/ 2>&1)" 'TLSv1.3'
      ;;
    6)
      echo 'a-practice-token.a-practice-key-thumbprint' >nginx/acme/.well-known/acme-challenge/test-token
      expect 'the HTTP-01 token is served over plain HTTP' \
        "$(ncurl http://localhost:8080/.well-known/acme-challenge/test-token)" '^a-practice-token\.a-practice-key-thumbprint$'
      expect 'everything else still moves to HTTPS' "$(status http://localhost:8080/)" '^301$'
      expect 'HSTS is sent' "$(ncurl -I --cacert /etc/nginx/certs/ca.crt https://localhost:8443/)" 'strict-transport-security: max-age=300'
      ;;
    7)
      seen="$(for _ in 1 2 3 4; do ncurl --cacert /etc/nginx/certs/ca.crt https://localhost:8443/cafe/ | grep served_by; done)"
      expect 'requests take turns: cafe-1' "$seen" 'cafe-1'
      expect 'requests take turns: cafe-2' "$seen" 'cafe-2'
      compose stop cafe-2 >/dev/null 2>&1
      seen="$(for _ in 1 2 3 4; do ncurl --fail --cacert /etc/nginx/certs/ca.crt https://localhost:8443/cafe/ || true; done)"
      expect 'with cafe-2 stopped, every request still works, on cafe-1' "$(printf '%s\n' "$seen" | grep -c '"served_by":"cafe-1"')" '^4$'
      compose start cafe-2 >/dev/null 2>&1
      ;;
    8)
      first="$(ncurl -I --cacert /etc/nginx/certs/ca.crt https://localhost:8443/api/menu)"
      expect 'the first menu request is a MISS' "$first" 'x-cache-status: MISS'
      expect 'the second is a HIT' "$(ncurl -I --cacert /etc/nginx/certs/ca.crt https://localhost:8443/api/menu)" 'x-cache-status: HIT'
      expect 'orders are never cached' "$(ncurl -I --cacert /etc/nginx/certs/ca.crt https://localhost:8443/api/orders)" '^HTTP/2 200'
      expect "…so they've no X-Cache-Status HIT" "$(ncurl -I --cacert /etc/nginx/certs/ca.crt https://localhost:8443/api/orders | grep -i x-cache-status || echo none)" '(none|BYPASS|MISS)'
      expect 'pictures may be kept 7 days' "$(ncurl -I --cacert /etc/nginx/certs/ca.crt https://localhost:8443/images/latte.jpg)" 'cache-control: max-age=604800'
      expect 'JSON is gzipped' "$(ncurl -I --compressed --cacert /etc/nginx/certs/ca.crt https://localhost:8443/api/menu)" 'content-encoding: gzip'
      ;;
    9)
      codes="$(for _ in $(seq 1 10); do ncurl --cacert /etc/nginx/certs/ca.crt -o /dev/null -w '%{http_code}\n' https://localhost:8443/api/orders; done | sort | uniq -c | tr '\n' ' ')"
      expect 'a burst of 10 gets some 200s' "$codes" ' 200'
      expect '…and some 429s' "$codes" ' 429'
      headers="$(ncurl -I --cacert /etc/nginx/certs/ca.crt https://localhost:8443/)"
      expect 'Content-Security-Policy' "$headers" "content-security-policy: default-src 'self'"
      expect 'X-Content-Type-Options' "$headers" 'x-content-type-options: nosniff'
      expect 'Referrer-Policy' "$headers" 'referrer-policy: strict-origin-when-cross-origin'
      expect 'no Nginx version' "$headers" 'server: nginx'
      if printf '%s' "$headers" | grep -q 'server: nginx/'; then fail 'the Server header shows the version'; fi
      expect 'a big photo is refused with 413' \
        "$(compose exec -T nginx sh -c 'head -c 20000 /dev/zero >/tmp/big.jpg; curl -s -o /dev/null -w "%{http_code}" --cacert /etc/nginx/certs/ca.crt -F message=hello -F photo=@/tmp/big.jpg https://localhost:8443/api/feedback')" '^413$'
      ;;
    10)
      ncurl --cacert /etc/nginx/certs/ca.crt -o /dev/null https://localhost:8443/cafe/healthz
      expect 'the access log has the request time' "$(compose logs --no-log-prefix nginx | grep 'GET /cafe/healthz' | tail -n 1)" 'rt=[0-9]+\.[0-9]{3} ua="[0-9.]+:8000"'
      expect 'a slow app gives 504' "$(status --cacert /etc/nginx/certs/ca.crt 'https://localhost:8443/api/coffee-machine/brew?seconds=5')" '^504$'
      # Nothing listening on the app's port: connection refused, 502. (cafe-1:8001 is a typo for 8000.)
      sed 's#server cafe-1:8000#server cafe-1:8001#; s#server cafe-2:8000#server cafe-2:8001#' \
        nginx/lessons/10-logs-troubleshooting/end/default.conf >nginx/conf.d/default.conf
      compose exec -T nginx nginx -s reload >/dev/null 2>&1
      sleep 1
      expect 'connection refused gives 502' "$(status --cacert /etc/nginx/certs/ca.crt https://localhost:8443/api/menu?x=1)" '^502$'
      expect "…with the café's own page" "$(ncurl --cacert /etc/nginx/certs/ca.crt https://localhost:8443/api/orders)" 'The kitchen is busy'
      use 10 end
      # Both copies stopped: their addresses stop answering, so it's a timeout (504) or unreachable (502).
      compose stop cafe-1 cafe-2 >/dev/null 2>&1
      expect 'no app at all gives 502 or 504' "$(status --cacert /etc/nginx/certs/ca.crt https://localhost:8443/api/menu?x=2)" '^50[24]$'
      compose start cafe-1 cafe-2 >/dev/null 2>&1
      ;;
  esac
done

say 'scripts/nginx-lesson.sh puts a starting point in place with one command'
scripts/nginx-lesson.sh 4 >/dev/null 2>&1 || fail 'scripts/nginx-lesson.sh 4 failed'
cmp -s nginx/conf.d/default.conf nginx/lessons/04-location-blocks-routing/start/default.conf || fail 'Lesson 4 start not in place'
echo '  ✓ Lesson 4 start'
echo '✓ every Lesson config passes nginx -t and does what its Lesson says'
