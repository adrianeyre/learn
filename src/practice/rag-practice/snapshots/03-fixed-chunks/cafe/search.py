"""Find the chunks that answer a question, by the words they share with it (Lesson 1).

The first version of Ask the Café: chunk every document, then score each chunk by how many of the question's words
it contains. Quick to write, but it only finds the very same words.
"""

from cafe.chunking import Chunk, chunk
from cafe.documents import load_documents
from practice_model import words

TOP_K = 3  # chunks to put in the prompt


def search(question: str, k: int = TOP_K) -> list[tuple[Chunk, int]]:
    """The k chunks that share the most words with the question, with how many they share."""
    asked = set(words(question))
    chunks = [c for doc in load_documents() for c in chunk(doc)]
    scored = [(c, len(asked & set(words(c.text)))) for c in chunks]
    return sorted(scored, key=lambda pair: -pair[1])[:k]
