"""Ask the Café: retrieve first, then generate (Lessons 1 and 3).

Find the café's documents (or, from Lesson 2, chunks of them) that best match the question, paste them into the
prompt with the question, and send that to the model.
"""

from cafe.search import TOP_K, search
from practice_model import chat


def build(question: str, found) -> list[dict]:
    context = "\n---\n".join(c.text for c in found)
    return [{"role": "user", "content": f"{context}\n\nQuestion: {question}"}]


def ask(question: str) -> str:
    chunks = [c for c, _ in search(question, TOP_K)]
    response = chat(build(question, chunks))
    return response["choices"][0]["message"]["content"]


def ask_model_only(question: str) -> str:
    """The question on its own, with no retrieval: what the model "knows"."""
    response = chat([{"role": "user", "content": question}])
    return response["choices"][0]["message"]["content"]


def ask_with_files(question: str, texts: list[str]) -> str:
    """Paste whole documents into the prompt, before the question."""
    context = "\n\n".join(texts)
    response = chat([{"role": "user", "content": f"{context}\n\nQuestion: {question}"}])
    return response["choices"][0]["message"]["content"]
