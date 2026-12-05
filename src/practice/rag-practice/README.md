# Retrieval-Augmented Generation (RAG) practice repository

The Retrieval-Augmented Generation (RAG) Course's Lessons use a small **Practice Repository** (PRD §10.53): **Ask the
Café**, the Learn Café's assistant, answering customers' menu and allergen questions from the café's own documents
(the menu, the allergen sheet, the FAQ and staff-only supplier notes). It's plain Python 3 with the **Practice
Model**, a small, scripted stand-in for a Large Language Model that gives the same answer every time
([ADR 0023](../../../docs/architectural-decision-record/0023-ai-courses-taught-with-a-deterministic-practice-model.md)).
There's no vector database, no embedding library and no model to download: the Learner builds the vector index by
hand, in `index.json`.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/rag-practice/setup.sh                       # creates ./learn-rag-practice
bash learn/src/practice/rag-practice/setup.sh --force               # start again from scratch
bash learn/src/practice/rag-practice/setup.sh --force --lesson 7    # a fresh copy at Lesson 7's starting point
cd learn-rag-practice
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt     # pytest and its own dependencies, every version pinned
python -m pytest
git switch --create lesson-3 lesson-3-start
python -m cafe --help
```

It works on macOS, Linux and Windows (in WSL), needs Git 2.28 or newer and Python 3.12 or newer, and never changes
your global Git settings. The café's code and the Practice Model use only the standard library; `pytest` runs the
tests. It needs no account, API key or network, and costs nothing. Every commit has a fixed author and date, so
commit ids are the same on every computer.

## The commands

| Command                                            | What it does                                                                        |
| -------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `python -m cafe tokens FILE… \| "text"`            | counts the Practice Model's tokens                                                  |
| `python -m cafe chunks FILE [--strategy] [--size]` | splits one document into chunks: `fixed`, `overlap` or `headings`                   |
| `python -m cafe embed "text"`                      | shows the Practice Model's 20-number embedding, dimension by dimension              |
| `python -m cafe ingest [--rebuild]`                | loads, chunks, embeds and stores the documents in `index.json`                      |
| `python -m cafe show CHUNK_ID`                     | shows one chunk in the index, with its metadata                                     |
| `python -m cafe search "question" [--mode] [-k]`   | finds the chunks for a question: `vector`, `keyword` or `hybrid`, `--rerank`        |
| `python -m cafe prompt "question"`                 | shows the exact prompt the model would get                                          |
| `python -m cafe ask "question" [--show-steps]`     | asks the café; `--no-retrieval` and `--context FILE…` for comparisons, `--as staff` |
| `python -m cafe evals retrieval\|answers\|judge`   | measures retrieval (recall@k, precision@k, MRR) and answers                         |

## The tags

| Lesson                             | At `lesson-N-start`                                                                              | At `lesson-N-done`                                                                                        |
| ---------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| 1 Why Retrieval?                   | `ask` sends the question straight to the model; `ask --context FILE…` pastes files in; `tokens`  | `search`: word search over whole documents; `ask` retrieves first                                         |
| 2 Chunking Documents               | `chunks`; search over fixed 40-token chunks, which cut "Chocolate brownie" away from "hazelnuts" | chunks by headings, up to 80 tokens, 15 overlap: the brownie answer is right again                        |
| 3 Embeddings & Vector Search       | `embed` shows the Practice Model's embeddings; still word search                                 | `cafe/vectors.py` (cosine, top k), `index.json` and `ingest`: vector search                               |
| 4 Building the Retrieval Pipeline  | (the same as `lesson-3-done`)                                                                    | chunk metadata (source, heading, updated, audience), `show`, `ingest`'s steps, `ask --show-steps`         |
| 5 Prompting with Retrieved Context | `prompt`: one user message, chunks separated by `---`, no instructions                           | a system message (answer only from the context, an exact "I don't know"), `<context>`, a 400-token budget |
| 6 Citing Sources                   | (the same as `lesson-5-done`)                                                                    | citations by chunk id, checked in code; failed checks hold the answer back; answers list their Sources    |
| 7 Hybrid Search & Re-Ranking       | `cafe/bm25.py`; `search --mode vector\|keyword`                                                  | `--mode hybrid` (reciprocal rank fusion, k = 60), the default, then the re-ranker                         |
| 8 Measuring Retrieval Quality      | `evals retrieval` over 8 labelled questions: recall@k, precision@k, MRR                          | 4 more labelled questions; `tests/test_evals.py` fails if recall@3 < 0.9 or MRR < 0.8                     |
| 9 Evaluating Answers               | `evals judge`: an LLM-as-judge for faithfulness and relevance                                    | `evals/answers.jsonl`, a regression set, and `evals answers`, run by a test                               |
| 10 Keeping the Index Fresh         | `updates/` holds next week's documents; `ingest` never removes old chunks                        | content hashes, stale chunks removed, the index records its embedding model, `--as customer\|staff`       |

Start a Lesson with, for example, `git switch --create lesson-3 lesson-3-start`. Each `lesson-N-start` builds on
`lesson-(N-1)-done`, and `main` is the same commit as `lesson-10-done`. `git diff lesson-N-start lesson-N-done` shows
what a Lesson changes, and `git restore --source lesson-N-done .` brings it in.

At `lesson-2-start` one test fails on purpose: `test_the_assistant_answers_from_the_documents`, because fixed chunks
break the brownie answer. Lesson 2 fixes it.

## The Practice Model

`practice_model/` is in every tag; its own README explains it. In short:

- `count_tokens`: runs of letters, runs of digits and single symbols, with long words cut into pieces of 5 letters.
- `embed`: 20 numbers, 16 of them named ideas (nuts, allergy, dairy, opening hours and so on), from
  `practice-embed-1` or, with `LEARN_EMBED_MODEL=practice-embed-2`, a second model whose vectors don't match.
- `rerank`: re-scores chunks against a question.
- `chat`: `practice-chat-1`, with a 1,024-token context window. For the questions in `authored.json` it answers from
  the context when one chunk holds all the evidence, says "I don't know" when told to answer only from the context
  and the evidence isn't there, and otherwise answers confidently from its own (often wrong) "knowledge". A system
  message starting "You check answers" makes it a judge.

Setting `PRACTICE_MODEL_URL` (and `PRACTICE_MODEL_NAME`, and `PRACTICE_MODEL_API_KEY` if needed) sends `chat()` to a real,
OpenAI-compatible model instead. No Lesson needs it, a hosted model may cost money, and its answers differ from the
Labs'.

## How it's built

[`setup.sh`](setup.sh) lays each folder in [`snapshots/`](snapshots/) over the one before and commits it:
`01-lesson-1-start` is the whole repository at the start of Lesson 1, and every later folder holds only the files
that change (plus `_remove.txt`, listing any files to delete). [`test.sh`](test.sh) checks the tags and fixed dates,
`--lesson`, that the café imports only the standard library and pins `pytest`, that the tests pass at every tag (but
the one planned failure), that every question a Terminal Lab asks is authored, and each Lesson's behaviour and
output. Then, when Node.js and the site's `node_modules` are there, it runs [`replay-labs.mjs`](replay-labs.mjs),
which replays every Terminal Lab in the Course, each Lesson in a fresh copy and then every Lesson in turn in one copy, and fails if any Lab Step's output differs. CI
runs it on Linux and macOS:

```sh
python3 -m venv ~/.venv-rag && ~/.venv-rag/bin/pip install pytest==9.2.0
PYTHON=$HOME/.venv-rag/bin/python bash src/practice/rag-practice/test.sh
PYTHON_BIN=$HOME/.venv-rag/bin node src/practice/rag-practice/replay-labs.mjs keeping-the-index-fresh   # one Lesson
PYTHON_BIN=$HOME/.venv-rag/bin node src/practice/rag-practice/replay-labs.mjs --in-turn   # every Lesson, in one repository
```

If you change a snapshot, run the replay and update the Labs' output.
