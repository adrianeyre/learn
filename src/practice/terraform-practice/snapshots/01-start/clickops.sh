#!/usr/bin/env bash
# The café's menu page, set up the old way: one command after another, run by hand.
# This is the "imperative" way: it says HOW, step by step. Compare it with main.tf.
set -e
docker pull nginx:1.31.0-alpine
docker create --name cafe-menu --publish 8080:80 nginx:1.31.0-alpine
docker cp site/index.html cafe-menu:/usr/share/nginx/html/index.html
docker start cafe-menu
