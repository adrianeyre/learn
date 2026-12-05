# Learn Café ordering API (secure coding practice)

The Learn Café's ordering API, written in Python with [FastAPI](https://fastapi.tiangolo.com/). It has security
weaknesses **on purpose**, one for each Lesson of the Secure Coding Course.

**Only ever attack your own local copy.** The server only listens on 127.0.0.1, so only your own computer can
reach it. Never try these techniques on a system you don't own, or haven't been given written permission to test.

```sh
export CAFE_SECRET_KEY="$(python -c 'import secrets; print(secrets.token_hex(32))')"   # the key that signs tokens
python -m cafe serve        # serves the API on http://127.0.0.1:8000 (Ctrl+C stops it)
curl http://127.0.0.1:8000/menu
python -m pytest
pip-audit -r requirements.txt
```

Demo accounts to log in with (`POST /login`):

| Email                | Password             | Who                      |
| -------------------- | -------------------- | ------------------------ |
| `sam@example.com`    | `sunshine1`          | Sam Okafor, a customer   |
| `priya@example.com`  | `sunshine1`          | Priya Shah, a customer   |
| `martin@example.com` | `flat-white-forever` | Martin, the café's owner |
