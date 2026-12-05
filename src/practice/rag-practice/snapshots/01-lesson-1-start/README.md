# learn-rag-practice

The Practice Repository for the **Retrieval-Augmented Generation (RAG)** Course on Learn: **Ask the Café**, the Learn
Café's assistant, answering menu and allergen questions from the café's own documents, in plain Python 3.

```sh
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt     # pytest and its own dependencies, every version pinned
python -m pytest
python -m cafe --help
```

It needs Python 3.12 or newer. The café's code and the Practice Model use only the standard library: no vector
database, no embedding library and no model download. `pytest` runs the tests. Everything runs offline, for free, and
prints the same thing every time.

## What's here

| Path              | What it is                                                                                   |
| ----------------- | -------------------------------------------------------------------------------------------- |
| `docs/`           | the café's documents: the menu, the allergen sheet, the FAQ, and supplier notes (staff only) |
| `cafe/`           | Ask the Café: `python -m cafe COMMAND`; see `python -m cafe --help`                          |
| `practice_model/` | the Practice Model, a scripted stand-in for a Large Language Model (see its README)          |
| `tests/`          | the tests: `python -m pytest`                                                                |
| `evals/`          | labelled questions for measuring retrieval and answers (from Lesson 8)                       |
| `updates/`        | next week's documents, for Lesson 10                                                         |
| `index.json`      | the index `python -m cafe ingest` builds (from Lesson 3); not in Git                         |

## The tags

Each Lesson has a `lesson-N-start` tag, where it begins, and a `lesson-N-done` tag, where it ends, so you can start
any Lesson at any time: `git switch --create lesson-N lesson-N-start`. `main` is the end of Lesson 10.
`git diff lesson-N-start lesson-N-done` shows what a Lesson changes.

## Using a real model

Optional, and never needed for a Lesson: see `practice_model/README.md`. A hosted model may cost money, and its
answers will differ from the Lessons'.
