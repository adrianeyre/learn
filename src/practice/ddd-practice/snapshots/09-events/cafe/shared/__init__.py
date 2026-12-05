"""The Shared Kernel: a small piece of model that every context uses. Change it only when they all agree."""

from cafe.shared.events import EventBus

__all__ = ["EventBus"]
