"""Docker runs this every few seconds: it fails unless the service on $PORT answers /health with 200."""

import os
from urllib.request import urlopen

with urlopen(f"http://localhost:{os.environ['PORT']}/health", timeout=2) as answer:
    raise SystemExit(0 if answer.status == 200 else 1)
