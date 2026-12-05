# The Practice Model

A small, scripted stand-in for a Large Language Model, in the Python standard library
([ADR 0024](https://github.com/adrianeyre/learn/blob/main/docs/architectural-decision-record/0024-ai-courses-taught-with-a-deterministic-practice-model.md)).
It takes the same request a real chat API takes and gives back the same shape of answer, but it gives the **same
answer every run**, for free and offline. That is what lets the Learn AI Courses show you exactly what you'll see.

It doesn't predict text. It **replays authored responses**: answers written in advance for the prompts the Lessons
use, kept as JSON in `model_responses/`. For any other prompt it gives a fallback answer that says so.

```python
from practice_model import connect

model = connect()  # the Practice Model, or a real model if LEARN_MODEL_URL is set
response = model.chat([{"role": "user", "content": "What time do you open?"}])
print(response["choices"][0]["message"]["content"])
```

## What it can do

| Feature           | How                                                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------------------------------------- |
| Chat              | `chat(messages, temperature=0, max_tokens=None, seed=None)` returns a chat completion: `choices`, `usage`, `finish_reason` |
| Structured output | `response_format={"type": "json_schema", ...}`: the authored reply is JSON                                          |
| Tool calling      | `tools=[...]`: the reply can be `tool_calls`; send each result back as a `{"role": "tool"}` message                  |
| Streaming         | `stream=True` returns chunks with a `delta`, the last with `finish_reason` and `usage`                               |
| Tokens            | `tokenise(text)` and `count_tokens(text)`: a tiny tokeniser, about one token for every four characters (`tokeniser.py`) |
| Sampling          | an authored reply can list `alternatives`; `temperature` and `seed` choose between them (`sampling.py`)              |
| Embeddings        | `embed(text)` and `cosine_similarity(a, b)`: fixed 32-number vectors (`embeddings.py`)                               |
| Prompt caching    | `usage.prompt_tokens_details.cached_tokens`: a prompt prefix seen earlier in the same run, in blocks of 64 tokens    |
| Timing            | a 0.3s wait before the first token, then 0.02s a token. `PRACTICE_MODEL_DELAY=0` turns the waits off (the tests do) |
| Timeouts          | `timeout=SECONDS`: a reply that would take longer raises `ModelTimeout` after that long                             |

## Making it fail on purpose

Real model APIs fail in a handful of ways. Set `PRACTICE_MODEL_FAULTS` to a comma-separated list, and each call
uses up the next one, so you can practise handling every failure:

| Fault             | What happens                                                                          |
| ----------------- | ------------------------------------------------------------------------------------- |
| `429` or `429:N`  | `RateLimitError` (HTTP 429), with `retry_after` of 1 second, or N seconds             |
| `500`             | `ServerError` (HTTP 500)                                                              |
| `503`             | `OverloadedError` (HTTP 503)                                                          |
| `401`             | `AuthenticationError` (HTTP 401)                                                      |
| `400`             | `BadRequestError` (HTTP 400)                                                          |
| `timeout`         | `ModelTimeout` straight away                                                          |
| `cut`             | a stream stops after 6 tokens with `StreamCutOff` (a call without streaming raises it) |
| `refusal`         | no content: a `refusal` message and `finish_reason` `content_filter`                  |
| `ok`              | a normal answer                                                                       |

```sh
PRACTICE_MODEL_FAULTS=429,500 python -m cafe ask "What time do you open?"
```

## Authored responses

Each file in `model_responses/` has a list of `responses`. Each has a `match`, the conditions a request must meet,
and a `reply`. Of the responses whose conditions all hold, the most specific one (the most conditions) wins.

| Condition                                           | Holds when…                                                 |
| --------------------------------------------------- | ----------------------------------------------------------- |
| `user`                                              | the last user message is exactly this (case and `?` ignored) |
| `user_contains`, `system_contains`, `prompt_contains` | every string appears in the last user message, the system messages, or anywhere |
| `system_lacks`, `prompt_lacks`                      | none of the strings appears                                 |
| `no_system`                                         | there is no system message (`true`) or there is one (`false`) |
| `tools`                                             | these tools are offered (a list), or any are (`true`)       |
| `format`                                            | the `response_format` type, such as `json_schema`, or `text` |
| `last_role`                                         | the last message's role, such as `tool` once a tool result is back |
| `tool_result_contains`                              | every string appears in the tool results just sent back     |

A `reply` has `content` (text, or a JSON object for structured output), or `tool_calls` (each a `name` and
`arguments`), or `alternatives` (each with a `weight` and its own `content`).

## Pointing the same code at a real model (optional)

You never need this to finish a Lesson. If you'd like to see a real model's answers, set these, and the same code
talks to any **OpenAI-compatible** chat endpoint instead:

```sh
export LEARN_MODEL_URL=http://localhost:11434/v1   # for example, a local model run with Ollama
export LEARN_MODEL_NAME=llama3.2                    # the name of a model that endpoint serves
export LEARN_MODEL_KEY=...                          # only for a hosted provider: keep it out of your code and Git
```

A local model is free but a large download; a hosted provider needs an account and **may cost money**. Either way,
a real model's answers **will differ** from the Terminal Labs, and may differ every time you ask. Unset
`LEARN_MODEL_URL` to go back to the Practice Model.

## Reusing it

This folder is the same in every Learn AI Course's Practice Repository: copy `practice_model/` unchanged, and put
that Course's authored responses in its own `model_responses/` folder. It uses only the Python standard library.
