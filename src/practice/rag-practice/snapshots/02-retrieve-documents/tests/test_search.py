from cafe.search import search


def test_search_finds_the_document_that_shares_the_most_words(cafe):
    assert search("Can I bring my dog?")[0][0].name == "faq.md"
