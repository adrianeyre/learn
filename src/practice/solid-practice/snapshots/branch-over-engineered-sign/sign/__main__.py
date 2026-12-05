"""Prints the sign for the café window. Run with: python -m sign"""

from sign.factory import SignFactory


def main():
    factory = SignFactory()
    hours = factory.create_source().opening_hours()
    text = factory.create_formatter().format(hours)
    factory.create_output().show(text)


if __name__ == "__main__":
    main()
