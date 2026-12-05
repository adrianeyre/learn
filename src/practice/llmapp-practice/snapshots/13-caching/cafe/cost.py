"""What the assistant costs: tokens in, tokens out, and what that comes to for one question, a day and a month."""

from __future__ import annotations

from .assistant import Answer

# EXAMPLE prices in pounds per million tokens, not any provider's. Check your provider's price page: prices
# differ a lot between models, and change often.
INPUT_PER_MILLION = 2.00
CACHED_INPUT_PER_MILLION = 0.20  # cached input is usually much cheaper
OUTPUT_PER_MILLION = 8.00


def cost(answer: Answer) -> float:
    """The cost of one answer in pounds, with cached input tokens at the cached price."""
    fresh = answer.prompt_tokens - answer.cached_tokens
    return (
        fresh * INPUT_PER_MILLION + answer.cached_tokens * CACHED_INPUT_PER_MILLION
        + answer.completion_tokens * OUTPUT_PER_MILLION
    ) / 1_000_000


def report(question: str, answer: Answer, per_day: int) -> str:
    each = cost(answer)
    fresh = answer.prompt_tokens - answer.cached_tokens
    return "\n".join([
        f'One question: "{question}" ({answer.calls} model call{"s" if answer.calls != 1 else ""})',
        f"  input      {fresh:>6,} tokens x £{INPUT_PER_MILLION:.2f} per million = £{fresh * INPUT_PER_MILLION / 1e6:.6f}",
        f"  cached     {answer.cached_tokens:>6,} tokens x £{CACHED_INPUT_PER_MILLION:.2f} per million = £{answer.cached_tokens * CACHED_INPUT_PER_MILLION / 1e6:.6f}",
        f"  output     {answer.completion_tokens:>6,} tokens x £{OUTPUT_PER_MILLION:.2f} per million = £{answer.completion_tokens * OUTPUT_PER_MILLION / 1e6:.6f}",
        f"  total                                        £{each:.6f}",
        f"{per_day:,} questions a day: £{each * per_day:.2f} a day, £{each * per_day * 30:.2f} for 30 days",
        "(Example prices, not any provider's.)",
    ])
