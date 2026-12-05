"""Checks the How LLMs Work Terminal Labs against the Practice Model (ADR 0023). Run by test.sh, from inside a fresh
learn-llm-practice at `main`:

    python check_labs.py path/to/src/content/labs/how-llms-work

For every Lab Step whose model answer (its first `accept`) is a `python -m cafe` command, or `cat` or `sed` of a data
file or a notes file such as IDEAS.md, it runs the command and checks it prints exactly the Step's `output`. For every `python -m cafe ask` command, it also checks the prompt has
an authored answer, so a Lab can never show the Practice Model's fallback by accident.

The labs files are read with a small parser for the shape they always have (Python has no YAML parser built in).
"""

from __future__ import annotations

import json
import re
import shlex
import subprocess
import sys
from pathlib import Path


def scalar(text: str) -> str:
    """A one-line YAML scalar: plain, 'single-quoted' or "double-quoted"."""
    text = text.strip()
    if text.startswith("'") and text.endswith("'"):
        return text[1:-1].replace("''", "'")
    if text.startswith('"') and text.endswith('"'):
        return json.loads(text)
    return text


def steps(path: Path) -> list[dict[str, str]]:
    """Each Lab Step's first `accept` and its `output`."""
    lines = path.read_text(encoding="utf-8").splitlines()
    found: list[dict[str, str]] = []
    step: dict[str, str] = {}
    i = 0
    while i < len(lines):
        line = lines[i]
        indent = len(line) - len(line.lstrip())
        stripped = line.strip()
        if re.match(r"- guide:", stripped):
            step = {}
            found.append(step)
        elif re.match(r"(- )?(extras|steps|id):", stripped):
            step = {}  # extras (commands that work at any time) and a new Lab's fields belong to no Lab Step
        if stripped == "accept:" and step is not None:
            j = i + 1
            while j < len(lines) and lines[j].strip().startswith("- "):
                if "accept" not in step:
                    step["accept"] = scalar(lines[j].strip()[2:])
                j += 1
        match = re.match(r"output:\s*(.*)$", stripped)
        if match and step is not None:
            rest = match.group(1)
            if rest.startswith("|"):
                block = []
                j = i + 1
                while j < len(lines) and (not lines[j].strip() or len(lines[j]) - len(lines[j].lstrip()) > indent):
                    block.append(lines[j])
                    j += 1
                while block and not block[-1].strip():
                    block.pop()
                indicator = re.match(r"\|[-+]?(\d)", rest)
                if indicator:  # |2: the text is indented exactly 2 more than the key, so its own spaces are kept
                    width = indent + int(indicator.group(1))
                else:
                    width = min(len(b) - len(b.lstrip()) for b in block if b.strip()) if block else 0
                step["output"] = "\n".join(b[width:] for b in block)
                i = j
                continue
            step["output"] = scalar(rest)
        i += 1
    return found


def main(folder: str) -> int:
    problems = []
    checked = 0
    for path in sorted(Path(folder).glob("*.yaml")):
        for step in steps(path):
            command = step.get("accept", "")
            argv = shlex.split(command) if command else []
            if command.startswith("python -m cafe"):
                run = [sys.executable, *argv[1:]]
            elif argv[:1] in (["cat"], ["sed"]) and re.fullmatch(r"(data/[\w.-]+|[A-Z-]+\.md)", argv[-1]):
                run = argv  # Files that are the same at every tag that has them: the café's data and its notes.
            else:
                continue
            result = subprocess.run(run, capture_output=True, text=True, check=False)
            got = (result.stdout + result.stderr).rstrip("\n")
            want = step.get("output", "").rstrip("\n")
            checked += 1
            if got != want:
                problems.append(f"{path.name}: `{command}` prints\n{got}\nbut the Lab shows\n{want}")
            if argv[3:4] == ["ask"] and "--raw" not in argv:
                raw = subprocess.run([sys.executable, *argv[1:], "--raw"], capture_output=True, text=True, check=False)
                if not json.loads(raw.stdout)["practice_model"]["authored"]:
                    problems.append(f"{path.name}: `{command}` has no authored answer")
    for problem in problems:
        print(f"✗ {problem}\n")
    print(f"Checked {checked} commands in the Terminal Labs: {len(problems)} problem(s)")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
