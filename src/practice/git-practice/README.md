# Git practice repository

The Git Course's Lessons use a small practice repository: a café menu with a history ready for merging,
rebasing, resolving conflicts, pushing to a remote and finding a bug with `git bisect` (PRD §10.1).

```sh
bash src/practice/git-practice/setup.sh            # creates ./learn-git-practice and ./learn-git-practice-remote.git
bash src/practice/git-practice/setup.sh --force    # start again from scratch
```

It works on macOS, Linux and Windows (in Git Bash), needs Git 2.28 or newer, and never changes your global Git
settings. Every commit has a fixed author and date, so commit ids are the same on every computer and Lessons can
quote them.

| Branch or tag                | Used for                                                                                |
| ---------------------------- | --------------------------------------------------------------------------------------- |
| `main`                       | The menu; a commit part-way through breaks a price (for bisect)                         |
| `feature/cakes`              | Switching branches; merges into the latest `main` with a merge commit                   |
| `feature/specials`           | A three-way merge with a merge commit, no conflicts                                     |
| `feature/loyalty-card`       | Rebasing onto `main`                                                                    |
| `price-rise`, `summer-offer` | Both change the coffee price: merge one, then the other, to get a conflict              |
| `v1.0`                       | A known-good commit: `git bisect start main v1.0` then `git bisect run ./check-menu.sh` |
| `origin`                     | A local bare repository standing in for GitHub, so no account is needed                 |

[`test.sh`](test.sh) checks every exercise works; CI runs it on Linux, macOS and Windows.
