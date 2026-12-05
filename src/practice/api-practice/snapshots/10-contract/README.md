# Learn Café ordering API

The Learn Café's ordering API. The till, the kitchen screen and the delivery app all use it to read the menu and
place orders. It's written in Python with [FastAPI](https://fastapi.tiangolo.com/).

```sh
python -m cafe serve        # serves the API on http://127.0.0.1:8000 (Ctrl+C stops it)
curl http://127.0.0.1:8000/v2/menu
python -m cafe openapi     # prints the OpenAPI document; contract/openapi.json is the published one
python -m pytest
```
