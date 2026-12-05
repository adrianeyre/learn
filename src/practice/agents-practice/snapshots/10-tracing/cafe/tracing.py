"""Traces an agent run: every model call and tool call, with its tokens and timing, written to traces/last.json.

Timings use the café's simulated clock (the Practice Model's latency and each tool's `ms`), so the same run gives the
same trace on every computer.
"""

import json
from pathlib import Path

from . import guardrails

LAST = Path("traces/last.json")


class Trace:
    def __init__(self, goal: str):
        self.goal = goal
        self.spans: list[dict] = []
        self.elapsed_ms = 0
        self.cost_pence = 0.0
        self.stopped: str | None = None
        self.answer: str | None = None

    def model_call(self, step: int, reply: dict) -> None:
        usage = reply["usage"]
        message = reply["choices"][0]["message"]
        wants = [c["function"]["name"] for c in message.get("tool_calls") or []]
        cost = guardrails.cost_pence(usage)
        self._span(
            "model",
            step,
            reply.get("latency_ms", 0),
            input_tokens=usage["prompt_tokens"],
            output_tokens=usage["completion_tokens"],
            cost_pence=round(cost, 4),
            decided=f"call {', '.join(wants)}" if wants else "answer",
        )
        self.cost_pence += cost

    def tool_call(self, step: int, name: str, args: dict, result: dict, ms: int) -> None:
        self._span("tool", step, ms, name=name, args=args, error=result.get("error"))

    def _span(self, kind: str, step: int, ms: int, **details) -> None:
        self.spans.append({"kind": kind, "step": step, "start_ms": self.elapsed_ms, "ms": ms, **details})
        self.elapsed_ms += ms

    def finish(self, stopped: str, answer: str | None) -> None:
        self.stopped, self.answer = stopped, answer

    def summary(self) -> dict:
        models = [s for s in self.spans if s["kind"] == "model"]
        return {
            "goal": self.goal,
            "stopped": self.stopped,
            "model_calls": len(models),
            "tool_calls": len(self.spans) - len(models),
            "input_tokens": sum(s["input_tokens"] for s in models),
            "output_tokens": sum(s["output_tokens"] for s in models),
            "cost_pence": round(self.cost_pence, 3),
            "ms": self.elapsed_ms,
        }

    def save(self, path: Path = LAST) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        data = {**self.summary(), "answer": self.answer, "spans": self.spans}
        path.write_text(json.dumps(data, indent=2) + "\n")


def show(path: Path = LAST) -> str:
    """The last run's trace as text: one line per span, then the totals."""
    if not path.exists():
        return "No trace yet. Run python -m cafe agent first."
    data = json.loads(path.read_text())
    lines = [f"Trace: {data['goal']}"]
    for span in data["spans"]:
        when = f"{span['start_ms']:>5} ms +{span['ms']:>4} ms"
        if span["kind"] == "model":
            what = (
                f"model   {span['input_tokens']:>5} in {span['output_tokens']:>3} out  "
                f"{span['cost_pence']:.3f}p  → {span['decided']}"
            )
        else:
            what = f"tool    {span['name']} {json.dumps(span['args'])}"
            if span["error"]:
                what += f"  ✗ {span['error']}"
        lines.append(f"  step {span['step']}  {when}  {what}")
    lines.append(
        f"Stopped: {data['stopped']} · {data['model_calls']} model calls · {data['tool_calls']} tool calls · "
        f"{data['input_tokens'] + data['output_tokens']:,} tokens · {data['cost_pence']:.3f}p · {data['ms']:,} ms"
    )
    return "\n".join(lines)
