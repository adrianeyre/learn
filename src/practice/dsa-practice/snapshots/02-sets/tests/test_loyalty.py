import pytest

from cafe.loyalty import LoyaltyClub


def test_members_are_members():
    club = LoyaltyClub.with_members(10_000)
    assert club.is_member("LC-00000")
    assert club.is_member("LC-09999")
    assert not club.is_member("LC-10000")


def test_members_are_kept_in_a_set():
    assert isinstance(LoyaltyClub.with_members(3).members, set)


def test_joining_twice_makes_one_member():
    club = LoyaltyClub()
    club.join("LC-00042")
    club.join("LC-00042")
    assert club.is_member("LC-00042")
    assert len(club.members) == 1


def test_only_members_collect_points():
    club = LoyaltyClub(["LC-00001"])
    club.add_points("LC-00001", 10)
    club.add_points("LC-00001", 5)
    assert club.points == {"LC-00001": 15}
    with pytest.raises(KeyError):
        club.add_points("LC-99999", 10)


def test_the_leaderboard_shows_the_most_points_first():
    club = LoyaltyClub(["LC-00001", "LC-00002", "LC-00003", "LC-00004"])
    for card, points in [("LC-00001", 40), ("LC-00002", 90), ("LC-00003", 60), ("LC-00004", 10)]:
        club.add_points(card, points)
    assert club.leaderboard(top=3) == [("LC-00002", 90), ("LC-00003", 60), ("LC-00001", 40)]
