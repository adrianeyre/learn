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

## On a real broker (Lesson 11)

The same café can run with Kafka carrying its events, each part in its own container. It needs Docker with Compose:

```sh
docker compose up --detach --wait
docker compose run --rm till order latte --customer Ali
docker compose logs kitchen
docker compose down --volumes
```
