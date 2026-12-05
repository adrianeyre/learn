# How LLMs Work practice repository

The How LLMs Work Course's Lessons use a small **Practice Repository**: the Learn Café deciding whether an "Ask the
Café" assistant in its ordering app is a good idea, and learning how LLMs work first (PRD §10.51). It is where the
**Practice Model** is first built: a small, scripted stand-in for a Large Language Model in plain Python, with its own
tokeniser, next-token probabilities, seeded sampling, a context window, embeddings and an assistant whose answers
are written by hand ([ADR 0023](../../../docs/architectural-decision-record/0023-ai-courses-taught-with-a-deterministic-practice-model.md)).
The other AI Courses' Practice Repositories copy it unchanged.

It is **free and offline**: no account, API key, payment or network is needed for any Lesson, and every command
prints the same thing on every computer, every time, so the Terminal Labs show exactly what you'll see.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/llm-practice/setup.sh                  # creates ./learn-llm-practice
bash learn/src/practice/llm-practice/setup.sh --force           # start again from scratch
bash learn/src/practice/llm-practice/setup.sh --force --lesson 5  # a fresh copy at Lesson 5's starting point
cd learn-llm-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt                                 # pytest, with every version pinned
python -m pytest -q
python -m cafe ask "What's in a flat white?"
git switch --create lesson-1 lesson-1-start
```

It works on macOS, Linux and Windows (in WSL), needs Git 2.28 or newer and Python 3.12 or newer, and never changes
your global Git settings. The Practice Model and the café's code use **only the standard library** (no `tiktoken`,
no vector database, no model SDK); `pytest` is the one pinned developer tool (PRD §10.1, ADR 0020). Every commit has
a fixed author and date, so commit ids are the same on every computer.

## The commands

| Command                                | What it shows                                                              | From Lesson |
| -------------------------------------- | -------------------------------------------------------------------------- | ----------- |
| `python -m cafe ask "QUESTION"`        | The "Ask the Café" assistant's answer (`--raw` for the whole API reply)    | 1           |
| `python -m cafe info`                  | The Practice Model's model card                                            | 1           |
| `python -m cafe menu [ITEM]`           | The café's menu: prices and allergens                                      | 1           |
| `python -m cafe tokens "TEXT"`         | Text split into tokens, and counted (`--ids` for the IDs)                  | 2           |
| `python -m cafe budget`                | Whether every menu description fits in a token budget                      | 2           |
| `python -m cafe next "TEXT"`           | The probabilities for the next token                                       | 3           |
| `python -m cafe generate "PROMPT"`     | Text written one token at a time (`--temperature`, `--top-p`, `--seed`)    | 3           |
| `python -m cafe suggest "TEXT"`        | The three likeliest next words, as autocomplete                            | 3           |
| `python -m cafe context`               | A long conversation outgrowing the context window (`--strategy`)           | 5           |
| `python -m cafe embed "TEXT" ["TEXT"]` | Embeddings, and cosine similarity                                          | 6           |
| `python -m cafe nearest "TEXT"`        | The menu, ranked by similarity in meaning                                  | 6           |
| `python -m cafe recommend ITEM`        | "You might also like", from the nearest items                              | 6           |
| `python -m cafe train`                 | A tiny base model pre-trained by counting (`--with FILE` to train on more) | 7           |
| `python -m cafe models`                | Models compared on quality, speed, context and price                       | 9           |
| `python -m cafe cost`                  | A feature's cost per request, per day and per 30 days                      | 9           |

## Tags

Start a Lesson with, for example, `git switch --create lesson-3 lesson-3-start`. Each `lesson-N-start` is
`lesson-(N-1)-done` or the one commit after it that adds what Lesson N looks at. `main` is `lesson-10-done`.

| Lesson                                  | `lesson-N-start` adds                                  | `lesson-N-done` adds                                                    |
| --------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------- |
| 1 What Is a Large Language Model?       | the Practice Model, the menu, `ask`, `info` and `menu` | `IDEAS.md`: what the assistant should and shouldn't do                  |
| 2 Tokens & Tokenisation                 | `tokens`                                               | `budget`, and tests about token counts                                  |
| 3 Predicting the Next Token             | `next` and `generate`                                  | `suggest`: autocomplete from next-token probabilities                   |
| 4 Temperature & Sampling                | (the same as `lesson-3-done`)                          | `cafe/settings.py`: sampling settings for each task (`generate --task`) |
| 5 Context Windows                       | `context`, with `--strategy trim`                      | `--strategy summarise` and `--strategy retrieve`                        |
| 6 Embeddings & Meaning                  | `embed` and `nearest`                                  | `recommend`                                                             |
| 7 How Models Are Trained                | `train`                                                | `data/winter-menu.txt`, written after the training cutoff               |
| 8 Why Models Hallucinate                | `ask --grounded` and `--allow-unknown`                 | `ask --check`: allergen claims checked in code (`cafe/checks.py`)       |
| 9 Choosing a Model: Size, Speed & Cost  | `models`, `cost` and `data/models.json`                | `MODEL-CHOICE.md`                                                       |
| 10 Prompting, Retrieval or Fine-Tuning? | `ask --docs` and `data/specials.txt`                   | `APPROACH.md`                                                           |

## Using a real model instead (optional)

Set `PRACTICE_MODEL_URL` to any OpenAI-compatible endpoint, such as a local Ollama server
(`http://localhost:11434/v1`), and `python -m cafe ask` sends its messages there instead. Set
`PRACTICE_MODEL_NAME` to the model to ask for, and `PRACTICE_MODEL_API_KEY` if the endpoint needs a key. This is
optional, a hosted model may cost money, and a real model's answers differ from the ones the Lessons show. Tokens,
probabilities, sampling, the context window and embeddings always come from the Practice Model.

## Tests

`test.sh` builds the repository, checks every tag, runs the tests at each one, checks the outputs the Lessons rely
on, and runs `check_labs.py`, which checks every Terminal Lab in `src/content/labs/how-llms-work/`: every prompt it
sends to the assistant has an authored answer, and every `python -m cafe` command prints exactly what the Lab shows.
CI runs it on Linux and macOS whenever this folder or those Labs change.
