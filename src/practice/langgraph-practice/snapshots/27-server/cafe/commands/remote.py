"""python -m cafe remote "MESSAGE" [--approve | --reject]: talk to the agent on the local server (Lesson 15)."""

from langgraph_sdk import get_sync_client

HELP = "send a message to the agent on the local server, and answer it if it pauses for a person"
SERVER = "http://127.0.0.1:2024"


def add_arguments(parser) -> None:
    parser.add_argument("message")
    answer = parser.add_mutually_exclusive_group()
    answer.add_argument("--approve", dest="answer", action="store_const", const="approve")
    answer.add_argument("--reject", dest="answer", action="store_const", const="reject")


def run(args) -> None:
    client = get_sync_client(url=SERVER)
    thread = client.threads.create()  # one conversation, saved by the server
    start = {"messages": [{"role": "user", "content": args.message}]}
    state = client.runs.wait(thread["thread_id"], "cafe", input=start)

    waiting = client.threads.get(thread["thread_id"])["status"] == "interrupted"
    print(f"thread status: {'interrupted' if waiting else 'idle'}")
    if waiting:
        for request in state["__interrupt__"][0]["value"]:
            print(f"⏸ waiting: {', '.join(f'{key}: {value}' for key, value in request.items())}")
        if not args.answer:
            return
        print(f"resuming with: {args.answer}")
        state = client.runs.wait(thread["thread_id"], "cafe", command={"resume": {"type": args.answer}})
    print(f"Ask the Café: {state['messages'][-1]['content']}")
