"""The café's kitchen devices. Each small interface is one thing a device can do."""

from abc import ABC, abstractmethod


class Brewer(ABC):
    @abstractmethod
    def brew(self, drink): ...


class MilkSteamer(ABC):
    @abstractmethod
    def steam_milk(self): ...


class ToastMaker(ABC):
    @abstractmethod
    def toast(self, item): ...


class Descalable(ABC):
    @abstractmethod
    def descale(self): ...


class CoffeeMachine(Brewer, MilkSteamer, Descalable):
    def brew(self, drink):
        return f"Coffee machine brewed a {drink}"

    def steam_milk(self):
        return "Coffee machine steamed the milk"

    def descale(self):
        return "Coffee machine descaled"


class Kettle(Brewer, Descalable):
    def brew(self, drink):
        return f"Kettle boiled water for a {drink}"

    def descale(self):
        return "Kettle descaled"


class Toaster(ToastMaker):
    def toast(self, item):
        return f"Toaster toasted the {item}"


coffee_machine = CoffeeMachine()
kettle = Kettle()
toaster = Toaster()

KITCHEN = [coffee_machine, kettle, toaster]
NEEDS_DESCALING: list[Descalable] = [coffee_machine, kettle]


def descale_all(devices: list[Descalable]):
    return [device.descale() for device in devices]
