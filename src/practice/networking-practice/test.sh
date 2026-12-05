#!/usr/bin/env bash
# Tests src/practice/networking-practice/setup.sh: builds the café from scratch, starts it in Docker Compose and checks every
# exercise the Networking for Developers Lessons rely on, then removes it again.
# Usage: bash src/practice/networking-practice/test.sh   (needs Git and Docker with Compose; CI runs it on Linux, which is
# also what Windows Learners use in WSL). It uses its own Compose project name, but the café's host ports
# (8080, 8443, 8053) and subnets must be free, so stop your own café first: docker compose down.
set -euo pipefail
# grep -q stops reading at the first match, so whatever feeds it can die of a broken pipe and fail the pipeline under pipefail.
quiet_grep() { grep "$@" >/dev/null; }

SCRIPT="$(cd "$(dirname "$0")" && pwd)/setup.sh"
WORK="$(mktemp -d)"
export COMPOSE_PROJECT_NAME="learn-cafe-test-$$"
cleanup() {
  docker compose --project-name "$COMPOSE_PROJECT_NAME" down --volumes --remove-orphans >/dev/null 2>&1 || true
  rm -rf "$WORK"
}
trap cleanup EXIT
cd "$WORK"
pass() { echo "✓ $1"; }
fail() {
  echo "✗ $1"
  exit 1
}
compose() { docker compose --progress quiet "$@"; }
tool() { compose exec -T toolbox "$@"; }
# at TAG — moves to TAG and recreates every container, exactly as the README tells Learners to.
at() {
  git switch --quiet --discard-changes --detach "$1"
  compose up --detach --wait --force-recreate --remove-orphans >/dev/null 2>&1 || fail "the café didn't start at $1"
}
# nc_z [-u] HOST PORT — what nc -zv says about a port (nc fails when the port is closed; that's fine here).
nc_z() { tool nc -zv -w 2 "$@" 2>&1 || true; }
# proxy_logged PATTERN — whether nginx has logged a line matching PATTERN since its container started.
proxy_logged() {
  compose logs --no-log-prefix proxy >"$WORK/proxy.log" 2>&1
  grep -q "$1" "$WORK/proxy.log"
}
# served_by URL — which menu instance answered.
served_by() { tool curl -s -o /dev/null -w '%header{x-served-by}\n' "$1"; }
# while_busy — asks for the menu twice while a slow request keeps one instance busy. Prints who answered
# the two quick requests, then who answered the slow one.
while_busy() {
  tool sh -c 'curl -s -o /tmp/slow -w "%header{x-served-by}" http://learn-cafe.test/menu/slow >/tmp/slow-by & sleep 1
    for _ in 1 2; do curl -s -o /dev/null -w "%header{x-served-by} " http://learn-cafe.test/menu/; done; wait; cat /tmp/slow-by'
}

docker compose version >/dev/null 2>&1 || fail "Docker with Compose is needed"

# ---- the repository ------------------------------------------------------------------------------
bash "$SCRIPT" --help | quiet_grep -- "--lesson 7" || fail "--help should explain --lesson"
if bash "$SCRIPT" --lesson 11 x >/dev/null 2>&1; then fail "--lesson 11 should be refused"; fi
bash "$SCRIPT" >/dev/null
cd learn-networking-practice
[ "$(git status --porcelain)" = "" ] || fail "working tree is not clean"
[ "$(git branch --show-current)" = main ] || fail "not on main"
for n in 1 2 3 4 5 6 7 8 9 10; do
  git rev-parse --verify --quiet "lesson-$n-start" >/dev/null || fail "tag lesson-$n-start is missing"
done
for n in 7 8 9 10; do
  git rev-parse --verify --quiet "lesson-$n-done" >/dev/null || fail "tag lesson-$n-done is missing"
done
[ "$(git rev-parse main)" = "$(git rev-parse lesson-10-done)" ] || fail "main should end at lesson-10-done"
first="$(git rev-list --max-parents=0 main)"
[ "$(git log -1 --date=format:%Y-%m-%dT%H:%M --format='%an <%ae> %ad' "$first")" = "Learn Practice <practice@learn.invalid> 2026-12-03T09:01" ] \
  || fail "first commit has the wrong author or date"
while read -r image; do
  echo "$image" | grep -Eq ':(v?[0-9]+\.[0-9]+(\.[0-9]+)?)(-[a-z]+)*$' || fail "image $image is not pinned to an exact version"
done < <(sed -n 's/^ *image: //p' compose.yaml)
pass "tags, fixed authors and dates, and pinned images"

# ---- one command reaches a Lesson's starting point, with the café running ---------------------------
cd "$WORK"
bash "$SCRIPT" --force --lesson 1 >/dev/null 2>&1 || fail "--force --lesson 1 should start the café"
cd learn-networking-practice
[ "$(git rev-parse HEAD)" = "$(git rev-parse lesson-1-start)" ] || fail "--lesson 1 should check out lesson-1-start"
for service in proxy menu-1 menu-2 orders stock dns toolbox; do
  [ -n "$(compose ps --status running --quiet "$service")" ] || fail "$service is not running"
done
[ -f certs/learn-cafe.test-chain.crt ] || fail "the certificates were not made"
[ "$(git status --porcelain)" = "" ] || fail "the certificates should be ignored by Git"
[ "$(curl -s http://localhost:8080/)" = "Welcome to the Learn Café. Try /menu/" ] || fail "the proxy should welcome you on 8080"
pass "setup.sh --lesson 1 builds the repository and starts every service"

# Lessons 1 and 2: hosts and addresses.
tool ip -4 -o addr show | quiet_grep "inet 172.30.80.100/24" || fail "the toolbox should be 172.30.80.100/24"
tool ip -4 -o addr show | quiet_grep "inet 172.30.81.100/24" || fail "the toolbox should be on the kitchen network"
tool ping -c 1 -W 2 menu-1 | quiet_grep "1 received" || fail "ping menu-1 should work"
tool getent hosts orders | quiet_grep "^172.30.80.20 " || fail "orders should be 172.30.80.20"
pass "the toolbox, ping and the café's addresses"

# Lesson 3: listening ports with ss, and testing ports with nc.
listening="$(compose run --rm --no-deps proxy-tools ss -ltn 2>/dev/null)"
echo "$listening" | quiet_grep "0.0.0.0:80 " || fail "the proxy should listen on port 80 ($listening)"
echo "$listening" | quiet_grep "0.0.0.0:443 " || fail "the proxy should listen on port 443"
nc_z orders 8002 | quiet_grep "succeeded" || fail "nc should reach orders on 8002"
nc_z orders 8001 | quiet_grep "Connection refused" || fail "nothing should listen on orders:8001"
nc_z -u dns 53 | quiet_grep "succeeded" || fail "nc -u should reach the DNS server on UDP 53"
pass "ss lists the proxy's listening ports; nc tests TCP and UDP ports"

# Lesson 4: DNS records, TTLs and /etc/hosts.
[ "$(tool dig +short learn-cafe.test)" = "172.30.80.10" ] || fail "A learn-cafe.test"
[ "$(tool dig +short AAAA ipv6.learn-cafe.test)" = "fd00:cafe::10" ] || fail "AAAA ipv6.learn-cafe.test"
[ "$(tool dig +short www.learn-cafe.test)" = "$(printf 'learn-cafe.test.\n172.30.80.10')" ] || fail "CNAME www"
[ "$(tool dig +short MX learn-cafe.test)" = "10 mail.learn-cafe.test." ] || fail "MX learn-cafe.test"
tool dig +short TXT learn-cafe.test | quiet_grep '"v=spf1 mx -all"' || fail "TXT learn-cafe.test"
tool dig +noall +answer @dns learn-cafe.test | grep -Eq "^learn-cafe\.test\.[[:space:]]+60[[:space:]]+IN[[:space:]]+A" || fail "the TTL should be 60"
tool dig @dns learn-cafe.test | quiet_grep "flags: qr aa" || fail "the café's DNS server should answer with authority"
tool dig @dns nothing.learn-cafe.test | quiet_grep "status: NXDOMAIN" || fail "an unknown name should be NXDOMAIN"
if command -v dig >/dev/null; then
  [ "$(dig +short @127.0.0.1 -p 8053 learn-cafe.test)" = "172.30.80.10" ] || fail "dig on your computer should reach port 8053"
fi
tool sh -c 'echo "172.30.80.11 learn-cafe.test" >>/etc/hosts'
tool curl -s http://learn-cafe.test:8001/ | quiet_grep "^Learn Café menu (from menu-1)$" || fail "/etc/hosts should override DNS"
tool sh -c 'grep -v learn-cafe.test /etc/hosts >/tmp/hosts; cat /tmp/hosts >/etc/hosts'
pass "dig shows A, AAAA, CNAME, MX and TXT records with a 60-second TTL; /etc/hosts overrides them"

# Lesson 5: HTTP over the wire, and HTTP/2 over TLS.
out="$(curl -sv http://localhost:8080/menu/ 2>&1)"
echo "$out" | quiet_grep "^> GET /menu/ HTTP/1.1" || fail "curl -v should show the request line ($out)"
echo "$out" | quiet_grep "^< HTTP/1.1 200 OK" || fail "curl -v should show the status line"
echo "$out" | quiet_grep "^< X-Served-By: menu-" || fail "curl -v should show the response headers"
tool curl -sv --cacert /certs/learn-cafe-ca.crt https://learn-cafe.test/menu/ 2>&1 | quiet_grep "^< HTTP/2 200" || fail "HTTPS should use HTTP/2"
[ "$(tool curl -s -o /dev/null -o /dev/null -w '%{num_connects}' http://learn-cafe.test/menu/ http://learn-cafe.test/)" = 10 ] \
  || fail "curl should reuse the connection (keep-alive) for a second request"
pass "curl -v shows the raw request and response; keep-alive reuses the connection; HTTPS uses HTTP/2"

# Lesson 6: TLS, the chain of trust and the self-signed warning.
code=0
curl -s https://localhost:8443/ >/dev/null 2>&1 || code=$?
[ "$code" = 60 ] || fail "curl should refuse the self-signed certificate (exit $code, not 60)"
{ tool curl -sv https://learn-cafe.test/ 2>&1 || true; } | quiet_grep "self-signed certificate in certificate chain" || fail "curl -v should say why"
chain="$(tool openssl s_client -connect learn-cafe.test:443 -servername learn-cafe.test </dev/null 2>&1)"
echo "$chain" | quiet_grep "verify error:num=19:self-signed certificate in certificate chain" || fail "s_client should warn ($chain)"
echo "$chain" | quiet_grep "^ 0 s:O=Learn Cafe, CN=learn-cafe.test$" || fail "s_client should show the café's certificate"
echo "$chain" | quiet_grep "^ 1 s:O=Learn Cafe, CN=Learn Cafe Practice CA$" || fail "s_client should show the CA"
tool openssl s_client -connect learn-cafe.test:443 -CAfile /certs/learn-cafe-ca.crt </dev/null 2>&1 \
  | quiet_grep "Verify return code: 0 (ok)" || fail "trusting the café's CA should verify the chain"
[ "$(curl -s --cacert certs/learn-cafe-ca.crt https://localhost:8443/)" = "Welcome to the Learn Café. Try /menu/" ] \
  || fail "curl --cacert should trust the café's certificate from your computer"
openssl_out="$(tool openssl x509 -in /certs/learn-cafe.test.crt -noout -ext subjectAltName)"
echo "$openssl_out" | quiet_grep "DNS:learn-cafe.test, DNS:www.learn-cafe.test, DNS:localhost, IP Address:127.0.0.1" \
  || fail "the certificate should name learn-cafe.test, www, localhost and 127.0.0.1 ($openssl_out)"
pass "the self-signed chain warns, s_client shows it, and trusting the café's CA fixes it"

# Lesson 7: the reverse proxy routes to menu, adds forwarding headers, and gains the orders route.
at lesson-7-start
[ "$(tool curl -s -o /dev/null -w '%{http_code}' http://learn-cafe.test/orders/)" = 404 ] || fail "lesson-7-start should not route /orders/"
seen="$(tool curl -s -H 'X-Forwarded-For: 203.0.113.7' http://learn-cafe.test/menu/request)"
echo "$seen" | quiet_grep "received this request from 172.30.80.10:$" || fail "the menu should see the proxy's address ($seen)"
echo "$seen" | quiet_grep "^GET /request HTTP/1.1$" || fail "the proxy should strip /menu from the path"
echo "$seen" | quiet_grep "^Host: learn-cafe.test$" || fail "the proxy should pass the Host header on"
echo "$seen" | quiet_grep "^X-Real-IP: 172.30.80.100$" || fail "X-Real-IP should be the toolbox"
echo "$seen" | quiet_grep "^X-Forwarded-For: 203.0.113.7, 172.30.80.100$" || fail "X-Forwarded-For should add the toolbox"
direct="$(tool curl -s http://menu-1:8001/request)"
echo "$direct" | quiet_grep "received this request from 172.30.80.100:$" || fail "asked directly, menu-1 should see the toolbox"
echo "$direct" | quiet_grep "^X-Forwarded-For" && fail "asked directly, there should be no X-Forwarded-For"
grep -q "location /orders/" proxy/conf.d/cafe.conf && fail "lesson-7-start should not have the orders route yet"
git restore --source lesson-7-done -- proxy/conf.d/cafe.conf
compose exec -T proxy nginx -t >/dev/null 2>&1 || fail "nginx -t should accept the orders route"
compose exec -T proxy nginx -s reload >/dev/null 2>&1
sleep 1
tool curl -s http://learn-cafe.test/orders/ | quiet_grep "^Orders (orders):$" || fail "the orders route should work after a reload"
[ "$(tool curl -s -d item=latte http://learn-cafe.test/orders/)" = "Order 3: latte" ] || fail "POST should place order 3"
[ "$(tool curl -s -o /dev/null -w '%{http_code}' -d item=scone http://learn-cafe.test/orders/)" = 409 ] || fail "scones are out of stock"
at lesson-7-done
curl -s http://localhost:8080/orders/ | quiet_grep "^  2 croissant$" || fail "lesson-7-done should route /orders/ from your computer"
pass "the proxy routes /menu/ and (after Lesson 7) /orders/, with Host, X-Real-IP and X-Forwarded-For"

# Lesson 8: round robin, least connections, and a passive health check.
at lesson-8-start
a="$(served_by http://learn-cafe.test/menu/)"
b="$(served_by http://learn-cafe.test/menu/)"
c="$(served_by http://learn-cafe.test/menu/)"
[ "$a" != "$b" ] && [ "$a" = "$c" ] || fail "round robin should alternate ($a $b $c)"
busy="$(while_busy)"
case "$busy" in "menu-2 menu-1 menu-1" | "menu-1 menu-2 menu-2") ;; *) fail "round robin should ignore the busy server ($busy)" ;; esac
at lesson-8-done
grep -q "least_conn;" proxy/conf.d/cafe.conf || fail "lesson-8-done should use least_conn"
busy="$(while_busy)"
case "$busy" in "menu-2 menu-2 menu-1" | "menu-1 menu-1 menu-2") ;; *) fail "least_conn should avoid the busy server ($busy)" ;; esac
compose stop menu-2 >/dev/null 2>&1
for _ in 1 2 3; do
  [ "$(served_by http://learn-cafe.test/menu/)" = menu-1 ] || fail "with menu-2 stopped, menu-1 should answer every request"
done
proxy_logged "upstream server temporarily disabled" || fail "nginx should take menu-2 out"
compose start menu-2 >/dev/null 2>&1
pass "round robin alternates; least_conn avoids the busy server; a stopped server is taken out"

# Lesson 9: published ports, the internal kitchen network, and an allow/deny rule.
at lesson-9-start
for port in 8001 8002 8003; do
  if curl -s -m 2 "http://localhost:$port/" >/dev/null 2>&1; then fail "port $port should not be published"; fi
done
compose port proxy 80 | quiet_grep ":8080$" || fail "the proxy's port 80 should be published as 8080"
tool curl -s http://stock:8003/latte | quiet_grep "^40$" || fail "the toolbox, on the kitchen network, should reach stock"
if compose exec -T stock python -c "import urllib.request as u; u.urlopen('http://example.com', timeout=3)" >/dev/null 2>&1; then
  fail "the stock room, on the internal network, should not reach the internet"
fi
if compose exec -T menu-1 python -c "import urllib.request as u; u.urlopen('http://stock:8003/', timeout=2)" >/dev/null 2>&1; then
  fail "menu-1 isn't on the kitchen network, so it should not reach stock"
fi
at lesson-9-done
[ "$(tool curl -s -o /dev/null -w '%{http_code}' http://learn-cafe.test/stock/)" = 200 ] || fail "the toolbox should be allowed to /stock/"
[ "$(curl -s -o /dev/null -w '%{http_code}' http://localhost:8080/stock/)" = 403 ] || fail "your computer should be denied /stock/"
pass "only published ports are reachable; the kitchen network is internal; /stock/ allows only the toolbox"

# Lesson 10: the broken route, found step by step and fixed.
at lesson-10-start
[ "$(curl -s -o /dev/null -w '%{http_code}' http://localhost:8080/orders/)" = 502 ] || fail "lesson-10-start /orders/ should be 502"
[ "$(curl -s -o /dev/null -w '%{http_code}' http://localhost:8080/menu/)" = 200 ] || fail "lesson-10-start /menu/ should still work"
tool dig +short orders | quiet_grep "^172.30.80.20$" || fail "DNS for orders should be fine"
tool ping -c 1 -W 2 orders | quiet_grep "1 received" || fail "the route to orders should be fine"
nc_z orders 8001 | quiet_grep "Connection refused" || fail "nothing listens on orders:8001"
nc_z orders 8002 | quiet_grep "succeeded" || fail "orders listens on 8002"
proxy_logged 'connect() failed (111: Connection refused) while connecting to upstream.*upstream: "http://172.30.80.20:8001/' \
  || fail "the proxy's log should say why"
sed 's|http://orders:8001/|http://orders:8002/|' proxy/conf.d/cafe.conf >cafe.conf.new && mv cafe.conf.new proxy/conf.d/cafe.conf
compose exec -T proxy nginx -t >/dev/null 2>&1 || fail "the fixed config should pass nginx -t"
compose exec -T proxy nginx -s reload >/dev/null 2>&1
sleep 1
[ "$(curl -s -o /dev/null -w '%{http_code}' http://localhost:8080/orders/)" = 200 ] || fail "the fix should work after a reload"
[ "$(git diff lesson-10-done --stat)" = "" ] || fail "the fix should match lesson-10-done"
at lesson-10-done
[ "$(curl -s -o /dev/null -w '%{http_code}' --cacert certs/learn-cafe-ca.crt https://localhost:8443/orders/)" = 200 ] || fail "lesson-10-done /orders/ over HTTPS"
pass "the broken route gives a 502, nc finds the wrong port, and the fix works"

# Running again refuses to overwrite, unless --force (which also stops the running café).
cd "$WORK"
if bash "$SCRIPT" >/dev/null 2>&1; then fail "it should refuse to overwrite an existing folder"; fi
bash "$SCRIPT" --force >/dev/null || fail "--force should recreate the folder"
[ -z "$(docker ps --quiet --filter "label=com.docker.compose.project=$COMPOSE_PROJECT_NAME")" ] || fail "--force should stop the café that was running"
bash "$SCRIPT" "$WORK/custom place" >/dev/null || fail "a folder with a space in its name should work"
[ -d "$WORK/custom place/.git" ] || fail "custom folder not created"
pass "re-runs, --force and custom folders work"

echo "✓ all networking practice repo checks passed on $(uname -s) with $(git --version) and Docker $(docker version --format '{{.Server.Version}}')"
