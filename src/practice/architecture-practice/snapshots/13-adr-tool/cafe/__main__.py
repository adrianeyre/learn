"""Run the café: python -m cafe up"""

import argparse
import tempfile

from cafe.adr import list_adrs, new_adr
from cafe.app import JOBS, PORTS, compare, send_pending, serve, show_tables, start, up
from cafe.bench import bench
from cafe.router import service_for


def main():
    parser = argparse.ArgumentParser(prog="python -m cafe", description="The Learn Café's ordering app.")
    commands = parser.add_subparsers(dest="command", required=True)
    up_ = commands.add_parser("up", help="start every service on this computer")
    up_.add_argument("--down", action="append", default=[], choices=["loyalty", "stock"], help="don't start this service")
    up_.add_argument("--slow", action="append", default=[], choices=["loyalty", "stock"], help="make this service take 3 seconds")
    up_.add_argument("--cache-menu", type=int, default=0, metavar="SECONDS", help="keep the menu in memory")
    serve_ = commands.add_parser("serve", help="run one service (python -m cafe up runs them all)")
    serve_.add_argument("name", choices=list(PORTS))
    serve_.add_argument("--port", type=int, required=True)
    serve_.add_argument("--slow", type=float, default=0, metavar="SECONDS")
    serve_.add_argument("--cache-menu", type=int, default=0, metavar="SECONDS")
    check = commands.add_parser("bench", help="measure GET /menu, and check a price change shows up")
    check.add_argument("--cache-menu", type=int, default=0, metavar="SECONDS", help="keep the menu in memory")
    check.add_argument("--requests", type=int, default=1000)
    commands.add_parser("routes", help="list every route, and the service that serves it")
    commands.add_parser("db", help="list the database files, and the tables in each")
    adr = commands.add_parser("adr", help="list the Architecture Decision Records, or start a new one")
    adr_commands = adr.add_subparsers(dest="adr_command", required=True)
    adr_commands.add_parser("list", help="list every ADR, with its status")
    adr_new = adr_commands.add_parser("new", help="start a new ADR from docs/adr/template.md")
    adr_new.add_argument("title")
    commands.add_parser("compare", help="check the old Supplies module and the new Stock service agree")
    commands.add_parser("send-pending", help="send stamps that couldn't reach Loyalty when the order was placed")
    args = parser.parse_args()
    if args.command == "up":
        up(args.down, args.slow, args.cache_menu)
    elif args.command == "serve":
        serve(args.name, args.port, args.slow, args.cache_menu)
    elif args.command == "bench":
        bench(args.requests, args.cache_menu)
    elif args.command == "compare":
        compare()
    elif args.command == "adr" and args.adr_command == "new":
        print(f"Created {new_adr(args.title)}")
    elif args.command == "adr":
        list_adrs()
    elif args.command == "db":
        show_tables()
    elif args.command == "send-pending":
        send_pending()
    elif args.command == "routes":
        with tempfile.TemporaryDirectory() as data_dir:
            system = start(data_dir)
            system.stop()
        print(f"The router ({JOBS['router']}, port {PORTS['router']}) sends each route on to a service:")
        for route in system.routes:
            name = service_for(route.method, route.path)
            print(f"  {route.method:<5}{route.path:<21}{name:<8} port {PORTS[name]}  ({route.module})")


if __name__ == "__main__":
    main()
