"""Optional: send chat messages to a real model instead of the Practice Model.

Nothing in the Lessons needs this. Set these environment variables to try the same code with a real model:

    PRACTICE_MODEL_URL       the endpoint's base URL, such as http://localhost:11434/v1 for Ollama on your computer
    PRACTICE_MODEL_NAME      the model's name at that endpoint, such as llama3.2
    PRACTICE_MODEL_API_KEY   an API key, if the endpoint needs one (a local runner usually doesn't)

It works with any endpoint that accepts the OpenAI-compatible chat completions format. A hosted provider may charge
you for every call. A real model's answers differ from the Practice Model's and from run to run, so they won't match
the Terminal Labs. Embeddings, the re-ranker and token counts always stay with the Practice Model, so your index
doesn't change. Unset PRACTICE_MODEL_URL    to go back.
"""

import json
import os
import urllib.request


def chat(messages: list[dict], temperature: float = 0.0) -> dict:
    url = os.environ["PRACTICE_MODEL_URL"].rstrip("/") + "/chat/completions"
    body = {"model": os.environ.get("PRACTICE_MODEL_NAME", ""), "messages": messages, "temperature": temperature}
    headers = {"Content-Type": "application/json"}
    if os.environ.get("PRACTICE_MODEL_API_KEY"):
        headers["Authorization"] = f"Bearer {os.environ['PRACTICE_MODEL_API_KEY']}"
    request = urllib.request.Request(url, data=json.dumps(body).encode(), headers=headers, method="POST")
    with urllib.request.urlopen(request, timeout=120) as response:
        return json.loads(response.read())
