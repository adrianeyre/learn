"""The café's tools for reading telemetry, checked against telemetry saved from a real run, in tests/data/."""

import pathlib

from cafe import metrics_report, slo, spans, waterfall

DATA = pathlib.Path(__file__).parent / "data"
TELEMETRY = DATA / "telemetry"
SLOW = "7ce628d36ab2e5d125b2fdd2db810b81"  # C-1004's flat white with oat milk
FAILED = "ab22cee6344f4bdd25a5bcbefa4e9081"  # a blueberry muffin


def test_spans_are_read_from_every_service_and_grouped_into_traces():
    traces = spans.traces(spans.read(TELEMETRY))
    assert list(traces) == [SLOW, FAILED]
    assert {span.service for span in traces[SLOW]} == {"orders", "kitchen"}


def test_the_list_shows_each_trace_slowest_first(capsys):
    assert waterfall.main(slowest=True, folder=TELEMETRY) == 0
    lines = capsys.readouterr().out.splitlines()
    assert lines[0].split() == ["TRACE", "ID", "STARTED", "TIME", "SPANS", "STATUS", "ROOT", "SPAN"]
    assert lines[1].startswith(SLOW) and " OK " in lines[1]
    assert lines[2].startswith(FAILED) and " ERROR " in lines[2]


def test_the_waterfall_indents_children_under_their_parents(capsys):
    assert waterfall.main(SLOW[:8], folder=TELEMETRY) == 0
    lines = capsys.readouterr().out.splitlines()
    assert lines[0] == f"Trace {SLOW}: 9 spans across 2 services, 1281 ms"
    names = [line[9:31].rstrip() for line in lines[3:]]
    assert names == [
        "POST /orders",
        "  take payment",
        "  call kitchen",
        "    POST /tickets",
        "      grind beans",
        "      pull shot",
        "      fetch oat milk",
        "      steam milk",
        "  loyalty points",
    ]
    loyalty = lines[-1]
    assert loyalty.count("█") > 20 and loyalty.endswith("837 ms")


def test_the_waterfall_shows_errors_and_attributes(capsys):
    waterfall.main(FAILED[:6], attributes=True, folder=TELEMETRY)
    out = capsys.readouterr().out
    assert "ERROR: KeyError: 'blueberry muffin'" in out
    assert "cafe.item = blueberry muffin" in out


def test_an_unknown_trace_id_says_how_to_find_one(capsys):
    assert waterfall.main("ffff", folder=TELEMETRY) == 1
    assert "No trace starts with 'ffff'" in capsys.readouterr().err


def test_metrics_are_read_from_the_last_line_each_service_wrote():
    names = [metric["name"] for _, metric in metrics_report.latest(TELEMETRY)]
    assert {"cafe.orders", "cafe.order.duration", "cafe.orders.in_progress"} <= set(names)


def test_the_metrics_report_shows_counts_and_percentiles(capsys):
    metrics_report.main("cafe.order", folder=TELEMETRY)
    out = capsys.readouterr().out
    assert "item=blueberry muffin  outcome=failed  2" in out
    assert "p95 ≤ 2500" in out  # C-1004's slow orders


def test_a_percentile_is_the_bucket_it_falls_in():
    point = {"count": 4, "bucket_counts": [1, 2, 1, 0], "explicit_bounds": [100, 250, 500]}
    assert metrics_report.percentile(point, 0.5) == "≤ 250"
    assert metrics_report.percentile(point, 0.95) == "≤ 500"


def test_slos_are_measured_from_the_metrics(capsys):
    objectives = __import__("json").loads((DATA / "slos.json").read_text())["objectives"]
    latest = metrics_report.latest(TELEMETRY)
    assert slo.measure(objectives[0], latest) == (18, 20)
    assert slo.measure(objectives[1], latest) == (18, 20)
    assert slo.main(DATA / "slos.json", folder=TELEMETRY) == 1
    out = capsys.readouterr().out
    assert "1000%  MISSED" in out
    assert "200%  MISSED" in out
