"""Storing passwords. The database never keeps a password itself, only a hash of it: a fingerprint that can't be
turned back into the password.

The hash is scrypt, from Python's standard library. It's slow on purpose (about a twentieth of a second), so an
attacker with a stolen copy of the database can only try a few guesses a second instead of billions. Each password
also gets its own random salt, mixed in before hashing, so two people with the same password get different hashes,
and a list of hashes worked out in advance is no use.

A stored hash looks like scrypt$16384$8$1$<salt>$<hash>: the settings are kept with it, so they can be made
stronger later without breaking the passwords already stored."""

import hashlib
import hmac
import secrets

N, R, P = 2**14, 8, 1  # how much work and memory each hash takes


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.scrypt(password.encode(), salt=salt, n=N, r=R, p=P)
    return f"scrypt${N}${R}${P}${salt.hex()}${digest.hex()}"


def check_password(password: str, stored_hash: str) -> bool:
    try:
        name, n, r, p, salt, digest = stored_hash.split("$")
    except ValueError:
        return False
    if name != "scrypt":
        return False
    candidate = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt), n=int(n), r=int(r), p=int(p))
    return hmac.compare_digest(candidate, bytes.fromhex(digest))  # takes the same time however much matches
