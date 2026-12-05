# The Practice Model

A small, scripted stand-in for a Large Language Model, written in the Python standard library
([ADR 0023](https://github.com/adrianeyre/learn/blob/main/docs/architectural-decision-record/0023-ai-courses-taught-with-a-deterministic-practice-model.md)).
It gives the same output every run, for free and offline, so the Terminal Labs show exactly what you'll see. It
never needs an account, an API key or the internet.

| File            | What it is                                                                                                    |
| --------------- | ------------------------------------------------------------------------------------------------------------- |
| `tokens.py`     | a tiny tokeniser: runs of letters, runs of digits and single symbols, long words cut into pieces of 5 letters |
| `embeddings.py` | fixed embeddings with 20 named dimensions (`practice-embed-1`, and `practice-embed-2`), and a re-ranker       |
| `chat.py`       | `chat(messages)`, answering in the OpenAI-compatible chat completions shape, with a 1,024-token window        |
| `authored.json` | the answers authored for the questions the Lessons ask                                                        |
| `remote.py`     | optional: send `chat()` to a real model instead                                                               |

```python
from practice_model import chat, count_tokens, embed, rerank

count_tokens("A chocolate brownie")    # 5: A | choco | late | brown | ie
embed("nut allergy")                   # 20 numbers; nuts 0.71 and allergy 0.71, the rest 0
chat([{"role": "user", "content": "Do you deliver?"}])["choices"][0]["message"]["content"]
```

## How it answers

`chat.py`'s docstring has the rules. In short: for a question in `authored.json`, it answers from the context in the
prompt when one piece of the context holds all of the authored evidence; with no context it gives its own
"knowledge", which for the café is often confidently wrong; and with context that doesn't hold the evidence it says
"I don't know" if the prompt tells it to answer only from the context, and makes something up if not. Any other
question gets an explained fallback. A real model fails less predictably than this: these failures are authored, on
purpose, so you can see them every time.

## Using a real model instead (optional)

Nothing in the Lessons needs this, and the Terminal Labs always show the Practice Model. To try the same code with a
real model, point it at any endpoint that accepts the OpenAI-compatible chat completions format, such as Ollama on
your own computer:

```sh
export PRACTICE_MODEL_URL=http://localhost:11434/v1 # the endpoint's base URL
export PRACTICE_MODEL_NAME=llama3.2                 # the model's name there
export PRACTICE_MODEL_API_KEY=...                   # only if the endpoint needs a key
python -m cafe ask "Is the chocolate brownie safe for someone with a nut allergy?"
unset PRACTICE_MODEL_URL                            # back to the Practice Model
```

A hosted provider may charge you for every call. A real model's answers differ from the Lessons' and from run to run.
Only `chat()` changes: embeddings, the re-ranker and token counts stay with the Practice Model, so your index doesn't
change. The tests always use the Practice Model.

## Copying it

The same `practice_model/` folder is used by every AI Course's Practice Repository. Copy the folder as it is;
only `authored.json`, the answers for that Course's own questions, is different in each.
