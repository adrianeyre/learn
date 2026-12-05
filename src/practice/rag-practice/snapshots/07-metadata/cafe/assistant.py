"""Ask the Café: retrieve first, then generate (Lessons 1 and 4).

Query steps: embed the question, search the index, build a prompt with the best chunks, then ask the model.
"""

from dataclasses import dataclass, field

from cafe.chunking import Chunk
from cafe.search import TOP_K, search
from practice_model import CHAT_MODEL, chat, count_tokens, model_name


@dataclass
class Answer:
    text: str
    chunks: list[Chunk] = field(default_factory=list)
    steps: list[str] = field(default_factory=list)


def build(question: str, chunks: list[Chunk]) -> list[dict]:
    context = "\n---\n".join(c.text for c in chunks)
    return [{"role": "user", "content": f"{context}\n\nQuestion: {question}"}]


def ask(question: str) -> Answer:
    steps = [f"Embed   the question with {model_name()}"]
    found = search(question, TOP_K)
    steps.append(f"Search  vector: {', '.join(c.id for c, _ in found)}")
    chunks = [c for c, _ in found]
    messages = build(question, chunks)
    steps.append(f"Prompt  {len(chunks)} chunks, {sum(count_tokens(c.text) for c in chunks)} tokens of context")
    response = chat(messages)
    steps.append(f"Answer  {CHAT_MODEL}, {response['usage']['prompt_tokens']} tokens in, "
                 f"{response['usage']['completion_tokens']} out")
    return Answer(response["choices"][0]["message"]["content"], chunks, steps)


def ask_model_only(question: str) -> str:
    """The question on its own, with no retrieval: what the model "knows"."""
    response = chat([{"role": "user", "content": question}])
    return response["choices"][0]["message"]["content"]


def ask_with_files(question: str, texts: list[str]) -> str:
    """Paste whole documents into the prompt, before the question."""
    context = "\n\n".join(texts)
    response = chat([{"role": "user", "content": f"{context}\n\nQuestion: {question}"}])
    return response["choices"][0]["message"]["content"]
