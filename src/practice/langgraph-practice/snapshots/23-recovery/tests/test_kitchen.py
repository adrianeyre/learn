import asyncio
import os
import subprocess
import sys
from pathlib import Path

import pytest

from cafe import shop
from cafe.kitchen import build
from cafe.pretend_kitchen import PretendKitchen

HERE = Path(__file__).resolve().parents[1]


def order(kitchen):
    return asyncio.run(build().ainvoke({"item": "tea"}, context=kitchen))["answer"]


def test_a_busy_kitchen_is_tried_again():
    kitchen = PretendKitchen("flaky")
    assert order(kitchen) == "Your tea is being made (O-1101)."
    assert kitchen.tries == 3


@pytest.mark.parametrize(
    ("mood", "tries", "why"), [("down", 3, "KitchenBusy"), ("silent", 1, "NodeTimeoutError")]
)
def test_a_kitchen_that_never_works_gets_an_apology(mood, tries, why):
    kitchen = PretendKitchen(mood)
    assert order(kitchen) == f"Sorry, the kitchen can't make your tea just now. ({why})"
    assert kitchen.tries == tries
    assert shop.current.till == []


def test_after_a_power_cut_the_order_is_placed_only_once(tmp_path):
    def cafe(*words):
        command = [sys.executable, "-m", "cafe", "kitchen", "sam", *words]
        env = {**os.environ, "PYTHONPATH": str(HERE), "PYTHONIOENCODING": "utf-8"}
        return subprocess.run(command, cwd=tmp_path, env=env, capture_output=True, encoding="utf-8")

    assert cafe("tea", "--mood", "power-cut").returncode == 1
    assert "Your tea is being made (O-1101)." in cafe("--resume").stdout
    assert len(shop.Shop(tmp_path / "var" / "shop.json").till) == 1
