#!/usr/bin/env bash
# Make a local certificate authority (CA) and a certificate for localhost, signed by it, in certs/
# (Nginx & HTTPS › HTTPS with Your Own Certificate). Nothing here is ever committed.
#
#   docker compose -f compose.nginx.yaml run --rm make-certs      the easy way: openssl 3.5.9 in a container
#   bash nginx/make-certs.sh                                      or with your own OpenSSL 3 (not macOS's LibreSSL)
#   ... --force                                                   make new ones even if they already exist
#
#   certs/ca.key      the CA's private key: whoever has it can sign certificates your computer trusts
#   certs/ca.crt      the CA's certificate: give it to curl with --cacert so curl trusts what the CA signs
#   certs/server.key  the server's private key, which Nginx uses (ssl_certificate_key)
#   certs/server.csr  the certificate signing request: the server's public key and names, asking to be signed
#   certs/server.crt  the server's certificate for localhost and 127.0.0.1, signed by the CA (ssl_certificate)
#
# The CA lasts a year and the server certificate 90 days, like a Let's Encrypt one. Only ever trust this CA with
# `curl --cacert`; don't add it to your computer's or browser's trust store.
set -euo pipefail

cd "$(dirname "$0")"
mkdir -p certs
cd certs

if [ -f server.crt ] && [ "${1:-}" != --force ]; then
  echo "certs/server.crt already exists; run with --force to make new ones"
  exit 0
fi

echo "› making the certificate authority: ca.key and ca.crt"
openssl req -x509 -newkey rsa:2048 -noenc -keyout ca.key -out ca.crt -days 365 \
  -utf8 -subj "/CN=Learn Café Local CA" -quiet

echo "› making the server's key and signing request: server.key and server.csr"
openssl req -new -newkey rsa:2048 -noenc -keyout server.key -out server.csr \
  -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1" -quiet

echo "› signing the request with the CA: server.crt"
openssl x509 -req -in server.csr -CA ca.crt -CAkey ca.key -out server.crt -days 90 -copy_extensions copy

openssl verify -CAfile ca.crt server.crt

# In a container these files belong to root; give them to whoever owns the nginx/ folder, so you can delete them.
if [ "$(id -u)" = 0 ]; then
  chown "$(stat -c '%u:%g' ..)" ca.key ca.crt server.key server.csr server.crt 2>/dev/null || true
fi
