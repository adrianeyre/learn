"""Sign-in tokens. POST /login gives you a token such as "C42.5f2c…": your account id, a dot, and a signature. The
signature is an HMAC of the account id made with the café's secret key, so only someone who knows the key can make
one, and the API can trust a token it gets back.

The key is a secret, so it never goes in the code (or in git, where it would stay in the history for ever). It comes
from the CAFE_SECRET_KEY environment variable instead. Make one with:

    python -c "import secrets; print(secrets.token_hex(32))"
"""

import hashlib
import hmac
import os


class MissingSecretKey(Exception):
    pass


def secret_key() -> bytes:
    key = os.environ.get("CAFE_SECRET_KEY", "")
    if len(key) < 32:
        # Fail safe: with no proper key, refuse to make or check any token, rather than fall back to a guessable one.
        raise MissingSecretKey(
            "CAFE_SECRET_KEY isn't set, or is shorter than 32 characters. Make one with\n"
            '  python -c "import secrets; print(secrets.token_hex(32))"\n'
            "and set it with: export CAFE_SECRET_KEY=<the key>"
        )
    return key.encode()


def sign(account_id: str) -> str:
    signature = hmac.new(secret_key(), account_id.encode(), hashlib.sha256).hexdigest()
    return f"{account_id}.{signature}"


def verify(token: str) -> str | None:
    """The account id in a token, or None if the signature doesn't match."""
    account_id, _, _ = token.rpartition(".")
    if account_id and hmac.compare_digest(token, sign(account_id)):
        return account_id
    return None
