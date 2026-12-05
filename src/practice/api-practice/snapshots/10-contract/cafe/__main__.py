"""Run the café's API from a terminal.

python -m cafe serve [--port 8000]   serve the API on your own computer
python -m cafe openapi               print the OpenAPI document that describes it
"""

import argparse
import json

import uvicorn


def main():
    parser = argparse.ArgumentParser(prog="python -m cafe")
    parser.add_argument("command", choices=["serve", "openapi"])
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    if args.command == "openapi":
        from cafe.app import app

        print(json.dumps(app.openapi(), indent=2, ensure_ascii=False))
        return
    # 127.0.0.1 means "this computer only": nothing else on your network can reach it.
    uvicorn.run("cafe.app:app", host="127.0.0.1", port=args.port)


main()
