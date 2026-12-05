from sign.interfaces import HoursSource


class FixedHoursSource(HoursSource):
    def __init__(self, hours):
        self.hours = hours

    def opening_hours(self):
        return dict(self.hours)
