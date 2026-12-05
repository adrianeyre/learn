"""The chalkboard by the door, showing today's special. Built with every pattern we know, just in case."""

from abc import ABC, abstractmethod

from cafe.money import format_price


class SignFormatter(ABC):
    """Strategy, in case we ever want to format signs another way."""

    @abstractmethod
    def format(self, text, price): ...


class ChalkboardFormatter(SignFormatter):
    def format(self, text, price):
        return f"Today's special: {text}, only {price}"


class SignListener(ABC):
    """Observer, in case anything ever wants to know when a sign is drawn."""

    @abstractmethod
    def sign_drawn(self, text): ...


class Sign(ABC):
    @abstractmethod
    def render(self): ...


class SpecialSign(Sign):
    def __init__(self, drink, formatter):
        self.drink = drink
        self.formatter = formatter
        self.listeners = []

    def subscribe(self, listener):
        self.listeners.append(listener)

    def render(self):
        text = self.formatter.format(self.drink.description(), format_price(self.drink.cost()))
        for listener in self.listeners:
            listener.sign_drawn(text)
        return text


class SignFactory(ABC):
    """Abstract Factory, in case we ever have more than one kind of sign."""

    @abstractmethod
    def create_sign(self, drink): ...


class ChalkboardSignFactory(SignFactory):
    def create_sign(self, drink):
        return SpecialSign(drink, ChalkboardFormatter())


class SignFactoryProvider:
    """Singleton, so there is only ever one place to get a sign factory from."""

    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    def get_factory(self):
        return ChalkboardSignFactory()


def special_sign(drink):
    return SignFactoryProvider().get_factory().create_sign(drink).render()
