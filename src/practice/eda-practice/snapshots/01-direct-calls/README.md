# The Learn Café

A small café in Python, used by the Event-Driven Architecture Course. Its parts are the till, the kitchen, the stock
room and the loyalty scheme.

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m pytest
python -m cafe order latte scone --customer Ali
```
