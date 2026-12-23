"""Replays the LangGraph Course's Terminal Labs and checks every output is exactly what the Lab shows. Run by test.sh.

    python check_labs.py                       every Lesson, each in a fresh repository
    python check_labs.py state-and-reducers    one or more Lessons, by slug
    python check_labs.py --in-turn             every Lesson one after another in one repository, as a Learner would
    python check_labs.py --fill SLUG ...       writes what the commands really print into the Labs, for authors

A Lab's Steps run in one shell, so `export` and background programs last between Steps. Steps that build the repository
or set up Python are skipped: the replay uses this Python's virtual environment, and the one in SERVER_BIN for the
Lessons that need the LangGraph CLI. PRACTICE_MODEL_STRICT makes any prompt with no authored answer an error, so a Lab
can't show the Practice Model's fallback by accident.
"""

import fcntl
import os
import re
import subprocess
import sys
import tempfile
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path

import yaml

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
LABS = ROOT / "src/content/labs/langgraph"
COURSE = ROOT / "src/content/courses/langgraph.yaml"
SERVER_LESSON = "the-cli-and-local-server"  # the only one that starts the local server
SERVER_LESSONS = {SERVER_LESSON, "getting-ready-for-production"}
SKIP = re.compile(r"^(python3? -m venv |source |deactivate|pip3? install|bash learn/|cd |git clone )")
END = "<<end of step>>"


def environment(slug: str) -> dict[str, str]:
    env = {k: v for k, v in os.environ.items() if not k.startswith(("LANGSMITH_", "LANGCHAIN_", "PRACTICE_MODEL_"))}
    # pytest prints longer lines when CI or BUILD_NUMBER is set, and Learners have neither.
    for name in ("OPENAI_API_KEY", "ANTHROPIC_API_KEY", "CI", "BUILD_NUMBER"):
        env.pop(name, None)
    bin_folder = os.environ.get("SERVER_BIN") if slug in SERVER_LESSONS else str(Path(sys.executable).parent)
    env.update(
        PATH=f"{bin_folder}:{env['PATH']}",
        PRACTICE_MODEL_STRICT="1",
        LANGGRAPH_NO_VERSION_CHECK="true",  # or `langgraph dev` asks PyPI for a newer version
        PYTHONDONTWRITEBYTECODE="1",
        PYTHONIOENCODING="utf-8",
        COLUMNS="80",
        PYTEST_ADDOPTS="-p no:cacheprovider",
        LC_ALL="en_GB.UTF-8" if sys.platform == "darwin" else "C.UTF-8",
    )
    return env


def new_repository(folder: Path) -> Path:
    subprocess.run(["bash", str(HERE / "setup.sh")], cwd=folder, check=True, stdout=subprocess.DEVNULL)
    return (folder / "learn-langgraph-practice").resolve()


def normal(text: str, repository: Path | None = None, exact: bool = False) -> str:
    """The repository at /home/you, and no trailing spaces or blank lines at the end. Unless `exact`, how long tests
    took and Python's patch version become the same every time too."""
    if repository:
        text = text.replace(str(repository), "/home/you/learn-langgraph-practice")
    if not exact:
        text = re.sub(r" in \d+\.\d+s", " in 0.00s", text)
        text = re.sub(r"^Python 3\.\d+\.\d+$", "Python 3.x.x", text, flags=re.MULTILINE)
    return "\n".join(line.rstrip() for line in text.split("\n")).rstrip("\n")


class Shell:
    """One bash for a whole Lab."""

    def __init__(self, repository: Path, slug: str) -> None:
        self.process = subprocess.Popen(
            ["bash", "--noprofile", "--norc"],
            cwd=repository,
            env=environment(slug),
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            encoding="utf-8",
        )

    def run(self, command: str) -> str:
        self.process.stdin.write(f"{command}\nprintf '\\n%s\\n' '{END}'\n")
        self.process.stdin.flush()
        lines = []
        for line in self.process.stdout:
            if line.rstrip("\n") == END:
                break
            lines.append(line)
        return "".join(lines)[:-1]  # the newline printed before END

    def close(self) -> None:
        self.process.stdin.close()
        self.process.wait(timeout=30)


@contextmanager
def alone(slug: str) -> Iterator[None]:
    """The local server always uses port 2024, so test.sh's two replays take turns at its Lesson."""
    if slug != SERVER_LESSON:
        yield
        return
    with open(Path(tempfile.gettempdir()) / "learn-langgraph-server.lock", "w", encoding="utf-8") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        yield


def replay(slug: str, repository: Path) -> tuple[int, list[str], list[str]]:
    """How many Steps ran, what was wrong, and every output in order ('' for the skipped ones)."""
    ran, problems, outputs = 0, [], []
    for lab in yaml.safe_load((LABS / f"{slug}.yaml").read_text(encoding="utf-8"))["labs"]:
        shell = Shell(repository, slug)
        for number, step in enumerate(lab["steps"], start=1):
            command = step["accept"][0]
            if SKIP.match(command):
                outputs.append(None)
                continue
            ran += 1
            real = shell.run(command)
            got = normal(real, repository)
            outputs.append(normal(real, repository, exact=True))
            want = normal(step.get("output") or "")
            if got != want:
                problems.append(f"{slug} › {lab['id']} › step {number}: {command}\n--- Lab\n{want}\n--- real\n{got}\n")
        shell.close()
    return ran, problems, outputs


def fill(slug: str, outputs: list[str | None]) -> None:
    """Replace each Step's `output:` with what really happened."""
    path = LABS / f"{slug}.yaml"
    lines, result, number, skipping = path.read_text(encoding="utf-8").split("\n"), [], 0, False
    for line in lines:
        if skipping and (not line.strip() or line.startswith(" " * 10)):
            continue
        skipping = False
        if line.startswith("        output:"):
            output, number = outputs[number], number + 1
            if output is not None:
                skipping = True
                body = output.split("\n")
                mark = "|2" if body[0].startswith(" ") else "|"
                result += [f"        output: {mark}", *[f"          {b}".rstrip() for b in body]] if output else [
                    "        output: ''"
                ]
                continue
        result.append(line)
    path.write_text("\n".join(result), encoding="utf-8")


def main(arguments: list[str]) -> int:
    in_turn, filling = "--in-turn" in arguments, "--fill" in arguments
    slugs = [a for a in arguments if not a.startswith("--")]
    slugs = slugs or [s for s in yaml.safe_load(COURSE.read_text(encoding="utf-8")).get("lessons") or []]
    total, wrong = 0, []
    with tempfile.TemporaryDirectory() as folder:
        shared = new_repository(Path(folder)) if in_turn else None
        for slug in slugs:
            with alone(slug), tempfile.TemporaryDirectory() as own:
                ran, problems, outputs = replay(slug, shared or new_repository(Path(own)))
            if filling:
                fill(slug, outputs)
            total += ran
            wrong += problems
    for problem in [] if filling else wrong:
        print(f"✗ {problem}")
    how = ", taking the Lessons in turn" if in_turn else ""
    print(f"{'✗' if wrong else '✓'} {total - len(wrong)} of {total} Lab Steps print exactly what the Labs show{how}")
    return 1 if wrong and not filling else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
