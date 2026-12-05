#!/usr/bin/env bash
# Put a Nginx & HTTPS Lesson's config in place and (re)start Nginx and the café with it.
#   scripts/nginx-lesson.sh 3            Lesson 3's starting point: where the Lesson begins
#   scripts/nginx-lesson.sh 3 end        Lesson 3's end point: the finished config, to compare with yours
#   scripts/nginx-lesson.sh stop         stop Nginx and the café
#
# It copies nginx/lessons/<number>-<slug>/<start|end>/*.conf over nginx/conf.d/ (your config: copy it somewhere
# first if you want to keep it), makes the certificates if the config needs them and they aren't there yet, starts
# everything with `docker compose -f compose.nginx.yaml up --detach --build --wait`, then checks the config with
# `nginx -t` and loads it with `nginx -s reload`. Run it from anywhere; it needs Docker.
set -euo pipefail

cd "$(dirname "$0")/.."
compose() { docker compose -f compose.nginx.yaml "$@"; }
say() { printf '› %s\n' "$*"; }

usage() {
  sed -n '2,5p' "$0" | sed 's/^# \{0,1\}//'
  exit 2
}

[ $# -ge 1 ] || usage
if [ "$1" = stop ]; then
  say 'docker compose -f compose.nginx.yaml down'
  compose down
  exit 0
fi

case "$1" in
  [1-9] | 10) number="$(printf '%02d' "$1")" ;;
  *) usage ;;
esac
point="${2:-start}"
case "$point" in start | end) ;; *) usage ;; esac

lesson="$(find nginx/lessons -mindepth 1 -maxdepth 1 -type d -name "$number-*" | head -n 1)"
[ -n "$lesson" ] || { echo "No Lesson $1 in nginx/lessons/" >&2; exit 1; }

say "Lesson $1, $point: $lesson/$point/ → nginx/conf.d/"
rm -f nginx/conf.d/*.conf
cp "$lesson/$point/"*.conf nginx/conf.d/

if grep -q ssl_certificate nginx/conf.d/*.conf && [ ! -f nginx/certs/server.crt ]; then
  say 'docker compose -f compose.nginx.yaml run --rm make-certs'
  compose run --rm make-certs
fi

say 'docker compose -f compose.nginx.yaml up --detach --build --wait'
compose up --detach --build --wait
# Both copies of the café run in every Lesson; a Lesson that stopped one gets it back.
compose start cafe-1 cafe-2 >/dev/null
say 'docker compose -f compose.nginx.yaml exec nginx nginx -t'
compose exec nginx nginx -t
say 'docker compose -f compose.nginx.yaml exec nginx nginx -s reload'
compose exec nginx nginx -s reload
say "Ready: http://localhost:${NGINX_HTTP_PORT:-8080}/"
