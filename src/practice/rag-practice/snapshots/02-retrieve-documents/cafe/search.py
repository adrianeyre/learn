"""Find the document that answers a question, by the words they share (Lesson 1).

The first version of retrieval: score each of the café's documents by how many of the question's words it contains,
and send the best one to the model with the question.
"""

from cafe.documents import Document, load_documents
from practice_model import words

TOP_K = 1  # documents to put in the prompt


def search(question: str, k: int = TOP_K) -> list[tuple[Document, int]]:
    """The k documents that share the most words with the question, with how many they share."""
    asked = set(words(question))
    scored = [(doc, len(asked & set(words(doc.text)))) for doc in load_documents()]
    return sorted(scored, key=lambda pair: -pair[1])[:k]
