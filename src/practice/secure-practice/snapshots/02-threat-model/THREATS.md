# Threat model: the Learn Café ordering API

A threat model is a list of what could go wrong, written down before an attacker finds it. This one asks four
questions: what are we building, what can go wrong, what will we do about it, and did we do a good enough job?

## Ethics first

Only ever attack your own local copy of this café. Trying these techniques on a system you don't own, or haven't
been given written permission to test, is against the law in most countries (in the UK, the Computer Misuse Act
1990), even if you mean no harm. If you find a weakness in someone else's system, tell its owner privately and
don't use it.

## What are we building?

The till, the café's app and the kitchen screen talk to the API. The API keeps the menu and accounts in a database,
and the orders in memory. It runs on code other people wrote: FastAPI and the packages in `requirements.txt`.

A **trust boundary** is a line where data comes from somewhere we don't control. Everything that crosses one must be
checked.

| #   | Trust boundary                    | What crosses it                                          |
| --- | --------------------------------- | -------------------------------------------------------- |
| B1  | Customer's app or browser → API   | logins, tokens, orders, notes, search words, order ids   |
| B2  | API → database                    | SQL queries built from what came in at B1                |
| B3  | API → kitchen screen (a browser)  | a web page showing customers' notes to the staff         |
| B4  | Packages from PyPI → our code     | other people's code, running with all our permissions    |
| B5  | Our code and git history → anyone | everything in the repository, including any secret in it |

## What can go wrong? (STRIDE)

STRIDE is six kinds of threat: **S**poofing (pretending to be someone else), **T**ampering (changing data you
shouldn't), **R**epudiation (doing something and denying it), **I**nformation disclosure (seeing what you shouldn't),
**D**enial of service (stopping others using it) and **E**levation of privilege (doing more than you're allowed).

| Threat                                                                   | STRIDE | Boundary | Lesson |
| ------------------------------------------------------------------------ | ------ | -------- | ------ |
| An order with a negative quantity makes a negative total: a free refund  | T      | B1       | 2      |
| A search word that is really SQL reads the accounts table                | I, E   | B1, B2   | 3      |
| Stolen password hashes are quick to crack; login says which part's wrong | S, I   | B1, B2   | 4      |
| A customer reads someone else's order by changing the id in the URL      | I      | B1       | 5      |
| The token signing key is in the code, so anyone can make a token         | S, E   | B5       | 6      |
| A note containing a script runs in the kitchen screen's browser          | T, E   | B3       | 7      |
| A script guesses passwords forever                                       | S, D   | B1       | 8      |
| A package we depend on has a known vulnerability                         | any    | B4       | 9      |
| A new endpoint forgets to ask for a login, because logins are opt-in     | I, E   | B1       | 10     |
| Nobody can tell who placed or changed an order (no audit log)            | R      | B1       | -      |

## What will we do about it?

Each Lesson of the Secure Coding Course fixes one row, and adds a test so it stays fixed. The last row is left for
you: what would you log, and where?

## Did we do a good enough job?

Look at this table again whenever the API changes: a new endpoint, a new field, a new package or a new kind of user
can each add a row.
