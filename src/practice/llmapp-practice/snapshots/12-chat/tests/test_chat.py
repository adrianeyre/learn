from cafe.chat import chat


def test_chat_remembers_what_it_means(capsys):
    chat(["Is the flapjack vegan?", "How much is it?"])
    assert capsys.readouterr().out.splitlines()[-1] == "Our flapjack is £2.20."
