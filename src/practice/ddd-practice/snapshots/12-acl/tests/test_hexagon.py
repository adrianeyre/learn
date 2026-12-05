"""The hexagon: the café's domain never reaches outside itself.

Ordering, Loyalty, Supplies and the Shared Kernel are the inside. Terminals, files and databases are the outside,
and they plug into the domain's ports through adapters in cafe/adapters/. So the domain can be driven by the
command line or by a test, and keep Orders in memory or in a file, without changing a line.
"""

import ast
from pathlib import Path

ROOT = Path(__file__).parent.parent
INSIDE = ["ordering", "loyalty", "supplies", "shared"]
# The outside world: the café's adapters and wiring, and Python's modules for terminals, files and networks.
# SupplyCo's TradeLink client is outside too: only its Anti-Corruption Layer, cafe/adapters/supplyco.py, uses it.
OUTSIDE = ["cafe.adapters", "cafe.app", "argparse", "http", "json", "os", "pathlib", "socket", "sqlite3", "sys", "urllib"]
OUTSIDE += ["supplyco"]


def inside_files():
    for part in INSIDE:
        yield from sorted((ROOT / "cafe" / part).rglob("*.py"))


def test_the_domain_never_imports_the_outside():
    problems = []
    for path in inside_files():
        for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
            modules = [alias.name for alias in node.names] if isinstance(node, ast.Import) else []
            if isinstance(node, ast.ImportFrom) and node.module:
                modules = [node.module]
            for module in modules:
                if any(module == outside or module.startswith(outside + ".") for outside in OUTSIDE):
                    problems.append(f"{path.relative_to(ROOT).as_posix()}:{node.lineno} imports {module}")
    assert not problems, "\n".join(problems)


def test_the_domain_never_prints():
    problems = [
        f"{path.relative_to(ROOT).as_posix()}:{node.lineno} prints"
        for path in inside_files()
        for node in ast.walk(ast.parse(path.read_text(encoding="utf-8")))
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id == "print"
    ]
    assert not problems, "\n".join(problems)
