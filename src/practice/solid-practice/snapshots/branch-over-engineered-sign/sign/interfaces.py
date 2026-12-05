from abc import ABC, abstractmethod


class HoursSource(ABC):
    @abstractmethod
    def opening_hours(self): ...


class SignFormatter(ABC):
    @abstractmethod
    def format(self, hours): ...


class SignOutput(ABC):
    @abstractmethod
    def show(self, text): ...
