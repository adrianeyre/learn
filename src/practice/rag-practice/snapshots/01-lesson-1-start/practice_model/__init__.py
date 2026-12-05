"""The Practice Model: a small, scripted stand-in for a Large Language Model (ADR 0023).

It gives the same output every run, for free and offline, so every Terminal Lab can show exactly what you'll see.

    from practice_model import chat, embed, rerank, count_tokens

- tokens.py      its tiny tokeniser: tokenize(text), count_tokens(text)
- embeddings.py  its fixed embeddings, embed(text), and its re-ranker, rerank(question, texts)
- chat.py        chat(messages), in the shape real chat APIs use, with the answers authored in authored.json
- remote.py      optional: point chat() at a real model with PRACTICE_MODEL_URL

See README.md in this folder.
"""

from practice_model.chat import CHAT_MODEL, CONTEXT_WINDOW, REFUSAL, ContextWindowError, chat, prompt_tokens
from practice_model.embeddings import DIMENSIONS, embed, model_name, rerank, words
from practice_model.tokens import count_tokens, token_spans, tokenize

__all__ = [
    "CHAT_MODEL",
    "CONTEXT_WINDOW",
    "DIMENSIONS",
    "REFUSAL",
    "ContextWindowError",
    "chat",
    "count_tokens",
    "embed",
    "model_name",
    "prompt_tokens",
    "rerank",
    "token_spans",
    "tokenize",
    "words",
]
