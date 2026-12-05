# Building with LLMs practice repository

The Building with LLMs Course's Lessons use a small **Practice Repository**: "Ask the Café", the Learn Café's
ordering assistant, in plain Python 3 (PRD §10.52). It answers customers' questions about the menu, allergens and
opening hours, and turns messages such as "two oat flat whites and a muffin" into orders. Each Lesson makes one more
part of a model call dependable: the prompt, structured output and validation, tools, streaming, retries, cost and
evals.

It talks to the **Practice Model** (`practice_model/`, [ADR 0023](../../../docs/architectural-decision-record/0023-ai-courses-taught-with-a-deterministic-practice-model.md)):
a small, deterministic stand-in for a real model, with the same request and response shape as an OpenAI-compatible
chat API. It replays authored responses (`model_responses/cafe.json`) for the prompts these Lessons use, so it's
free, works offline and gives the same answer every run, and the Terminal Labs show its real output. For a prompt
it has no authored response for, it says so plainly. It is the same Practice Model as the How LLMs Work Course's
`learn-llm-practice`, with this Course's responses.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/llmapp-practice/setup.sh                 # creates ./learn-llmapp-practice
bash learn/src/practice/llmapp-practice/setup.sh --force         # start again from scratch
bash learn/src/practice/llmapp-practice/setup.sh --force --lesson 6   # start again, on a lesson-6 branch at lesson-6-start
cd learn-llmapp-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt               # pytest only, with every version pinned
python -m pytest -q
python -m cafe ask "What time do you open?"
git switch --create lesson-1 lesson-1-start
```

It works on macOS, Linux and Windows (in WSL), needs Git 2.28 or newer and Python 3.12 or newer, uses no network,
and never changes your global Git settings. The assistant and the Practice Model use only the standard library;
`pytest` is a pinned developer tool (PRD §10.1, [ADR 0020](../../../docs/architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md)):
`requirements.txt` pins `pytest==9.2.0` and everything it needs. No provider's library (`openai`, `anthropic`) is
installed: the assistant sends plain JSON, so nothing ties it to one vendor. Every commit has a fixed author and
date, so commit ids are the same on every computer and Lessons can quote them.

## Settings

| Environment variable                                     | What it does                                                                                                                                                                 |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PRACTICE_MODEL_DELAY=0`                                 | turns off the Practice Model's pauses (0.3s before the first token, then 0.02s a token), as the tests do                                                                     |
| `PRACTICE_MODEL_FAULTS=429,500`                          | makes the next calls fail, one fault a call: `429` (or `429:N`, retry after N seconds), `500`, `503`, `401`, `400`, `timeout`, `cut` (a stream that stops), `refusal`, `ok`  |
| `LEARN_MODEL_URL`, `LEARN_MODEL_NAME`, `LEARN_MODEL_KEY` | optional: send every call to a real OpenAI-compatible endpoint instead, such as Ollama's `http://localhost:11434/v1`; a hosted provider needs the key and **may cost money** |

With a real model, answers differ from the Terminal Labs and from run to run, and the tests and `test.sh` still use
the Practice Model. Lesson 1's last Step shows how.

## Tags

Each `lesson-N-start` is the same commit as `lesson-(N-1)-done`, except Lessons 3, 4, 9 and 10, which start one
commit later (a teammate changed the assistant in between). `main` is the same commit as `lesson-10-done`. Start a
Lesson with, for example, `git switch --create lesson-3 lesson-3-start`.

| Lesson                          | Start     | Done      | At `lesson-N-start`                                                                                                      | At `lesson-N-done`                                                                                                                                                   |
| ------------------------------- | --------- | --------- | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Your First Model Call         | `1decdc2` | `38279b4` | the menu and the Practice Model, but no model calls; `python -m cafe menu`; 15 tests                                     | `cafe/llm.py` (`complete`, `reply_text`) and `python -m cafe ask`, which sends the bare question; 17 tests                                                           |
| 2 Anatomy of a Prompt           | `38279b4` | `8663158` | the model guesses: flapjacks "usually aren't vegan", and it invents bagels                                               | `question_prompt`: an instruction, the menu, the question between `<question>` tags and a format; `ask --show-prompt`; 19 tests                                      |
| 3 System Prompts & Examples     | `a32c337` | `37b3678` | a teammate's `python -m cafe classify`, which asks with no examples and gets mixed labels; `ask` writes a poem; 19 tests | `SYSTEM_PROMPT` and `messages_for`; a polite refusal; `classify` with few-shot examples gives `order`, `menu-question`, `complaint` or `other`; 24 tests             |
| 4 Structured Output             | `fa587b8` | `2dc7d55` | a teammate's `python -m cafe order`, which asks for JSON in words and fails with `JSONDecodeError`; 25 tests             | `ORDER_SCHEMA` sent as `response_format`; the till prices the order; an unknown item is a `KeyError`; 27 tests                                                       |
| 5 Validating What Comes Back    | `2dc7d55` | `21b9e1f` | `order` trusts whatever JSON comes back                                                                                  | `cafe/validate.py`; one repair attempt showing the model its problems, then a fallback to the counter; `order --verbose`; 36 tests                                   |
| 6 Tool Calling                  | `21b9e1f` | `4f120c4` | the model guesses a flat white is £2.95                                                                                  | `cafe/tools.py`: the `menu_price` tool, the tool-call loop, and a tool error; `ask --trace`; 41 tests                                                                |
| 7 Streaming Responses           | `4f120c4` | `15e1813` | `ask` waits 2.0s for the whole answer                                                                                    | `ask --stream` shows the first words after 0.3s; `--stop-after`; a stream that stops part-way; `ask --timing`; 45 tests                                              |
| 8 Errors, Retries & Rate Limits | `15e1813` | `a6f0912` | a 429 from the model crashes `ask`                                                                                       | `cafe/retry.py`: 3 attempts, exponential backoff with full jitter, `Retry-After`, a 10s timeout, no retry for a 401 or 400, and fallbacks; `ask --timeout`; 54 tests |
| 9 Tokens, Cost & Caching        | `b1c770f` | `de5ea32` | a teammate's `python -m cafe chat` and `--usage`; the system prompt isn't first, so little is cached; 55 tests           | the system prompt first, `MAX_HISTORY` 4, `cafe/cost.py` (`python -m cafe cost`, `tokens`) and `cafe/cache.py`, a response cache for an hour; 60 tests               |
| 10 Your First Evals             | `455a9a4` | `fffa83f` | a teammate trimmed the order prompt (v2) to save tokens, and nobody checked it; 60 tests                                 | `evals/orders.json` (10 cases), `cafe/evals.py` and `python -m cafe evals [--prompt v1\|v2] [--min-score N]`: v1 scores 10/10, v2 7/10, so back to v1; 62 tests      |

## The assistant

| File                       | What it is                                                                                                              |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `cafe/menu.py`             | the menu: 10 items with prices, allergens and vegan flags (latte £3.20, flat white £3.30, flapjack £2.20, …), and hours |
| `cafe/llm.py`              | every model call: `complete`, `reply_text`; from Lesson 7, streaming; from Lesson 8, retries and the timeout            |
| `cafe/prompts.py`          | from Lesson 2: the prompts; from Lesson 3, `SYSTEM_PROMPT` and the few-shot examples; from Lesson 9, the order prompts  |
| `cafe/assistant.py`        | `ask` and `classify`                                                                                                    |
| `cafe/orders.py`           | from Lesson 4: an order from a message, priced in the till                                                              |
| `cafe/validate.py`         | from Lesson 5: checks an order against the menu                                                                         |
| `cafe/tools.py`            | from Lesson 6: the `menu_price` tool                                                                                    |
| `cafe/retry.py`            | from Lesson 8: retries with backoff and jitter                                                                          |
| `cafe/chat.py`             | from Lesson 9: a conversation, with its history                                                                         |
| `cafe/cost.py`, `cache.py` | from Lesson 9: tokens to money (example prices, not a real provider's), and a response cache in `.cafe-cache.json`      |
| `cafe/evals.py`, `evals/`  | from Lesson 10: the eval cases and the runner                                                                           |
| `cafe/__main__.py`         | `python -m cafe menu`, `ask`, `classify`, `order`, `chat`, `tokens`, `cost` and `evals`                                 |
| `practice_model/`          | the Practice Model, which never changes between tags; `python -m practice_model "QUESTION"` prints its raw response     |
| `model_responses/`         | its authored responses                                                                                                  |

`test.sh` builds the repository and checks every tag and every output the Terminal Labs show:

```sh
PYTHON=.venv/bin/python bash src/practice/llmapp-practice/test.sh
```

## Changing it

The snapshots in `snapshots/NN-*/` are layered in order (`_remove.txt` deletes files), so a change to one snapshot
changes every commit id after it. Every Lab quotes real output, so after a change, run `test.sh`, update the commit
ids here and in `test.sh`, and run each Lab's commands again to update its output.
