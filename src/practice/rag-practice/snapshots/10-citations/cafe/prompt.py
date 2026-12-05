"""Build the prompt: instructions, the retrieved chunks between clear delimiters, and the question (Lessons 5 and 6)."""

from cafe.chunking import Chunk
from practice_model import REFUSAL, count_tokens

TOKEN_BUDGET = 400  # the most tokens of context in one prompt

SYSTEM = (
    "You are Ask the Café, the Learn Café's assistant. Customers ask you about the menu and allergens.\n"
    "Answer only from the context, which is between <context> and </context>. If the context doesn't say, reply "
    f'exactly: "{REFUSAL}"\n'
    "After each sentence, cite the chunks it came from by their ids in square brackets, such as [faq#can-i-bring-my-dog]."
)


def fit(chunks: list[Chunk], budget: int = TOKEN_BUDGET) -> list[Chunk]:
    """The chunks, best first, that fit in the token budget; a chunk that doesn't fit is left out."""
    kept, used = [], 0
    for chunk in chunks:
        size = count_tokens(chunk.text)
        if used + size <= budget:
            kept.append(chunk)
            used += size
    return kept


def build(question: str, chunks: list[Chunk]) -> list[dict]:
    context = "\n".join(f'<chunk id="{c.id}">\n{c.text}\n</chunk>' for c in chunks)
    return [
        {"role": "system", "content": SYSTEM},
        {"role": "user", "content": f"<context>\n{context}\n</context>\n\nQuestion: {question}"},
    ]
