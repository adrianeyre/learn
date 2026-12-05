# Secure Coding practice repository

> **Only ever attack your own local copy.** Everything in this repository is for practising on your own computer.
> Trying these techniques on a system you don't own, or haven't been given written permission to test, is against
> the law in most countries (in the UK, the Computer Misuse Act 1990), even if you mean no harm. The café only
> listens on `127.0.0.1`, so nothing else on your network can reach its weaknesses.

The Secure Coding Course's Lessons use a small **Practice Repository**: the Learn Café's ordering API from the API
Design Course, in Python 3 with [FastAPI](https://fastapi.tiangolo.com/) and a `pytest` suite (PRD §10.25), with
**one security weakness planted on purpose for each Lesson**. Every Lesson goes the same way: exploit the weakness
yourself, with `curl` or a failing test, then fix it, then check the tests are green.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/secure-practice/setup.sh            # creates ./learn-secure-practice
bash learn/src/practice/secure-practice/setup.sh --force    # start again from scratch
cd learn-secure-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt                # FastAPI, uvicorn, httpx2, pytest and pip-audit, every version pinned
python -m pytest
python -m cafe serve                           # http://127.0.0.1:8000 (Ctrl+C stops it)
```

Then, in a second terminal, try `curl http://127.0.0.1:8000/menu`. From Lesson 6 on, the café needs a secret key
before it starts: `export CAFE_SECRET_KEY="$(python -c 'import secrets; print(secrets.token_hex(32))')"`.

It works on macOS, Linux and Windows (in WSL), needs Git 2.28 or newer, Python 3.12 or newer and `curl`, and never
changes your global Git settings. `python -m cafe serve --host 0.0.0.0` (or any address but `127.0.0.1`) refuses to
start, and the café turns away any request that doesn't come from this computer. Every commit has a fixed author and
date, so commit ids are the same on every computer and Lessons can quote them.

The code uses the standard library (including `sqlite3` for the menu and accounts, and `hashlib` for passwords) plus
**FastAPI**, as in API Design ([ADR 0020](../../../docs/architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md)).
`uvicorn` serves it, `httpx2` drives its test client, `pytest` runs the tests, and **`pip-audit`**, which Lesson 9
teaches, checks the pinned packages for known vulnerabilities. Everything is in memory, so stopping the server puts
the café back as it was. The demo accounts are `sam@example.com` and `priya@example.com` (customers, password
`sunshine1`) and `martin@example.com` (staff, password `flat-white-forever`).

| Lesson                                   | The weakness at `lesson-N-start`                                      | The fix at `lesson-N-done`                                          |
| ---------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------- |
| 1 Thinking Like an Attacker              | (none: you look for them)                                             | `THREATS.md`: trust boundaries and a STRIDE threat model            |
| 2 Never Trust Input                      | an order line with quantity `-10` makes a total of `-32.00`           | every field checked: bounds, lengths, allowed characters, no extras |
| 3 Injection                              | the menu search pastes `q` into its SQL, so a `UNION` reads accounts  | the search words go to SQLite as a parameter                        |
| 4 Passwords & Authentication             | unsalted MD5 hashes, and a login that says which part was wrong       | `hashlib.scrypt` with a salt, and one answer for every failed login |
| 5 Access Control                         | any logged-in customer can read anyone's order (`GET /orders/2`)      | someone else's order is a 404, like a missing one                   |
| 6 Secrets & Configuration                | the key that signs tokens is in the code, so anyone can forge a token | the key comes from `CAFE_SECRET_KEY`; no key, no start              |
| 7 Cross-Site Scripting & Output Encoding | the kitchen screen puts customers' notes into its HTML as they are    | `html.escape` on everything the page shows                          |
| 8 Rate Limits & Abuse                    | a script can guess passwords for ever                                 | 5 wrong passwords a minute for each email, then `429` + Retry-After |
| 9 Dependencies & Supply Chain            | `anyio==4.14.1`, which `pip-audit` reports 3 vulnerabilities in       | `anyio==4.16.0`                                                     |
| 10 Secure by Default                     | a new receipt endpoint forgot to ask for a login, because it's opt-in | a login everywhere except a public list, and safe headers           |

Start a Lesson with, for example, `git switch --create lesson-3 lesson-3-start`. Each `lesson-N-start` is the same
commit as `lesson-(N-1)-done` (except Lesson 10, which starts one commit later, when the receipt endpoint arrives),
and `main` is the same commit as `lesson-10-done`.

## How it's built

[`setup.sh`](setup.sh) lays each folder in [`snapshots/`](snapshots/) over the one before and commits it: `01-start`
is the café with every weakness, and every later folder holds only the files that change (plus `_remove.txt`, listing
any files to delete). [`test.sh`](test.sh) checks every exercise the Lessons rely on: the tests pass at every tag,
each Lesson's new tests fail on its starting code, each exploit works with `curl` at the start and is closed at the
end, `pip-audit` reports the old AnyIO and nothing after the upgrade, and the café refuses to listen anywhere but
`127.0.0.1`. The `pip-audit` checks ask PyPI's vulnerability database, so they need the internet;
`bash src/practice/secure-practice/test.sh --no-audit` skips them. CI runs it, with them, on Linux and macOS. The Terminal Labs in
the Course show output from this repository, so if you change a snapshot, run the Labs' commands again and update
their output.
