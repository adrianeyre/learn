from cafe.supplies import CATALOGUE, Pack, PurchaseOrder, Quantity, Stockroom, plan_restock


def test_nothing_is_bought_while_stock_is_above_its_reorder_levels():
    assert plan_restock(Stockroom(), CATALOGUE) == []


def test_restocking_buys_whole_packs_up_to_the_full_level():
    stockroom = Stockroom()
    stockroom.use({"croissant": 1})  # 3 left; the Full Level is 16, so 13 short

    assert plan_restock(stockroom, CATALOGUE) == [PurchaseOrder("croissant", 2, CATALOGUE["croissant"])]


def test_the_plan_follows_the_catalogue_packs():
    stockroom = Stockroom()
    stockroom.use({"croissant": 1})
    singles = {"croissant": Pack("single croissant", Quantity(1, "pieces"))}

    assert [str(purchase_order) for purchase_order in plan_restock(stockroom, singles)] == ["13 × single croissant"]


def test_an_ingredient_already_on_order_isnt_bought_again():
    stockroom = Stockroom()
    stockroom.use({"croissant": 1})
    stockroom.record(plan_restock(stockroom, CATALOGUE)[0])

    assert plan_restock(stockroom, CATALOGUE) == []
