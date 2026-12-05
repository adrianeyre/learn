from cafe.adapters.memory import InMemoryOrderRepository
from cafe.app import Cafe
from tests.fakes import FakeSupplier


def test_an_order_at_the_counter_updates_loyalty_and_supplies():
    cafe = Cafe(InMemoryOrderRepository(), FakeSupplier())

    cafe.place_order("C42", ["latte", "croissant"])

    assert cafe.loyalty.card("C42").stamps == 1
    assert [str(purchase_order) for purchase_order in cafe.stockroom.purchase_orders] == ["2 × box of 12 croissants"]


def test_the_command_line_drives_the_same_cafe(capsys):
    from cafe.adapters.cli import main

    main(["order", "latte", "--customer", "C42"])

    assert "Order 1 for C42: 1 × Latte" in capsys.readouterr().out
