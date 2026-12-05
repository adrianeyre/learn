from cafe.app import Cafe
from cafe.loyalty import LoyaltyScheme
from cafe.adapters.memory import InMemoryOrderRepository
from cafe.ordering import MENU, Order, OrderPlaced, Till
from cafe.shared import EventBus
from cafe.supplies import CATALOGUE, Quantity, Stockroom, SuppliesReactions
from tests.fakes import FakeSupplier


def placed(customer="C42", menu_items=(("latte", 1), ("croissant", 1)), drinks=1):
    return OrderPlaced(order_number=1, customer=customer, menu_items=menu_items, drinks=drinks, total_pence=580)


def test_placing_an_order_records_order_placed():
    order = Order(1, "C42")
    order.add("latte", MENU["latte"])
    order.add("croissant", MENU["croissant"])

    order.place()

    assert order.pull_events() == [placed()]
    assert order.pull_events() == []


def test_the_till_publishes_what_happened():
    events = EventBus()

    Till(InMemoryOrderRepository(), events).place_order("C42", ["latte", "croissant"])

    assert events.published == [placed()]


def test_loyalty_stamps_the_card_when_an_order_is_placed():
    loyalty = LoyaltyScheme()

    loyalty.when_order_placed(placed(drinks=3))

    assert loyalty.card("C42").stamps == 3


def test_supplies_uses_the_ingredients_when_an_order_is_placed():
    stockroom = Stockroom()

    SuppliesReactions(stockroom, CATALOGUE, FakeSupplier()).when_order_placed(placed())

    assert stockroom.stock["milk"] == Quantity(5750, "ml")
    assert [str(purchase_order) for purchase_order in stockroom.purchase_orders] == ["2 × box of 12 croissants"]


def test_a_new_reaction_needs_no_change_to_ordering():
    cafe = Cafe(InMemoryOrderRepository(), FakeSupplier())
    kitchen_screen = []
    cafe.events.subscribe(OrderPlaced, kitchen_screen.append)

    cafe.place_order("C42", ["latte", "croissant"])

    assert [event.order_number for event in kitchen_screen] == [1]


def test_supplies_sends_purchase_orders_to_the_supplier():
    supplier = FakeSupplier()
    supplies = SuppliesReactions(Stockroom(), CATALOGUE, supplier)

    supplies.when_order_placed(placed())

    assert [str(purchase_order) for purchase_order in supplier.sent] == ["2 × box of 12 croissants"]
    assert [str(confirmation) for confirmation in supplies.confirmations.values()] == ["FAKE-1, confirmed"]
