"""Where does this belong? The code keeps to CONTEXT_MAP.md."""

import ast
from pathlib import Path

ROOT = Path(__file__).parent.parent
CONTEXTS = ["ordering", "loyalty", "supplies"]
# Which other contexts each context may use. Ordering is upstream of both, so it uses neither.
MAY_USE = {"ordering": set(), "loyalty": {"ordering"}, "supplies": {"ordering"}}


def imports_in(path):
    """Every module a file imports, with its line."""
    for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
        if isinstance(node, ast.ImportFrom) and node.module:
            yield node.lineno, node.module
        elif isinstance(node, ast.Import):
            for alias in node.names:
                yield node.lineno, alias.name


def cafe_imports(context):
    """Every import of another part of the café from inside a context."""
    for path in sorted((ROOT / "cafe" / context).rglob("*.py")):
        for line, module in imports_in(path):
            parts = module.split(".")
            if parts[0] == "cafe" and len(parts) > 1 and parts[1] != context:
                yield f"{path.relative_to(ROOT).as_posix()}:{line}", parts


def test_contexts_only_use_the_contexts_the_map_allows():
    problems = [
        f"{where} uses {parts[1].title()}, but {context.title()} may not"
        for context in CONTEXTS
        for where, parts in cafe_imports(context)
        if parts[1] in CONTEXTS and parts[1] not in MAY_USE[context]
    ]
    assert not problems, "\n".join(problems)


def test_contexts_only_use_each_other_through_the_front_door():
    problems = [
        f"{where} reaches into {'.'.join(parts)}: use cafe.{parts[1]} instead"
        for context in CONTEXTS
        for where, parts in cafe_imports(context)
        if parts[1] in CONTEXTS and len(parts) > 2
    ]
    assert not problems, "\n".join(problems)
