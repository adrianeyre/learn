# Learn Café ordering system

A tiny practice repository for the Learn SOLID Principles Course. It starts tangled on purpose: each
Lesson refactors it one principle at a time. Try anything: you can always recreate it by running the
setup script again with --force.

    python3 -m venv .venv
    source .venv/bin/activate
    pip install -r requirements.txt
    python -m pytest
    python -m cafe latte scone --discount STAFF

Each Lesson starts from a tag, so you can start any Lesson in any order:

    git switch --create lesson-2 lesson-2-start
