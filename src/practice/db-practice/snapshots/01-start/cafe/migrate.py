"""A tiny migration runner: applies the numbered .sql files in migrations/ that a database hasn't had yet.

    python -m cafe.migrate                brings cafe.db up to date
    python -m cafe.migrate big.db         brings another database up to date
    python -m cafe.migrate --status       lists every migration, applied or pending

A migration is a file named with three digits, an underscore and what it does, such as 004_add_phone.sql. Each
one runs once, in number order, inside its own transaction: if any statement in it fails, none of it is kept. The
table schema_migrations remembers which numbers a database has had. Never edit a migration once it has run
anywhere: add a new one instead. Don't write BEGIN or COMMIT in a migration: the runner does that.
"""

import argparse
import re
import sys
from pathlib import Path

from cafe.db import DEFAULT_PATH, connect

MIGRATIONS = Path(__file__).resolve().parent.parent / "migrations"
NAME = re.compile(r"^(\d{3})_[a-z0-9_]+\.sql$")


def migration_files(folder=MIGRATIONS):
    """Every migration in `folder`, in number order, as (number, path) pairs."""
    found = []
    for path in sorted(Path(folder).glob("*.sql")):
        match = NAME.match(path.name)
        if not match:
            raise ValueError(f"{path.name}: name a migration like 004_add_phone.sql")
        found.append((int(match.group(1)), path))
    numbers = [number for number, _ in found]
    if len(set(numbers)) != len(numbers):
        raise ValueError("two migrations have the same number")
    return found


def applied_versions(conn):
    """The numbers of the migrations this database has had."""
    conn.execute(
        "CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, name TEXT NOT NULL) STRICT"
    )
    return {version for (version,) in conn.execute("SELECT version FROM schema_migrations")}


def migrate(conn, folder=MIGRATIONS):
    """Apply every migration the database hasn't had, oldest first. Returns the names of the ones applied."""
    done = applied_versions(conn)
    applied = []
    for number, path in migration_files(folder):
        if number in done:
            continue
        conn.execute("BEGIN")
        try:
            conn.executescript(path.read_text(encoding="utf-8"))
            conn.execute("INSERT INTO schema_migrations (version, name) VALUES (?, ?)", (number, path.name))
        except BaseException:
            conn.execute("ROLLBACK")
            raise
        conn.execute("COMMIT")
        applied.append(path.name)
    return applied


def status(conn, folder=MIGRATIONS):
    """Every migration's name, and whether this database has had it."""
    done = applied_versions(conn)
    return [(path.name, number in done) for number, path in migration_files(folder)]


def version(conn):
    """The number of the newest migration this database has had (0 if none)."""
    return max(applied_versions(conn), default=0)


def main(argv=None):
    parser = argparse.ArgumentParser(prog="python -m cafe.migrate", description="Apply the café's migrations.")
    parser.add_argument("path", nargs="?", default=DEFAULT_PATH, help="the database (default: cafe.db)")
    parser.add_argument("--status", action="store_true", help="list the migrations without applying any")
    args = parser.parse_args(argv)
    conn = connect(args.path)
    if args.status:
        for name, applied in status(conn):
            print(f"{name:<36}{'applied' if applied else 'pending'}")
        return 0
    try:
        names = migrate(conn)
    except Exception as error:
        print(f"Migration failed, so none of it was kept: {error}", file=sys.stderr)
        return 1
    for name in names:
        print(f"Applied {name}")
    print(f"{args.path} is up to date, at version {version(conn)}.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
