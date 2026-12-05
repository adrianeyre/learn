"""Every prompt the assistant sends, in one place, so a change to a prompt is easy to find, review and test."""

from __future__ import annotations

from .menu import HOURS, MENU


def menu_context() -> str:
    """The menu as the model sees it: names, allergens and milk options. Prices live in the till, not the prompt."""
    lines = []
    for item in MENU.values():
        allergens = ", ".join(item.allergens) if item.allergens else "no common allergens"
        notes = [f"contains {allergens}"]
        if item.vegan:
            notes.append("vegan")
        if item.milk_drink:
            notes.append("can be made with oat or soya milk")
        lines.append(f"- {item.name}: {'; '.join(notes)}")
    return "\n".join(lines)


def question_prompt(question: str) -> str:
    """A clear prompt: the task, the context, the customer's input between delimiters, and the output format."""
    return f"""Answer a customer's question about the Learn Café.
Use only the café information between the <cafe> tags. If the answer isn't there, say you don't know and suggest asking at the counter.

<cafe>
Opening hours: {HOURS}
<menu>
{menu_context()}
</menu>
</cafe>

The customer's question is between the <question> tags:
<question>
{question}
</question>

Reply in one or two short, friendly sentences, in British English."""
