#!/bin/sh
# Makes the café's certificates with openssl. `docker compose up` runs it (the certs service) the
# first time the café starts; delete the .crt and .key files here to make new ones.
#
#   learn-cafe-ca.crt          the café's own certificate authority (CA). It signs itself: nobody else vouches for it
#   learn-cafe.test.crt        the certificate the proxy shows, signed by the café's CA
#   learn-cafe.test-chain.crt  both together, the chain the proxy sends: the certificate, then the CA
set -eu
cd "$(dirname "$0")"
[ -f learn-cafe.test-chain.crt ] && exit 0

# 1. The CA: a key, and a certificate for that key signed by the same key (self-signed).
openssl req -x509 -newkey rsa:2048 -nodes -days 3650 \
  -keyout learn-cafe-ca.key -out learn-cafe-ca.crt \
  -subj "/O=Learn Cafe/CN=Learn Cafe Practice CA" 2>/dev/null

# 2. The café's key, and a certificate signing request (CSR) for its names.
openssl req -newkey rsa:2048 -nodes \
  -keyout learn-cafe.test.key -out learn-cafe.test.csr \
  -subj "/O=Learn Cafe/CN=learn-cafe.test" 2>/dev/null

# 3. The CA signs it, for one year, for these names (Subject Alternative Names).
printf '%s\n' "subjectAltName=DNS:learn-cafe.test,DNS:www.learn-cafe.test,DNS:localhost,IP:127.0.0.1" \
  "basicConstraints=CA:FALSE" "extendedKeyUsage=serverAuth" >learn-cafe.test.ext
openssl x509 -req -in learn-cafe.test.csr -days 365 \
  -CA learn-cafe-ca.crt -CAkey learn-cafe-ca.key -CAcreateserial \
  -extfile learn-cafe.test.ext -out learn-cafe.test.crt 2>/dev/null

cat learn-cafe.test.crt learn-cafe-ca.crt >learn-cafe.test-chain.crt
rm -f learn-cafe.test.csr learn-cafe.test.ext learn-cafe-ca.srl
# nginx reads the key as another user; this is a practice key, never used for anything real.
chmod 644 ./*.key
echo "Made the café's certificates in certs/"
