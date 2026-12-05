# Command Line practice repository

The Command Line Course's Lessons use a small Practice Repository: the Learn Café's shared folder of plain files
(PRD §10.1). It has menus, a CSV of orders for every day of one week (and last week in an archive), the till's
logs, a pretend till that keeps writing orders, a broken backup script, the café's own commands in `bin/`, and a
few files with the wrong permissions.

```sh
git clone https://github.com/adrianeyre/learn.git
bash learn/src/practice/cli-practice/setup.sh            # creates ./learn-cli-practice
cd learn-cli-practice
bash ../learn/src/practice/cli-practice/setup.sh --force # from the folder above: put every file back as it was
```

It works on macOS and Linux with bash 3.2 or newer, and on Windows in WSL (Lesson 1 shows how to install it).
It isn't a Git repository, because the Course doesn't need Git: **every Lesson starts from a fresh copy**, so
running the script again with `--force` takes you to any Lesson's starting point. Every file has the same
contents, permissions and date on every computer, so what you see matches the Lessons.

| File or folder                | Used in                                                            |
| ----------------------------- | ------------------------------------------------------------------ |
| `README.md`, `.till-settings` | What Is the Shell?, Finding Your Way (hidden files with `ls -a`)   |
| `menus/`                      | Files & Folders, Reading Files (one file name has spaces in it)    |
| `orders/*.csv`                | Pipes & Redirection, Searching, Text Tools (`cut`, `sort`, `uniq`) |
| `logs/till.log`               | Reading Files (`less`, `head`, `tail`), Searching (`grep ERROR`)   |
| `logs/card-reader-debug.log`  | Searching (`find -size`): the one big file                         |
| `scripts/open-till.sh`        | Reading Files (`tail -f logs/live.log`), Processes & Jobs          |
| `config/till.conf`            | Permissions & Ownership: anyone can read and change it (666)       |
| `bin/`, `config/cafe.env`     | Environment Variables & PATH                                       |
| `scripts/backup.sh`           | Your First Shell Script: broken in four ways, to fix               |

## Where the Lessons' output comes from

The Terminal Labs show what GNU bash and the GNU tools print on Linux, which is also what you see in WSL. macOS
has its own versions of some tools (`ls`, `stat`, `sed`), so a few commands print slightly differently there;
the Lessons say where. To run the Lessons' commands on exactly the same machine, use the [lab image](lab/Dockerfile):

```sh
docker build -t learn-cli-lab src/practice/cli-practice/lab
docker run --rm -it --hostname laptop -v "$PWD/src/practice/cli-practice:/home/sam/learn/src/practice/cli-practice:ro" learn-cli-lab
```

Tool versions in the lab image: Debian 13.8, GNU bash 5.2.37, GNU coreutils 9.7, zsh 5.9.

[`test.sh`](test.sh) checks every file the Lessons rely on (contents, permissions and dates); CI runs it on Linux
and macOS. If you change `setup.sh` on purpose, update `expected-digest.txt` and run the Lessons' Labs again.
