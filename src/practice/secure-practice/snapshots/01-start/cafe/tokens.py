"""Sign-in tokens. POST /login gives you a token such as "C42.5f2c…": your account id, a dot, and a signature. The
signature is an HMAC of the account id made with the café's secret key, so only someone who knows the key can make
one, and the API can trust a token it gets back."""

import hashlib
import hmac

SECRET_KEY = "learn-cafe-secret-2026"


def sign(account_id: str) -> str:
    signature = hmac.new(SECRET_KEY.encode(), account_id.encode(), hashlib.sha256).hexdigest()
    return f"{account_id}.{signature}"


def verify(token: str) -> str | None:
    """The account id in a token, or None if the signature doesn't match."""
    account_id, _, _ = token.rpartition(".")
    if account_id and hmac.compare_digest(token, sign(account_id)):
        return account_id
    return None
