"""The Practice Model's fixed embeddings, and its re-ranker.

A real embedding model learns hundreds of dimensions from billions of words, and nobody can say what any one of them
means. The Practice Model has 20 dimensions, written by hand so you can read them: 16 are ideas from the café's world
(nuts, milk, gluten, coffee, opening hours and so on), and 4 catch every other word. Each word adds to the ideas it's
about, and the vector is scaled to a length of 1, so two texts about the same ideas point the same way however long
they are. A word the Practice Model doesn't know (such as "lupin" or "tahini") still counts, but only in one of the 4
catch-all dimensions, chosen from its letters, so the same word always lands in the same place.

The embedding model is called `practice-embed-1`. Set LEARN_EMBED_MODEL=practice-embed-2 to use its successor, which
weights the same ideas differently, so its vectors can't be compared with practice-embed-1's (Lesson 10).
"""

import math
import os
import re

MODELS = ("practice-embed-1", "practice-embed-2")

IDEAS = {
    "nuts": "nut nuts almond almonds hazelnut hazelnuts walnut walnuts peanut peanuts pecan pistachio praline",
    "milk": "milk dairy butter cream cheese yoghurt lactose whole",
    "gluten": "gluten wheat flour coeliac coeliacs celiac bread sourdough barley rye spelt",
    "egg": "egg eggs",
    "vegan": "vegan vegans plant oat oats soya soy",
    "seeds": "sesame seed seeds",
    "coffee": "coffee coffees espresso americano latte lattes cappuccino mocha flat white beans roasters blend",
    "drinks": "tea teas earl grey breakfast juice drink drinks hot",
    "bakes": "bake bakes baked bakery cake cakes brownie brownies croissant croissants scone scones pastry drizzle",
    "lunch": "lunch toastie toasties wrap wraps soup soups sandwich hummus tomato",
    "price": "price prices cost costs pay paid much cheap expensive kilo",
    "hours": "open opening close closing closed hours monday tuesday wednesday thursday friday saturday sunday weekend",
    "suppliers": "supplier suppliers deliver delivers delivery delivered hearth hive farm cash carry",
    "allergy": "allergy allergies allergen allergens allergic contain contains safe free traces intolerant",
    "visiting": "book booking bookings table tables group groups wifi password card cards phones dog dogs lead bowl",
    "season": "seasonal special specials pumpkin spice autumn november cinnamon syrup",
}
# Words about two ideas count half to each.
SHARED = {"chocolate": ("bakes", "drinks"), "orange": ("bakes", "drinks"), "lemon": ("bakes", "drinks")}
OTHER = 4
DIMENSIONS = (*IDEAS, *(f"other-{n}" for n in range(1, OTHER + 1)))
STOPWORDS = set(
    "a an and are as at be but by can do does for from has have how i if in is it its me my no not of on or our "
    "so that the their them there these they this to was we what when which who will with would you your".split()
)
_WORDS = re.compile(r"[a-z0-9£.]+")
_WEIGHTS = {"practice-embed-1": 1.0, "practice-embed-2": 0.4}


def model_name() -> str:
    """The embedding model in use: practice-embed-1, unless LEARN_EMBED_MODEL says otherwise."""
    name = os.environ.get("LEARN_EMBED_MODEL", MODELS[0])
    if name not in MODELS:
        raise ValueError(f"unknown embedding model {name!r}: choose {' or '.join(MODELS)}")
    return name


def _singular(word: str) -> str:
    """A rough singular, so "coeliacs" matches "coeliac": drop a final s from longer words (but not "ss")."""
    return word[:-1] if len(word) > 4 and word.endswith("s") and not word.endswith("ss") else word


def words(text: str) -> list[str]:
    """The lower-case words in `text`, in the singular, without stopwords or full stops at the end."""
    found = (_singular(w.strip(".")) for w in _WORDS.findall(text.lower()))
    return [w for w in found if w and w not in STOPWORDS]


_IDEA_OF = {_singular(word): idea for idea, listed in IDEAS.items() for word in listed.split()}


def _other(word: str) -> str:
    return f"other-{sum(map(ord, word)) % OTHER + 1}"


def embed(text: str, model: str | None = None) -> list[float]:
    """The embedding of `text`: 20 numbers, scaled so the vector's length is 1."""
    model = model or model_name()
    counts = dict.fromkeys(DIMENSIONS, 0.0)
    for word in words(text):
        if word in SHARED:
            for idea in SHARED[word]:
                counts[idea] += 0.5
        elif word in _IDEA_OF:
            counts[_IDEA_OF[word]] += 1.0
        else:
            counts[_other(word)] += 0.5
    if model == "practice-embed-2":
        # The successor model: the same ideas in a different order, weighted differently.
        values = list(counts.values())
        counts = dict(zip(DIMENSIONS, values[7:] + values[:7]))
    weight = _WEIGHTS[model]
    vector = [value * (weight if name.startswith("other") else 1.0) for name, value in counts.items()]
    length = math.sqrt(sum(v * v for v in vector)) or 1.0
    return [round(v / length, 4) for v in vector]


def rerank(question: str, texts: list[str]) -> list[float]:
    """The Practice Model's re-ranker: a score for how well each text answers the question.

    A real re-ranker (a "cross-encoder") reads the question and a text together. This stand-in adds two things: how
    close their meanings are (the cosine of their embeddings), and how many of the question's own words appear in the
    text, so the chunk about the very thing asked about (the brownie, not just any bake) comes first.
    """
    asked = set(words(question))
    q = embed(question)
    scores = []
    for text in texts:
        meaning = sum(a * b for a, b in zip(q, embed(text)))
        found = asked & set(words(text))
        scores.append(round(meaning + len(found) / max(len(asked), 1), 3))
    return scores
