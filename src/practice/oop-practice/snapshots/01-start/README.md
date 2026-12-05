# Learn Café till

The till for the Learn Café, in plain Python 3. It works, and its tests pass, but everything is a
dictionary passed between loose functions. The Object-Oriented Programming Course turns it into objects,
one Lesson at a time, with the tests passing all the way.

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m pytest -q
python -m cafe latte=2 scone
python -m cafe latte gift-card --pay voucher
```
