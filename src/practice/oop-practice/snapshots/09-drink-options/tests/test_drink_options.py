from cafe.menu import OatExtraShotCappuccino, OatExtraShotLatte, OatLatte, find_item


def test_oat_milk_costs_40p():
    assert (OatLatte().unit_price(), OatLatte().label()) == (360, "Latte with oat milk")


def test_an_extra_shot_costs_60p():
    item = find_item("extra-shot-latte")
    assert (item.unit_price(), item.label()) == (380, "Latte with an extra shot")


def test_oat_milk_and_an_extra_shot():
    assert (OatExtraShotLatte().unit_price(), OatExtraShotLatte().label()) == (
        420,
        "Latte with oat milk and an extra shot",
    )
    assert OatExtraShotCappuccino().unit_price() == 410


def test_a_large_oat_latte():
    assert (OatLatte(size="large").unit_price(), OatLatte(size="large").label()) == (410, "Large latte with oat milk")
