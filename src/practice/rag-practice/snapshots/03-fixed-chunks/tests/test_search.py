from cafe.search import search


def test_search_finds_the_chunks_that_share_the_most_words(cafe):
    found = search("Can I bring my dog?")
    assert "Dogs on a lead" in found[0][0].text
