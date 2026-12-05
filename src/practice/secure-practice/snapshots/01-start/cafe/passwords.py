"""Storing passwords. The database never keeps a password itself, only a hash of it: a fingerprint that's quick to
work out from the password, but that can't be turned back into the password."""

import hashlib


def hash_password(password: str) -> str:
    return hashlib.md5(password.encode()).hexdigest()


def check_password(password: str, stored_hash: str) -> bool:
    return hash_password(password) == stored_hash
