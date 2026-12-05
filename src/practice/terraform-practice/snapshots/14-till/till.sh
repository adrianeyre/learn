#!/usr/bin/env bash
# Before the café used Terraform, someone set up the till by hand, with docker run. This does the same,
# so Lesson 11 has something to bring under Terraform's care with an import block.
set -euo pipefail
docker run --detach --name cafe-till --network cafe-net nginx:1.31.0-alpine >/dev/null
docker inspect --format '{{.Id}}' cafe-till >till.id
echo "✓ Made the till by hand: cafe-till, with the id in till.id"
