"""python -m cafe ask "QUESTION": one model call, with no graph."""

from langchain_core.messages import HumanMessage, SystemMessage

from cafe.chat_model import chat_model

HELP = "ask the model one question: one call, no graph and no tools"


def add_arguments(parser) -> None:
    parser.add_argument("question")


def run(args) -> None:
    messages = [
        SystemMessage("You are Ask the Café, the Learn Café's assistant. Answer briefly and kindly."),
        HumanMessage(args.question),
    ]
    print(f"Ask the Café: {chat_model().invoke(messages).text}")
