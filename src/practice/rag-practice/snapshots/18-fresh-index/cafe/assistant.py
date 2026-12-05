"""Ask the Café: retrieve first, then generate (Lessons 1 and 4).

Query steps: embed the question, search the index, build a prompt with the best chunks, ask the model, then check
the answer's citations before the customer sees it.
"""

from dataclasses import dataclass, field

from cafe import citations, prompt
from cafe.chunking import Chunk
from cafe.search import RERANK, SEARCH, TOP_K, search
from practice_model import CHAT_MODEL, chat, count_tokens, model_name

WITHHELD = "I'm not sure. Please ask a member of staff."


@dataclass
class Answer:
    text: str
    chunks: list[Chunk] = field(default_factory=list)
    sources: list[str] = field(default_factory=list)
    problems: list[str] = field(default_factory=list)
    steps: list[str] = field(default_factory=list)
    draft: str = ""  # the model's answer, before the citation check


def ask(question: str, audience: str = "customer") -> Answer:
    steps = [f"Embed   the question with {model_name()}"]
    found = search(question, TOP_K, SEARCH, RERANK, audience)
    how = f"{SEARCH}{', re-ranked' if RERANK else ''}"
    steps.append(f"Search  {how}: {', '.join(c.id for c, _ in found)}")
    chunks = prompt.fit([c for c, _ in found])
    messages = prompt.build(question, chunks)
    used = sum(count_tokens(c.text) for c in chunks)
    steps.append(f"Prompt  {len(chunks)} chunks, {used} of {prompt.TOKEN_BUDGET} context tokens")
    response = chat(messages)
    draft = response["choices"][0]["message"]["content"]
    steps.append(f"Answer  {CHAT_MODEL}, {response['usage']['prompt_tokens']} tokens in, "
                 f"{response['usage']['completion_tokens']} out")
    problems = citations.check(draft, chunks)
    steps.append("Check   " + ("citations found and supporting" if not problems else f"{len(problems)} problems"))
    text = draft if not problems else WITHHELD
    return Answer(text, chunks, citations.sources(text, chunks), problems, steps, draft)


def ask_model_only(question: str) -> str:
    """The question on its own, with no retrieval: what the model "knows"."""
    response = chat([{"role": "user", "content": question}])
    return response["choices"][0]["message"]["content"]


def ask_with_files(question: str, texts: list[str]) -> str:
    """Paste whole documents into the prompt, before the question."""
    context = "\n\n".join(texts)
    response = chat([{"role": "user", "content": f"{context}\n\nQuestion: {question}"}])
    return response["choices"][0]["message"]["content"]

