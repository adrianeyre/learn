# The Practice Model

A small, scripted stand-in for a Large Language Model (LLM), for learning
([ADR 0023](https://github.com/adrianeyre/learn/blob/main/docs/architectural-decision-record/0023-ai-courses-taught-with-a-deterministic-practice-model.md)).
It is plain Python 3.12+ with the standard library only. It is **free**, works **offline**, needs **no account or API
key**, and gives **the same output on every computer, every time**, so the Terminal Labs in Learn's AI Courses show
exactly what you'll see.

It is not a real LLM. It behaves like one in the ways the Courses teach, and says so plainly when you ask it
something it wasn't written for.

## What's inside

| File            | What it does                                                                                                                                                                                                   |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tokeniser.py`  | Splits text into tokens: the longest match in `vocab.txt` first, numbers in groups of up to 3 digits, and anything else one character (or one byte) at a time. Every token has an ID.                          |
| `vocab.txt`     | The tokeniser's vocabulary, about 2,000 pieces. A `·` stands for a leading space.                                                                                                                              |
| `base.py`       | The **base model**: it learns by counting which token followed each run of 1 to 3 tokens in `corpus.txt`, gives a probability for every possible next token, and writes text one token at a time.              |
| `corpus.txt`    | The base model's training text: a few dozen sentences about the Learn Café.                                                                                                                                    |
| `sampling.py`   | Choosing the next token: `temperature`, `top_p` and a `seed`, so the same seed gives the same text.                                                                                                            |
| `embeddings.py` | Fixed **embeddings**: 8 named numbers for each café word in `embeddings.json`, and **cosine similarity**.                                                                                                      |
| `assistant.py`  | The **chat API**: messages in, an assistant message out, in the shape real chat APIs use, with `usage`, a 512-token **context window**, structured output, tool calls and streaming. Its answers are authored. |
| `remote.py`     | Optional: sends the same chat calls to a real model at any OpenAI-compatible endpoint.                                                                                                                         |
| `tests/`        | Tests for all of the above.                                                                                                                                                                                    |

## Using it

```python
from pathlib import Path

from practice_model import BaseModel, PracticeModel, embed, tokenise

model = PracticeModel(Path("model"))          # authored answers from every *.json file in model/
reply = model.chat(
    [
        {"role": "system", "content": "You are Ask the Café, the café's assistant."},
        {"role": "user", "content": "What's in a flat white?"},
    ]
)
print(reply["choices"][0]["message"]["content"])
print(reply["usage"])                         # prompt_tokens, completion_tokens, total_tokens

tokenise("Can I have a latte?")               # [Can][ I][ have][ a][ latte][?]
BaseModel.pretrained().predict(tokenise("Our most popular drink is the")).probabilities
embed("flat white").vector
```

`chat()` also takes `max_tokens`, `response_format={"type": "json_object"}`, `tools=[...]` and `stream=True`.
`practice_model.chat(messages, responses=Path("model"))` does the same, but uses a real model instead if
`PRACTICE_MODEL_URL` is set.

## Authored answers

Each repository that uses the Practice Model keeps its own answers in a `model/` folder, as JSON:

```json
{
  "responses": [
    { "prompt": "What's in a flat white?", "reply": "A flat white is a double espresso with a little steamed milk." },
    { "prompt": "Is the carrot cake nut-free?", "when": ["menu facts"], "reply": "No. It contains walnuts." },
    { "prompt": "Two lattes, please", "json": { "items": [{ "name": "latte", "quantity": 2 }] } },
    { "prompt": "Is there any milk?", "tool_calls": [{ "name": "check_stock", "arguments": { "item": "milk" } }] },
    { "prompt": "Is there any milk?", "after_tool": "check_stock", "reply": "Yes, there's plenty." }
  ]
}
```

An answer is chosen by the last user message, ignoring case, extra spaces and the final `?`, `.` or `!`. If it has
`when`, every word listed must appear in an earlier message (such as the system prompt), and the answer with the most
matching `when` words wins. `after_tool` answers are used after a `tool` message from that tool. Any other prompt gets
an honest fallback that says it is the Practice Model.

## Copying it into another repository

Copy the whole `practice_model/` folder **unchanged**, including `tests/`, and add `practice_model/tests` to your
`pytest` test paths. Put your repository's own authored answers in its `model/` folder. Make any fix to the Practice
Model in How LLMs Work's `learn-llm-practice` first, then copy it again to the others, so the copies never drift
apart.

## Using a real model instead (optional)

Set `PRACTICE_MODEL_URL` to any OpenAI-compatible endpoint, and chat calls go there instead:

```sh
export PRACTICE_MODEL_URL=http://localhost:11434/v1   # a local Ollama server
export PRACTICE_MODEL_NAME=llama3.2                   # the model to ask for
export PRACTICE_MODEL_API_KEY=...                     # only if the endpoint needs one
```

This is **optional**, a hosted model **may cost money**, and a real model's answers **differ from the Terminal
Labs** (and from one run to the next). Only chat calls go to the real model: tokens, next-token probabilities,
sampling, the context window and embeddings still come from the Practice Model. Unset `PRACTICE_MODEL_URL` to go
back.
