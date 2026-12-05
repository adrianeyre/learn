from sign.formatters import PlainTextFormatter
from sign.outputs import ConsoleOutput
from sign.sources import FixedHoursSource

OPENING_HOURS = {
    "Monday to Friday": "7:30am to 5pm",
    "Saturday": "9am to 4pm",
    "Sunday": "10am to 2pm",
}


class SignFactory:
    def create_source(self):
        return FixedHoursSource(OPENING_HOURS)

    def create_formatter(self):
        return PlainTextFormatter(heading="Learn Café is open", indent=2)

    def create_output(self):
        return ConsoleOutput()
