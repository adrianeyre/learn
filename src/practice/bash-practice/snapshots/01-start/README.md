# Learn Café scripts

The Learn Café's scripts folder, for the Bash Scripting Course. It starts with the till's daily exports and a few
notes, and gains a script or two in every Lesson.

    till/      the till's export for each day the café was open: one CSV file per day
    stock/     what's in the stockroom, and the minimum we like to keep
    menus/     the menus (one file name has a space in it)
    notes/     the commands typed by hand every evening
    tools/     install.sh installs the pinned shellcheck and bats-core used in Lesson 9

Each Lesson starts from a tag: `git switch --detach lesson-3-start`, or a fresh copy with
`bash learn/src/practice/bash-practice/setup.sh --force --lesson 3` from the folder above.
