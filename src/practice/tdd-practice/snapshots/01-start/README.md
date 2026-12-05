# Learn Café loyalty card

A tiny practice repository for the Learn Test-Driven Development Course. It starts nearly empty: in the
Lessons you test-drive the café's loyalty card, one small test at a time. Every customer gets a stamp for
each drink, and every 8 stamps earn a free drink. Try anything: you can always recreate it by running the
setup script again with --force.

    python3 -m venv .venv
    source .venv/bin/activate
    pip install -r requirements.txt
    python -m pytest

Each Lesson starts from a tag, so you can start any Lesson in any order:

    git switch --create lesson-3 lesson-3-start
