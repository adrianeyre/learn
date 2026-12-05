"""Ask the Café: the first version sends the customer's question straight to the model."""

from practice_model import chat


def ask(question: str) -> str:
    """The question on its own: what the model "knows"."""
    response = chat([{"role": "user", "content": question}])
    return response["choices"][0]["message"]["content"]


def ask_with_files(question: str, texts: list[str]) -> str:
    """Paste whole documents into the prompt, before the question."""
    context = "\n\n".join(texts)
    response = chat([{"role": "user", "content": f"{context}\n\nQuestion: {question}"}])
    return response["choices"][0]["message"]["content"]
