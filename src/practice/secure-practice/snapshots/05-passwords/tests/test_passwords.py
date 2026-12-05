import hashlib

from cafe import db
from cafe.app import app
from cafe.passwords import check_password, hash_password
from fastapi.testclient import TestClient

client = TestClient(app)


def test_a_password_is_never_stored_as_a_fast_unsalted_hash():
    stored = db.query("SELECT password_hash FROM accounts WHERE email = 'sam@example.com'")[0][0]
    assert stored != hashlib.md5(b"sunshine1").hexdigest()
    assert stored.startswith("scrypt$")


def test_the_same_password_gets_a_different_hash_each_time():
    assert hash_password("sunshine1") != hash_password("sunshine1")
    hashes = {row[0] for row in db.query("SELECT password_hash FROM accounts")}
    assert len(hashes) == 3  # Sam and Priya have the same password, but not the same hash


def test_check_password_knows_the_right_password_from_a_wrong_one():
    stored = hash_password("sunshine1")
    assert check_password("sunshine1", stored)
    assert not check_password("sunshine2", stored)


def test_login_never_says_which_part_was_wrong():
    unknown_email = client.post("/login", json={"email": "nobody@example.com", "password": "sunshine1"})
    wrong_password = client.post("/login", json={"email": "sam@example.com", "password": "latte"})
    assert unknown_email.status_code == wrong_password.status_code == 401
    assert unknown_email.json()["detail"] == wrong_password.json()["detail"] == "The email or password is wrong."
