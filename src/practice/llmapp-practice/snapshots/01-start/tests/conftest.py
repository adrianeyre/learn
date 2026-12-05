"""The tests talk to the Practice Model without its pauses, and never to a real model."""

import os

os.environ["PRACTICE_MODEL_DELAY"] = "0"
os.environ.pop("LEARN_MODEL_URL", None)
os.environ.pop("PRACTICE_MODEL_FAULTS", None)
