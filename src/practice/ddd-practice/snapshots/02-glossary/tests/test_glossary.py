"""The code speaks the café's language: it never uses a word from GLOSSARY.md's "Don't say" column."""

import ast
import re
from pathlib import Path

ROOT = Path(__file__).parent.parent
# Python's own method names, such as dict.items(), aren't the café's words.
PYTHON_METHODS = set(dir(dict)) | set(dir(list)) | set(dir(str))


def read_glossary():
    """The café's words (as snake_case) and the words not to say, each mapped to the café word to use."""
    words, dont_say = set(), {}
    for line in (ROOT / "GLOSSARY.md").read_text(encoding="utf-8").splitlines():
        cells = [cell.strip() for cell in line.strip().strip("|").split("|")]
        if len(cells) != 3 or cells[0] in ("Café word", "") or cells[0].startswith("-"):
            continue
        words.add(cells[0].lower().replace(" ", "_"))
        for word in re.findall(r"`(\w+)`", cells[2]):
            dont_say[word] = cells[0]
    return words, dont_say


def names_in(path):
    """Every name the code uses, with its line: variables, functions, classes, attributes and dict keys."""
    for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
        if isinstance(node, ast.Name):
            yield node.lineno, node.id
        elif isinstance(node, ast.Attribute) and node.attr not in PYTHON_METHODS:
            yield node.lineno, node.attr
        elif isinstance(node, (ast.FunctionDef, ast.ClassDef)):
            yield node.lineno, node.name
        elif isinstance(node, ast.arg):
            yield node.lineno, node.arg
        elif isinstance(node, ast.Constant) and isinstance(node.value, str) and re.fullmatch(r"[a-z_]+", node.value):
            yield node.lineno, node.value


def test_the_code_speaks_the_cafes_language():
    words, dont_say = read_glossary()
    found = {}  # word not to say -> the places it's said
    for path in sorted((ROOT / "cafe").rglob("*.py")):
        for line, name in names_in(path):
            rest = re.sub(r"([a-z0-9])([A-Z])", r"\1_\2", name).lower()  # MenuItem is menu_item
            for word in sorted(words, key=len, reverse=True):
                rest = re.sub(rf"{word}s?", "", rest)
            for part in rest.split("_"):
                said = part if part in dont_say else part[:-1] if part.endswith("s") and part[:-1] in dont_say else None
                if said:
                    found.setdefault(said, set()).add(f"{path.relative_to(ROOT).as_posix()}:{line}")
    problems = [
        f"say {dont_say[said]}, not {said}: {', '.join(sorted(places, key=lambda p: (p.split(':')[0], int(p.split(':')[1]))))}"
        for said, places in sorted(found.items())
    ]
    assert not problems, "\n".join(problems)
