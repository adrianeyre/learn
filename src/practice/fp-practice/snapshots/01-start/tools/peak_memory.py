"""python tools/peak_memory.py SALES_FILE: run python -m cafe on a sales file, and say how much memory it needed.

The report itself is thrown away; only the most memory Python held at once is printed, for Lesson 9.
"""

import contextlib
import io
import runpy
import sys
import tracemalloc
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
sys.argv = ["cafe", *sys.argv[1:]]

tracemalloc.start()
with contextlib.redirect_stdout(io.StringIO()):
    runpy.run_module("cafe", run_name="__main__")
_, peak = tracemalloc.get_traced_memory()
print(f"Peak memory: {peak / 1_000_000:.1f} MB")
