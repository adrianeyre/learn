"""The café's kitchen devices."""

from abc import ABC, abstractmethod


class KitchenDevice(ABC):
    """Everything a kitchen device might do."""

    @abstractmethod
    def brew(self, drink): ...

    @abstractmethod
    def steam_milk(self): ...

    @abstractmethod
    def toast(self, item): ...

    @abstractmethod
    def descale(self): ...


class CoffeeMachine(KitchenDevice):
    def brew(self, drink):
        return f"Coffee machine brewed a {drink}"

    def steam_milk(self):
        return "Coffee machine steamed the milk"

    def toast(self, item):
        raise NotImplementedError("a coffee machine can't toast")

    def descale(self):
        return "Coffee machine descaled"


class Kettle(KitchenDevice):
    def brew(self, drink):
        return f"Kettle boiled water for a {drink}"

    def steam_milk(self):
        raise NotImplementedError("a kettle can't steam milk")

    def toast(self, item):
        raise NotImplementedError("a kettle can't toast")

    def descale(self):
        return "Kettle descaled"


class Toaster(KitchenDevice):
    def brew(self, drink):
        raise NotImplementedError("a toaster can't brew")

    def steam_milk(self):
        raise NotImplementedError("a toaster can't steam milk")

    def toast(self, item):
        return f"Toaster toasted the {item}"

    def descale(self):
        raise NotImplementedError("a toaster doesn't need descaling")


KITCHEN = [CoffeeMachine(), Kettle(), Toaster()]


def descale_all(devices):
    return [device.descale() for device in devices]
