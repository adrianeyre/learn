"""`python -m cafe slo`: checks the café's service level objectives, written in slos.json, against its metrics.

Each objective names a metric and says what counts as a good event:

- an "outcome" objective counts a counter's events whose attributes match "good", such as {"outcome": "placed"},
  out of all its events except those matching "exclude";
- a "latency" objective counts a histogram's measurements at or under a threshold, which must be one of the
  histogram's bucket bounds, such as 500 ms.

The error budget is the share of events allowed to be bad: 1% for a 99% objective. "Budget used" says how much of it
the measured bad events have spent; over 100% means the objective was missed.
"""

import json
from pathlib import Path

from cafe import metrics_report

SLO_FILE = Path("slos.json")


def measure(objective, metrics):
    """(good events, all events) for one objective, from the latest metrics."""
    points = [
        point
        for service, metric in metrics
        if service == objective["service"] and metric["name"] == objective["metric"]
        for point in metric["data"]["data_points"]
    ]
    if objective["kind"] == "outcome":
        counted = [p for p in points if not matches(p, objective.get("exclude"))]
        return sum(p["value"] for p in counted if matches(p, objective["good"])), sum(p["value"] for p in counted)
    good = 0
    for point in points:
        for count, bound in zip(point["bucket_counts"], point["explicit_bounds"]):
            if bound <= objective["threshold_ms"]:
                good += count
    return good, sum(p["count"] for p in points)


def matches(point, attributes):
    """True if the data point has every one of these attribute values (and False if there are none to match)."""
    return bool(attributes) and all(point["attributes"].get(key) == value for key, value in attributes.items())


def main(path=SLO_FILE, folder=None):
    if not Path(path).exists():
        print(f"No objectives yet: write them in {path}.")
        return 1
    objectives = json.loads(Path(path).read_text())["objectives"]
    metrics = metrics_report.latest(folder)
    if not metrics:
        print("No metrics yet. Start the café, send it some orders, and try again.")
        return 1
    print(f"{'OBJECTIVE':<34}  {'TARGET':>7}  {'MEASURED':>9}  {'GOOD':>10}  {'BUDGET USED':>11}")
    missed = 0
    for objective in objectives:
        good, total = measure(objective, metrics)
        if not total:
            print(f"{objective['name']:<34}  {objective['target']:>6.1%}  {'no events':>9}")
            continue
        measured = good / total
        allowed_bad = (1 - objective["target"]) * total
        used = (total - good) / allowed_bad if allowed_bad else float("inf")
        verdict = "  MISSED" if measured < objective["target"] else ""
        missed += bool(verdict)
        print(
            f"{objective['name']:<34}  {objective['target']:>6.1%}  {measured:>8.1%}  {f'{good:g} of {total:g}':>10}  "
            f"{used:>10.0%}{verdict}"
        )
    return 1 if missed else 0
