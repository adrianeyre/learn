"""`python -m cafe trace`: lists the traces in telemetry/, or draws one as a text waterfall.

A waterfall shows each span as a bar on one timeline, with child spans indented under their parent, so the slow
step stands out as the longest bar.
"""

import sys

from cafe import spans as spans_module

WIDTH = 40


def main(trace_id=None, slowest=False, limit=10, attributes=False, folder=None):
    found = spans_module.traces(spans_module.read(folder))
    if not found:
        print("No traces yet. Traces appear in telemetry/ once the services send their spans there.")
        return 1
    if not trace_id:
        print_list(found, slowest, limit)
        return 0
    matches = [tid for tid in found if tid.startswith(trace_id.lower().removeprefix("0x"))]
    if len(matches) != 1:
        problem = "No trace starts with" if not matches else "More than one trace starts with"
        print(f"{problem} {trace_id!r}. Run `python -m cafe trace` to list them.", file=sys.stderr)
        return 1
    print("\n".join(draw(found[matches[0]], attributes)))
    return 0


def print_list(found, slowest, limit):
    rows = [(tid, spans) for tid, spans in found.items()]
    if slowest:
        rows.sort(key=lambda row: -duration(row[1]))
    else:
        rows = rows[-limit:]
    print(f"{'TRACE ID':<32}  {'STARTED':<12}  {'TIME':>7}  {'SPANS':>5}  {'STATUS':<6}  ROOT SPAN")
    for tid, spans in rows[:limit]:
        root = roots(spans)[0]
        status = "ERROR" if any(span.status == "ERROR" for span in spans) else "OK"
        print(
            f"{tid}  {root.start.strftime('%H:%M:%S.%f')[:12]}  {duration(spans):>4.0f} ms  {len(spans):>5}  "
            f"{status:<6}  {root.service}: {root.name}"
        )


def duration(spans):
    return (max(span.end for span in spans) - min(span.start for span in spans)).total_seconds() * 1000


def roots(spans):
    """Spans whose parent isn't in this trace: the first span, or one whose parent is in another service."""
    ids = {span.span_id for span in spans}
    return [span for span in spans if span.parent_id not in ids]


def draw(spans, attributes=False):
    start = min(span.start for span in spans)
    total = duration(spans) or 1
    children = {}
    for span in spans:
        children.setdefault(span.parent_id, []).append(span)
    services = {span.service for span in spans}

    lines = [f"Trace {spans[0].trace_id}: {len(spans)} spans across {len(services)} "
             f"service{'s' if len(services) != 1 else ''}, {total:.0f} ms", ""]
    names = []

    def walk(span, depth):
        names.append((span, depth))
        for child in sorted(children.get(span.span_id, []), key=lambda s: s.start):
            walk(child, depth + 1)

    for root in roots(spans):
        walk(root, 0)
    service_width = max(len(span.service) for span in spans)
    label_width = max(service_width + 2 + 2 * depth + len(span.name) for span, depth in names)
    label_width = max(label_width, 20)
    lines.append(f"{'':<{label_width}}  0 ms{f'{total:.0f} ms':>{WIDTH - 4}}")
    for span, depth in names:
        offset = int((span.start - start).total_seconds() * 1000 / total * WIDTH)
        length = max(1, round(span.ms / total * WIDTH))
        offset = min(offset, WIDTH - length)
        bar = " " * offset + "█" * length
        label = f"{span.service:<{service_width}}  {'  ' * depth}{span.name}"
        flag = "  ERROR" + (f": {span.description}" if span.description else "") if span.status == "ERROR" else ""
        lines.append(f"{label:<{label_width}}  {bar:<{WIDTH}}  {span.ms:>4.0f} ms{flag}")
        if attributes:
            indent = " " * (service_width + 2 + 2 * depth + 2)
            for key, value in span.attributes.items():
                lines.append(f"{indent}{key} = {value}")
    return lines
