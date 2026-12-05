"""The café's command line.

    python -m cafe up                 start the Orders and Kitchen services in the background
    python -m cafe down               stop them
    python -m cafe trace              list the traces the services have written, newest last
    python -m cafe trace --slowest    the same list, slowest first
    python -m cafe trace <trace-id>   draw one trace as a waterfall (the first few characters of its id are enough)
    python -m cafe trace <trace-id> --attributes   the same, with each span's attributes
    python -m cafe metrics [name]     sum up the latest metrics each service has written
    python -m cafe slo                check the café's service level objectives (slos.json) against its metrics
"""

import argparse
import sys

from cafe import metrics_report, processes, slo, waterfall


def main(argv=None):
    parser = argparse.ArgumentParser(prog="python -m cafe", description="The Learn Café's command line.")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("up", help="start the Orders and Kitchen services in the background")
    commands.add_parser("down", help="stop them")
    trace = commands.add_parser("trace", help="list traces, or draw one as a waterfall")
    trace.add_argument("trace_id", nargs="?", help="a trace id, or the first few characters of one")
    trace.add_argument("--slowest", action="store_true", help="list the slowest traces first")
    trace.add_argument("--limit", type=int, default=10, help="how many traces to list (default 10)")
    trace.add_argument("--attributes", action="store_true", help="show each span's attributes too")
    report = commands.add_parser("metrics", help="sum up the latest metrics")
    report.add_argument("name", nargs="?", help="only metrics whose name starts with this")
    report.add_argument("--buckets", action="store_true", help="show every histogram bucket")
    commands.add_parser("slo", help="check the service level objectives in slos.json")
    args = parser.parse_args(argv)

    if args.command == "up":
        return processes.up()
    if args.command == "down":
        return processes.down()
    if args.command == "trace":
        return waterfall.main(args.trace_id, slowest=args.slowest, limit=args.limit, attributes=args.attributes)
    if args.command == "metrics":
        return metrics_report.main(args.name, buckets=args.buckets)
    return slo.main()


if __name__ == "__main__":
    sys.exit(main())
