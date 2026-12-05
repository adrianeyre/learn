# The Practice Model

A scripted stand-in for a large language model, shared by the AI Courses' Practice Repositories
([ADR 0023](https://github.com/adrianeyre/learn/blob/main/docs/architectural-decision-record/0023-ai-courses-taught-with-a-deterministic-practice-model.md)).
It answers in the shape real chat APIs use, so the code around it is the code you'd write for a real model, but it
is **free**, works **offline** and gives **the same output every run**. That's what lets every Terminal Lab show
exactly what you'll see.

It's plain Python 3.12+ with only the standard library.

| File          | What it does                                                                                    |
| ------------- | ----------------------------------------------------------------------------------------------- |
| `engine.py`   | `chat()`: messages and tools in; a message, tool calls, token usage and a simulated latency out |
| `tokens.py`   | a tiny tokeniser: words, numbers and punctuation, with long words split into pieces             |
| `real.py`     | sends the same request to a real model instead, through any OpenAI-compatible endpoint          |
| `__init__.py` | the public API: `chat`, `stream`, `embed`, `count_tokens` and the `authored` decorator          |

## What it does like a real model

- **Chat completions**: a reply with `choices[0].message`, a `finish_reason` of `stop` or `tool_calls`, and `usage`
  with `prompt_tokens` and `completion_tokens`.
- **Tool calling**: given tool definitions, it asks for tool calls (one or several at once), reads the results you
  send back, and decides what to do next.
- **Structured output**: some replies are JSON, such as a plan.
- **A context window**: a request bigger than 2,600 tokens is refused with `ContextWindowExceeded`.
- **Temperature and seeds**: at temperature 0 it always gives its first choice; higher temperatures make other
  choices likelier, and the same `seed` always makes the same choice.
- **Streaming**: `stream()` yields the answer a token at a time. **Embeddings**: `embed()` gives a fixed vector.

## Where its answers come from

Every reply is **authored**. A Course registers a reply for each prompt its Lessons use, as a function that looks at
what a real model would see (the prompt, the tools on offer and the tool results so far) and returns `say(...)`,
`call(...)`, `calls(...)` or `structured(...)`. The café's are in `cafe/responses.py`. Any other prompt gets an
explained fallback. Like a real model, it can be wrong: it follows instructions hidden in a customer review, and it
picks the wrong tool when two tools are described the same way.

Timings are simulated (250 ms, plus time to read the prompt and write each token) so traces are the same on every
computer.

## Using a real model instead (optional)

Nothing in the Course needs this. To try your own prompts against a real model, set:

```sh
export PRACTICE_MODEL_URL=http://localhost:11434/v1   # any OpenAI-compatible endpoint, such as Ollama on your computer
export PRACTICE_MODEL_NAME=llama3.2                   # the model to use
export PRACTICE_MODEL_KEY=...                         # only if the endpoint needs a key
```

A hosted model may cost money, and a real model's answers and timings will differ from the Terminal Labs.
`unset PRACTICE_MODEL_URL` goes back to the Practice Model.

## Copying it into another Practice Repository

Copy this whole folder unchanged, and put that Course's authored replies in its own module, imported before the
first `chat()`.
