from sign.interfaces import SignFormatter


class PlainTextFormatter(SignFormatter):
    def __init__(self, heading, indent):
        self.heading = heading
        self.indent = indent

    def format(self, hours):
        lines = [self.heading]
        for days, times in hours.items():
            lines.append(f"{' ' * self.indent}{days}: {times}")
        return "\n".join(lines)
