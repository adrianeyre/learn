"""The Practice Model's chat: answers in the shape a real chat API uses, the same every time.

`chat(messages)` takes a list of {"role", "content"} messages and returns a response shaped like the
OpenAI-compatible chat completions format that most providers and local runners (such as Ollama) accept: the
answer is in response["choices"][0]["message"]["content"], and response["usage"] counts the tokens.

How it answers, so you can predict it:

1. A prompt bigger than the context window (1,024 tokens) is refused with ContextWindowError, as a real API would.
2. A system message that starts "You check answers" gets a judge's verdict as JSON (Lesson 9).
3. Otherwise it reads the question, and any context in the prompt: <chunk id="...">...</chunk> blocks inside
   <context>...</context>, or plain text before a "Question:" line, in pieces split by lines of "---".
4. For a question in authored.json, the answer depends on the context, like a real model's would:
   - no context at all: the model's own "knowledge", which for the café is often confidently wrong;
   - context where one chunk holds all the authored evidence: a grounded answer, citing the chunks that hold it if
     the prompt asks for citations and the chunks have ids;
   - context without the evidence: "I don't know..." if the prompt says to answer only from the context, otherwise the
     model's own "knowledge" again.
5. Any other question gets an explained fallback: the sentence in the context closest to the question.

A real model fails less predictably than this. Set PRACTICE_MODEL_URL    to send the same messages to a real one instead
(see remote.py); your answers will then differ from the Lessons'.
"""

import json
import os
import re
from pathlib import Path

from practice_model import remote
from practice_model.embeddings import embed, words
from practice_model.tokens import count_tokens

CHAT_MODEL = "practice-chat-1"
CONTEXT_WINDOW = 1024
REFUSAL = "I don't know. Please ask a member of staff."
AUTHORED = json.loads((Path(__file__).parent / "authored.json").read_text(encoding="utf-8"))


class ContextWindowError(ValueError):
    """The prompt is bigger than the model's context window."""

    def __init__(self, tokens: int):
        super().__init__(
            f"the prompt is {tokens:,} tokens, but {CHAT_MODEL}'s context window is {CONTEXT_WINDOW:,} tokens"
        )
        self.tokens = tokens


def prompt_tokens(messages: list[dict]) -> int:
    """Tokens in a list of messages: each message's content, plus 4 for its role and separators."""
    return sum(count_tokens(m["content"]) + 4 for m in messages)


def chat(messages: list[dict], temperature: float = 0.0) -> dict:
    """Send chat messages to the model and get its response (see the module's docstring for how it answers)."""
    if os.environ.get("PRACTICE_MODEL_URL"):
        return remote.chat(messages, temperature)
    used = prompt_tokens(messages)
    if used > CONTEXT_WINDOW:
        raise ContextWindowError(used)
    content = _respond(messages)
    return {
        "model": CHAT_MODEL,
        "choices": [{"index": 0, "message": {"role": "assistant", "content": content}, "finish_reason": "stop"}],
        "usage": {"prompt_tokens": used, "completion_tokens": count_tokens(content)},
    }


def normalise(question: str) -> str:
    return " ".join(re.findall(r"[a-z0-9]+", question.lower()))


_BY_QUESTION = {normalise(entry["question"]): entry for entry in AUTHORED}
_CHUNK = re.compile(r'<chunk id="([^"]*)"[^>]*>\s*(.*?)\s*</chunk>', re.S)


def _parse(user: str) -> tuple[str, list[tuple[str | None, str]]]:
    """The question, and the context as (chunk id or None, text) pairs."""
    question_at = user.rfind("Question:")
    question = user[question_at + len("Question:") :].strip() if question_at >= 0 else user.strip()
    context_at = user.find("<context>")
    if context_at >= 0:
        block = user[context_at : user.find("</context>") + len("</context>")]
        return question, [(cid or None, text) for cid, text in _CHUNK.findall(block)]
    if question_at > 0:
        pieces = re.split(r"^---$", user[:question_at], flags=re.M)
        return question, [(None, piece.strip()) for piece in pieces if piece.strip()]
    return question, []


def _respond(messages: list[dict]) -> str:
    system = "\n".join(m["content"] for m in messages if m["role"] == "system")
    user = next(m["content"] for m in reversed(messages) if m["role"] == "user")
    if system.startswith("You check answers"):
        return _judge(user)
    instructions = (system + "\n" + user).lower()
    grounded = "only from the context" in instructions
    cite = "cite" in instructions
    question, context = _parse(user)
    entry = _BY_QUESTION.get(normalise(question))
    if entry is None:
        return _fallback(question, context, grounded)
    if not context:
        return entry["ungrounded"]
    # The evidence counts only if one piece of the context holds all of it, as a model can't tell that a
    # sentence cut off from its heading is about the same thing.
    holding = [cid for cid, text in context if all(e.lower() in text.lower() for e in entry["evidence"])]
    if not holding:
        return REFUSAL if grounded else entry["ungrounded"]
    answer = entry["answer"]
    citations = entry.get("citations") or [cid for cid in holding if cid]
    if cite and citations:
        return answer.replace("{cite}", " " + " ".join(f"[{cid}]" for cid in citations))
    return answer.replace("{cite}", "")


def _sentences(text: str) -> list[str]:
    lines = [line for line in text.splitlines() if line.strip() and not line.startswith("#")]
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+", " ".join(lines)) if s.strip()]


def _fallback(question: str, context: list[tuple[str | None, str]], grounded: bool) -> str:
    note = "(Practice Model: there's no authored answer for this question"
    if not context:
        return f"{note}, and no context to answer from.) {REFUSAL}"
    q = embed(question)
    best, best_score, best_id = "", 0.0, None
    for cid, text in context:
        for sentence in _sentences(text):
            score = sum(a * b for a, b in zip(q, embed(sentence)))
            if score > best_score:
                best, best_score, best_id = sentence, score, cid
    if best_score < 0.5 and grounded:
        return f"{note}, and nothing in the context is close to it.) {REFUSAL}"
    cited = f" [{best_id}]" if best_id else ""
    return f"{note}, so this is the sentence in the context closest to it.) {best}{cited}"


# ---- The judge (Lesson 9) --------------------------------------------------------------------------------------

# Words a judge treats as facts: the menu, the ingredients and the allergens. The answer's facts must all be in
# the context for it to be faithful.
FACTS = set(
    words(
        "almond butter celery cheese chocolate coeliac cream croissant brownie egg gluten hazelnut hummus lupin milk "
        "mustard nut oat orange peanut scone sesame soya soup tahini toastie vegan wheat wrap"
    )
)


def _judge(user: str) -> str:
    question, context = _parse(user[: user.rfind("Answer:")])
    answer = user[user.rfind("Answer:") + len("Answer:") :].strip()
    if answer.startswith("I don't know"):
        verdict = {"faithful": True, "relevant": False, "reason": "The answer says it doesn't know."}
        return json.dumps(verdict)
    known = set(words(" ".join(text for _, text in context)))
    said = [w for w in words(re.sub(r"\[[^\]]*\]", "", answer)) if w in FACTS]
    missing = sorted({w for w in said if w not in known})
    # Relevant: close in meaning to the question (the cosine of their embeddings), or about the same things.
    closeness = sum(a * b for a, b in zip(embed(question), embed(answer)))
    asked = set(words(question)) - {"safe", "contain", "allergy", "free"}
    relevant = closeness >= 0.5 or bool(asked & set(words(answer)))
    if missing:
        reason = f"The context doesn't mention {', '.join(missing)}."
    elif not relevant:
        reason = "The answer doesn't talk about what was asked."
    else:
        reason = "Every fact in the answer is in the context, and it answers the question."
    return json.dumps({"faithful": not missing, "relevant": relevant, "reason": reason})
