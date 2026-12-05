from cafe.handmade.loyalty_tree import LoyaltyTree
from cafe.samples import loyalty_points


def test_find_a_members_points():
    tree = LoyaltyTree.from_pairs([("LC-00001", 50), ("LC-00002", 30), ("LC-00003", 70), ("LC-00004", 60)])
    assert tree.find(60) == ("LC-00004", 3)  # 50, then right to 70, then left to 60
    assert tree.find(55) == (None, 3)
    assert len(tree) == 4


def test_in_order_walk_is_lowest_points_first():
    pairs = loyalty_points(1000)
    assert LoyaltyTree.from_pairs(pairs).in_order() == sorted(pairs, key=lambda pair: pair[1])


def test_the_leaderboard_is_highest_first():
    tree = LoyaltyTree.from_pairs([("LC-00001", 50), ("LC-00002", 30), ("LC-00003", 70), ("LC-00004", 60)])
    assert tree.top(3) == [("LC-00003", 70), ("LC-00004", 60), ("LC-00001", 50)]


def test_shuffled_members_make_a_bushy_tree():
    tree = LoyaltyTree.from_pairs(loyalty_points(1000))
    assert tree.height() < 30  # a perfectly balanced tree of 1,000 would have 10 levels
    assert tree.find(9990)[1] < 30


def test_members_added_in_points_order_make_one_long_line():
    tree = LoyaltyTree.from_pairs(loyalty_points(1000, in_order=True))
    assert tree.height() == 1000
    assert tree.find(9990) == ("LC-00999", 1000)


def test_an_empty_tree():
    tree = LoyaltyTree()
    assert tree.find(10) == (None, 0)
    assert tree.in_order() == []
    assert tree.height() == 0
