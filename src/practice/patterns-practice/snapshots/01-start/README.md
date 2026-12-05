# Learn Café drinks and orders

A tiny practice repository for the Learn Design Patterns Course: the Learn Café's drinks, discounts,
"order ready" screens, card reader, till and order journey, in plain Python. Each Lesson reshapes one part
of it with a design pattern while the tests keep passing. Try anything: you can always recreate it by
running the setup script again with --force.

    python3 -m venv .venv
    source .venv/bin/activate
    pip install -r requirements.txt
    python -m pytest
    python -m cafe

Each Lesson starts from a tag, so you can start any Lesson in any order:

    git switch --create lesson-3 lesson-3-start
