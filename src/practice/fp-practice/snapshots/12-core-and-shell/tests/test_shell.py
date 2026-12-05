"""A few tests for the thin shell, with real files. The clock and the audit file are passed in, not mocked."""

from datetime import datetime

from cafe.sales import Sale
from cafe.shell import main, read_prices, read_sales


def test_read_sales_hands_out_one_sale_at_a_time():
    sales = read_sales("data/sales.csv")
    assert next(sales) == Sale("R001", "07:32", "latte", 1, "")
    assert next(sales) == Sale("R001", "07:32", "croissant", 1, "")


def test_read_sales_reads_one_file_after_another():
    sales = tuple(read_sales("data/sales.csv", "data/sales.csv"))
    assert len(sales) == 38
    assert sales[19] == sales[0]


def test_read_prices_reads_the_price_list():
    assert read_prices()["latte"] == 320


def test_main_prints_the_report_and_writes_the_audit(capsys, tmp_path):
    audit = tmp_path / "audit.log"
    main(["data/sales.csv"], audit_file=audit, now=lambda: datetime(2026, 12, 1, 21, 0))
    printed = capsys.readouterr().out.splitlines()
    assert printed[0] == "LEARN CAFE DAILY SALES"
    assert "Total                     £92.86" in printed
    assert printed[-1] == "Printed 2026-12-01 21:00"
    assert len(audit.read_text().splitlines()) == 19
