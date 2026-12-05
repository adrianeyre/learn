"""`python -m cafe metrics`: sums up the latest metrics each service has written to telemetry/*-metrics.jsonl.

The services' metric exporter writes every metric, every few seconds, as one line of JSON. Each line holds running
totals since the service started, so the last line says it all.
"""

import json
from pathlib import Path

from cafe.processes import TELEMETRY


def latest(folder=None):
    """[(service, metric)] from the last line each service wrote, in the order they were written."""
    found = []
    for path in sorted(Path(folder or TELEMETRY).glob("*-metrics.jsonl")):
        lines = [line for line in path.read_text().splitlines() if line.strip()]
        for line in reversed(lines):
            data = json.loads(line)
            metrics = [
                (resource["resource"]["attributes"].get("service.name", path.name.split("-")[0]), metric)
                for resource in data.get("resource_metrics", [])
                for scope in resource.get("scope_metrics", [])
                for metric in scope.get("metrics", [])
            ]
            if metrics:
                found.extend(metrics)
                break
    return found


def kind(metric):
    data = metric["data"]
    if data["data_points"] and "bucket_counts" in data["data_points"][0]:
        return "histogram"
    if "is_monotonic" in data:
        return "counter" if data["is_monotonic"] else "up-down counter"
    return "gauge"


def labels(point):
    return "  ".join(f"{key}={value}" for key, value in sorted(point["attributes"].items())) or "(no attributes)"


def percentile(point, fraction):
    """The bucket the given fraction of measurements falls in, as its upper bound: "≤ 250"."""
    needed = fraction * point["count"]
    running = 0
    for count, bound in zip(point["bucket_counts"], point["explicit_bounds"] + [None]):
        running += count
        if running >= needed and point["count"]:
            return f"≤ {bound:g}" if bound is not None else f"> {point['explicit_bounds'][-1]:g}"
    return "-"


def main(name=None, buckets=False, folder=None):
    found = [(service, metric) for service, metric in latest(folder) if not name or metric["name"].startswith(name)]
    if not found:
        print("No metrics yet. Metrics appear in telemetry/ a few seconds after the services record them.")
        return 1
    for service, metric in found:
        unit = metric.get("unit") or ""
        print(f"{service}  {metric['name']}  ({kind(metric)}{', ' + unit if unit else ''})  {metric.get('description', '')}".rstrip())
        points = sorted(metric["data"]["data_points"], key=labels)
        width = max(len(labels(point)) for point in points)
        for point in points:
            if kind(metric) != "histogram":
                print(f"  {labels(point):<{width}}  {point['value']:g}")
                continue
            mean = point["sum"] / point["count"] if point["count"] else 0
            print(
                f"  {labels(point):<{width}}  count {point['count']:<4} mean {mean:>4.0f}  max {point['max']:>4.0f}  "
                f"p50 {percentile(point, 0.5):<7} p95 {percentile(point, 0.95):<7} p99 {percentile(point, 0.99)}"
            )
            if buckets:
                bounds = [f"≤ {bound:g}" for bound in point["explicit_bounds"]] + [f"> {point['explicit_bounds'][-1]:g}"]
                used = [i for i, count in enumerate(point["bucket_counts"]) if count]
                for i in range(used[0], used[-1] + 1) if used else []:  # from the first bucket with anything in it to the last
                    count = point["bucket_counts"][i]
                    print(f"      {bounds[i]:>8}  {count:>4}  {'█' * count}")
        print()
    return 0
