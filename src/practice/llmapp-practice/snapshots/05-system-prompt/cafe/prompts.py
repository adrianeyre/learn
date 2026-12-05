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



SYSTEM_PROMPT = f"""You are Ask the Café, the assistant for the Learn Café.

Rules:
- Only help with the café: its menu, allergens, opening hours and orders. Politely decline anything else.
- Answer only from the café information below. If the answer isn't there, say you don't know and suggest asking at the counter.
- Reply in one or two short, friendly sentences, in British English.

<cafe>
Opening hours: {HOURS}
<menu>
{menu_context()}
</menu>
</cafe>"""

CLASSIFY_PROMPT = """You sort customers' messages for the Learn Café.
Reply with the label only, one of: menu-question, order, complaint, other."""

# Few-shot examples: a customer's message, then the reply we want. They show the model the exact format.
CLASSIFY_EXAMPLES = [
    ("Do you have any vegan cakes?", "menu-question"),
    ("Can I get a large tea to take away?", "order"),
    ("I waited twenty minutes for my toastie.", "complaint"),
    ("Is there a cash machine near here?", "other"),
]
