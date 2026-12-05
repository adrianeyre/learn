# Bash Scripting practice repository

The Bash Scripting Course's Lessons use a small Practice Repository: the Learn Café's scripts folder (PRD §10.43).
It starts with the till's CSV export for each day of one week, the stockroom levels, the menus and a note of the
commands typed by hand every evening. Lesson by Lesson it gains the café's scripts: a daily sales report, a price
lookup, a stock check, a weekly summary, a front end with options, a menu backup, bats tests and a nightly cron job.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/bash-practice/setup.sh                     # creates ./learn-bash-practice
bash learn/src/practice/bash-practice/setup.sh --force --lesson 4  # a fresh copy at Lesson 4's starting point
```

**Needs:** Bash 5 and Git 2.28 or newer. Linux and Windows (in WSL) already have Bash 5. **macOS comes with Bash
3.2**, from 2007, which lacks features the later Lessons use (associative arrays, `mapfile` and `${var,,}`), so on a
Mac install Bash 5 with [Homebrew](https://brew.sh) first:

```sh
brew install bash   # then open a new terminal
bash --version      # GNU bash, version 5.…
```

Every script starts `#!/usr/bin/env bash`, which finds the first `bash` on your `PATH`, so they run with Homebrew's
Bash 5 once it's installed. Lesson 10 also uses `flock`, which Linux has and a Mac doesn't: `brew install flock`.

## Tags

| Tag              | What it is                                                                  |
| ---------------- | --------------------------------------------------------------------------- |
| `lesson-N-start` | Where Lesson N starts (N = 1 to 10): `git switch --detach lesson-N-start`   |
| `lesson-N-done`  | How Lesson N ends                                                           |
| `main`           | The café's scripts after every Lesson (the same commit as `lesson-10-done`) |

Every commit has a fixed date, so the commit ids are the same on every computer.

| Lesson                               | What it starts with, and what it adds                                                             |
| ------------------------------------ | ------------------------------------------------------------------------------------------------- |
| 1. From Commands to Scripts          | `till/`, `stock/`, `menus/` and `notes/end-of-day.txt`; adds `scripts/sales-report.sh`            |
| 2. Variables & Quoting               | The report takes a DAY, with variables, `$( )` and `$(( ))`                                       |
| 3. Conditions & `case`               | Stops if there's no export; adds `price.sh` (`case`) and `stock-check.sh`                         |
| 4. Loops                             | `stock-check.sh` reads every line; adds `week.sh`; best sellers and payments                      |
| 5. Functions                         | The long report split into small functions, printing exactly the same                             |
| 6. Arguments & Options               | `getopts`, usage text, a FILE or standard input; adds `cafe.sh`                                   |
| 7. Exit Codes & Failing Safely       | Starts with an unsafe `backup-menus.sh`; ends with `set -euo pipefail` everywhere                 |
| 8. Arrays, Here-docs & Reading Files | The report with `mapfile`, an associative array and a here-doc                                    |
| 9. Linting & Testing Scripts         | Starts with shellcheck warnings in `stock-check.sh`; adds `.shellcheckrc`, `test/` and `check.sh` |
| 10. Automating Café Jobs             | Starts with `nightly.sh` and `cron/nightly.cron`; ends with a log, a lock and a fixed `PATH`      |

## shellcheck and bats-core

Lesson 9 uses two tools, pinned to the versions the Lessons were checked with
([ADR 0020](../../../docs/architectural-decision-record/0020-third-party-libraries-in-practice-repositories.md)):
**shellcheck 0.12.0** and **bats-core 1.14.0**. They're the only third-party tools in the repository.
`bash tools/install.sh` downloads both, checks their checksums and puts them in `~/.local/bin`
(`brew install shellcheck bats-core` works too, but may give you other versions).

## Where the Lessons' output comes from

The Terminal Labs show what GNU Bash 5.2 and the GNU tools print on Linux, which is also what you see in WSL. macOS
has its own versions of some tools (`wc`, `sed`, `date`), so a few commands print slightly differently there; the
Lessons say where. To run the Lessons' commands on exactly the same machine, use the [lab image](lab/Dockerfile):

```sh
docker build -t learn-bash-lab -f src/practice/bash-practice/lab/Dockerfile src/practice/bash-practice
docker run --rm -it --hostname laptop -v "$PWD/src/practice/bash-practice:/home/sam/learn/src/practice/bash-practice:ro" learn-bash-lab
```

Tool versions in the lab image: Debian 13.8, GNU bash 5.2.37, Git 2.47.3, shellcheck 0.12.0, bats-core 1.14.0,
util-linux 2.41.5 (`flock`), mawk 1.3.4 and cron 3.0pl1.

[`test.sh`](test.sh) builds the repository twice and checks it's identical, that every Lesson's start is one command
away, that every script passes shellcheck (and bats, from Lesson 9) at every Lesson's end tag, and that each script
behaves the way its Lesson says. CI runs it on Linux and macOS.
