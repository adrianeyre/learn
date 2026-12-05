# Ask the Café

The Learn Café's assistant: it answers customers' questions about the menu and turns their messages into orders.
You build it up, one Lesson at a time, in the **Building with LLMs** Course.

It talks to the **Practice Model** (`practice_model/`): a small, scripted stand-in for a Large Language Model that
gives the same answer every run, for free and offline. You don't need an account, an API key or the internet for
any Lesson.

## Set up

You need Python 3.12 or newer. On Windows, use WSL and run everything inside it.

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python -m pytest -q
python -m cafe menu
```

Start a Lesson from its tag, such as `git switch --create lesson-1 lesson-1-start`. Every Lesson has a
`lesson-N-start` and a `lesson-N-done` tag, so you can take them in any order.

## What's here

| Path               | What it is                                                                                     |
| ------------------ | ---------------------------------------------------------------------------------------------- |
| `cafe/menu.py`     | the menu: what we sell, its price in pence, its allergens and whether it's vegan                |
| `cafe/__main__.py` | the command line: `python -m cafe menu` now, more commands as the Lessons add them               |
| `practice_model/`  | the Practice Model, and its own [README](practice_model/README.md)                              |
| `model_responses/` | the answers the Practice Model replays for the prompts the Lessons use                          |
| `tests/`           | `pytest` tests                                                                                  |

## Libraries

The assistant and the Practice Model use only Python's **standard library**: `json` for the requests and replies,
`urllib` to call a real model if you choose to, and `dataclasses`, `random` and `time`. `requirements.txt`
installs one developer tool, `pytest`, which runs the tests, with every version pinned so everyone sees the same
output. There's no vendor's SDK, so nothing ties the code to one provider.

## Using a real model instead (optional)

Set `LEARN_MODEL_URL` (and `LEARN_MODEL_NAME`, and `LEARN_MODEL_KEY` for a hosted provider) to point the same code at
any OpenAI-compatible chat endpoint, such as a local model run with Ollama. It's never needed for a Lesson. A hosted
provider may cost money, and a real model's answers will differ from the Terminal Labs.
[`practice_model/README.md`](practice_model/README.md) shows how.
