#!/usr/bin/env python3
"""Parse every Flyway migration as PostgreSQL and report syntax errors.

This is a syntax check, not a substitute for running the migrations: it cannot
see a missing column, a duplicate index name or a bad constraint expression.
Run it before committing a migration; run the migrations themselves against a
real database before deploying.

Usage:
    python3 scripts/dev/check-migrations.py [--dir PATH]

Exit codes: 0 all files parse, 1 a file failed, 2 the directory is missing.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

DEFAULT_DIR = (
    Path(__file__).resolve().parents[2]
    / "backend"
    / "spring-api"
    / "src"
    / "main"
    / "resources"
    / "db"
    / "migration"
)


def strip_comments(sql: str) -> str:
    return "\n".join(line for line in sql.splitlines() if not line.strip().startswith("--"))


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dir", default=str(DEFAULT_DIR), help="migration directory")
    args = parser.parse_args()

    directory = Path(args.dir)
    if not directory.is_dir():
        print(f"error: {directory} is not a directory", file=sys.stderr)
        return 2

    files = sorted(directory.glob("V*.sql"))
    if not files:
        print(f"error: no V*.sql files in {directory}", file=sys.stderr)
        return 2

    try:
        import sqlglot
    except ImportError:
        print(
            "sqlglot is required:  pip install sqlglot\n"
            "(skipping the parse check is not the same as passing it)",
            file=sys.stderr,
        )
        return 2

    failures = 0
    for path in files:
        body = strip_comments(path.read_text(encoding="utf-8"))
        try:
            statements = [s for s in sqlglot.parse(body, read="postgres") if s is not None]
        except Exception as error:  # noqa: BLE001 - report any parser failure verbatim
            failures += 1
            first_line = str(error).splitlines()[0]
            print(f"FAIL {path.name}: {first_line}")
            continue
        print(f"ok   {path.name}  ({len(statements)} statements)")

    if failures:
        print(f"\n{failures} migration(s) failed to parse", file=sys.stderr)
        return 1
    print(f"\n{len(files)} migration(s) parsed cleanly")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
