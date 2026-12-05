from sign.interfaces import SignOutput


class ConsoleOutput(SignOutput):
    def show(self, text):
        print(text)
