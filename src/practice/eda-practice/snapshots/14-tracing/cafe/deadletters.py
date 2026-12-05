"""Dead letters: deliveries that failed, kept so they can be looked at and tried again instead of being lost."""

import json
import os


class DeadLetters:
    def __init__(self, path=None):
        self.path = path
        self.letters = []
        if path and os.path.exists(path):
            with open(path, encoding="utf-8") as file:
                self.letters = [json.loads(line) for line in file if line.strip()]

    def add(self, event, handler, error):
        self.letters.append({"event_id": event.id, "type": type(event).__name__, "handler": handler, "error": str(error)})
        self.save()

    def remove(self, letter):
        self.letters.remove(letter)
        self.save()

    def save(self):
        if self.path:
            with open(self.path, "w", encoding="utf-8") as file:
                file.writelines(json.dumps(letter) + "\n" for letter in self.letters)
