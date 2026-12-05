#!/usr/bin/env bash
# Creates the Practice Repository used by The Command Line Course (PRD §10.1): a folder of Learn Café files
# (menus, a week of order CSVs, till logs, a broken backup script and a few files with the wrong permissions)
# to explore, search, fix and automate.
#
#   bash src/practice/cli-practice/setup.sh                 creates ./learn-cli-practice
#   bash src/practice/cli-practice/setup.sh ~/somewhere     creates it somewhere else
#   bash src/practice/cli-practice/setup.sh --force DIR     replaces DIR if it already exists (every Lesson's starting point)
#
# Works on macOS, Linux and Windows (in WSL) with bash 3.2 or newer. Every file gets the same contents, the same
# permissions and the same date on every computer, so the output in the Lessons matches what you see.
set -euo pipefail

FORCE=0
TARGET=""
for arg in "$@"; do
  case "$arg" in
    -f | --force) FORCE=1 ;;
    -h | --help)
      sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    -*)
      echo "Unknown option: $arg (try --help)" >&2
      exit 2
      ;;
    *) TARGET="$arg" ;;
  esac
done
TARGET="${TARGET:-learn-cli-practice}"

if [ -e "$TARGET" ]; then
  if [ "$FORCE" = 1 ]; then
    # Lesson 8 takes write permission away from some files; give it back so the folder can be removed.
    chmod -R u+rwx "$TARGET" 2>/dev/null || true
    rm -rf "$TARGET"
  else
    echo "$TARGET already exists. Use --force to replace it, or choose another folder." >&2
    exit 1
  fi
fi

umask 022
mkdir -p "$TARGET"
cd "$TARGET"
# Fixed locale, so sorting and number formats are the same everywhere.
export LC_ALL=C

# write FILE <<'EOF' … EOF — writes stdin to FILE (making its folder first).
write() {
  mkdir -p "$(dirname "$1")"
  cat >"$1"
}

# ---- README and hidden settings ---------------------------------------------------------------------------
write README.md <<'EOF'
# Learn Café files

The Learn Café's shared folder: menus, a week of orders, till logs and a few scripts. It's a practice folder
for The Command Line Course, so try anything. To put every file back as it was, run the setup script again
with --force.

    menus/     what the café sells, one file per menu
    orders/    one CSV file of orders per day (older weeks in orders/archive)
    logs/      what the till printed each day
    scripts/   small scripts that help run the café
    bin/       the café's own commands
    config/    settings for the till
    staff/     the rota and who to call
EOF

write .till-settings <<'EOF'
# Hidden settings for the till. ls only shows this file with -a.
receipt_footer=Thanks for visiting the Learn Café!
EOF

# ---- menus ------------------------------------------------------------------------------------------------
write menus/drinks.txt <<'EOF'
Latte: 3.20
Flat white: 2.90
Cappuccino: 3.10
Americano: 2.60
Tea: 2.00
Hot chocolate: 2.80
Orange juice: 2.40
EOF

write menus/breakfast.txt <<'EOF'
Croissant: 2.40
Toast: 1.50
Scone: 2.20
Porridge: 2.60
Bacon roll: 3.80
EOF

write menus/lunch.txt <<'EOF'
Tomato soup: 4.50
Cheese toastie: 4.20
Jacket potato: 5.10
Falafel wrap: 5.40
EOF

write menus/specials.txt <<'EOF'
Monday: Pumpkin soup
Tuesday: Two scones for 4.00
Wednesday: Free refill on filter coffee
Thursday: Falafel wrap with a drink for 6.50
Friday: Hot chocolate with cream
EOF

write "menus/notes from priya.txt" <<'EOF'
Ideas for the spring menu:
- iced latte
- lemon cake
- a vegan bacon roll?
EOF

# ---- staff ------------------------------------------------------------------------------------------------
write staff/rota.txt <<'EOF'
Mon: Sam, Priya
Tue: Sam, Alex
Wed: Priya, Jordan
Thu: Alex, Jordan
Fri: Sam, Priya, Alex
Sat: Jordan, Alex
Sun: Priya
EOF

write staff/contacts.csv <<'EOF'
name,role,phone
Sam,manager,07700 900001
Priya,barista,07700 900002
Alex,barista,07700 900003
Jordan,kitchen,07700 900004
EOF

# ---- config -----------------------------------------------------------------------------------------------
write config/till.conf <<'EOF'
# Till settings. Only the café's own account should be able to read this file: it has the card reader PIN.
shop_name=Learn Café
card_reader_pin=4821
receipt_printer=on
EOF

write config/cafe.env <<'EOF'
# Settings the café's scripts read. Load them into your shell with: source config/cafe.env
export CAFE_NAME="Learn Café"
export CAFE_CURRENCY=GBP
export CAFE_OPENS=07:30
EOF

# ---- orders: a week of CSVs, plus last week in the archive --------------------------------------------------
# A tiny random number generator with a fixed seed, so every computer gets the same orders.
SEED=20260105
rand() { # rand N → sets R to a number from 0 to N-1
  SEED=$(((SEED * 1103515245 + 12345) % 2147483648))
  R=$(((SEED / 65536) % $1))
}

ITEMS=("Latte" "Flat white" "Cappuccino" "Americano" "Tea" "Hot chocolate" "Croissant" "Toast" "Scone" "Porridge" "Bacon roll" "Tomato soup")
PRICES=("3.20" "2.90" "3.10" "2.60" "2.00" "2.80" "2.40" "1.50" "2.20" "2.60" "3.80" "4.50")
STAFF=("sam" "priya" "alex" "jordan")
# Lattes and teas sell most; soup least. Each number is an index into ITEMS.
WEIGHTED=(0 0 0 0 1 1 1 2 2 3 3 4 4 4 5 5 6 6 6 7 7 8 9 10 10 11)

ORDER_ID=1000
# make_day DATE FILE LOG COUNT — writes one day's orders to FILE and the matching till lines to LOG.
make_day() {
  local date="$1" csv="$2" log="$3" count="$4"
  local minute=0 n hh mm ss item qty pay who
  mkdir -p "$(dirname "$csv")"
  echo "time,order,item,qty,price,payment,staff" >"$csv"
  if [ -n "$log" ]; then
    mkdir -p "$(dirname "$log")"
    printf '%s 07:28:04 INFO  till opened\n' "$date" >"$log"
  fi
  for ((n = 0; n < count; n++)); do
    rand 14
    minute=$((minute + R + 1))
    hh=$((7 + (30 + minute) / 60))
    mm=$(((30 + minute) % 60))
    rand 60
    ss=$R
    rand ${#WEIGHTED[@]}
    item=${WEIGHTED[$R]}
    rand 10
    qty=1
    [ "$R" -ge 8 ] && qty=2
    rand 3
    pay=card
    [ "$R" = 0 ] && pay=cash
    rand ${#STAFF[@]}
    who=${STAFF[$R]}
    ORDER_ID=$((ORDER_ID + 1))
    printf '%02d:%02d:%02d,%d,%s,%d,%s,%s,%s\n' "$hh" "$mm" "$ss" "$ORDER_ID" "${ITEMS[$item]}" "$qty" "${PRICES[$item]}" "$pay" "$who" >>"$csv"
    if [ -n "$log" ]; then
      printf '%s %02d:%02d:%02d INFO  order %d paid by %s\n' "$date" "$hh" "$mm" "$ss" "$ORDER_ID" "$pay" >>"$log"
      rand 25
      if [ "$R" = 0 ] && [ "$pay" = card ]; then
        printf '%s %02d:%02d:%02d ERROR card reader timeout on order %d\n' "$date" "$hh" "$mm" "$ss" "$ORDER_ID" >>"$log"
      elif [ "$R" = 1 ]; then
        printf '%s %02d:%02d:%02d WARN  low stock: oat milk\n' "$date" "$hh" "$mm" "$ss" >>"$log"
      fi
    fi
  done
  if [ -n "$log" ]; then
    printf '%s 16:02:11 INFO  till closed\n' "$date" >>"$log"
  fi
}

LAST_WEEK=(2025-12-29 2025-12-30 2025-12-31 2026-01-01 2026-01-02 2026-01-03 2026-01-04)
THIS_WEEK=(2026-01-05 2026-01-06 2026-01-07 2026-01-08 2026-01-09 2026-01-10 2026-01-11)
for day in "${LAST_WEEK[@]}"; do
  make_day "$day" "orders/archive/$day.csv" "" 30
done
for day in "${THIS_WEEK[@]}"; do
  make_day "$day" "orders/$day.csv" "logs/till-$day.log" 40
done
# A customer's name typed into the wrong box: a stray lower-case item for the Text Tools Lesson to find.
ORDER_ID=$((ORDER_ID + 1))
printf '15:41:09,%d,latte,1,3.20,card,alex\n' "$ORDER_ID" >>orders/2026-01-11.csv
printf '2026-01-11 15:41:09 INFO  order %d paid by card\n' "$ORDER_ID" >>logs/till-2026-01-11.log
# Today's log is till.log; older days keep their date in the name.
mv logs/till-2026-01-11.log logs/till.log

# The card reader's debug log is big, for finding large files with find -size.
{
  i=0
  while [ "$i" -lt 2500 ]; do
    printf '2026-01-10 %02d:%02d:%02d DEBUG reader=CR-200 link=ok signal=%02d battery=%02d%%\n' \
      $((8 + i / 300)) $(((i / 5) % 60)) $((i % 60)) $((40 + i % 50)) $((99 - i / 40))
    i=$((i + 1))
  done
} >logs/card-reader-debug.log

# ---- scripts ----------------------------------------------------------------------------------------------
# The backup script is broken on purpose: Your First Shell Script fixes it. It has no shebang and isn't
# executable, it spells a variable wrong, it doesn't make the backups folder, and it says it worked even when
# it didn't.
write scripts/backup.sh <<'EOF'
# Backs up this week's orders into the backups folder.
SOURCE=orders
DEST=backups/orders-$(date +%Y-%m-%d)

mkdir $DEST
cp $SOURSE/*.csv $DEST
echo "Backup finished"
EOF

# Pretends to be the till: every two seconds it writes a new order to logs/live.log, until you stop it.
write scripts/open-till.sh <<'EOF'
#!/usr/bin/env bash
# The pretend till. It writes an order to logs/live.log every two seconds until you stop it (Ctrl+C or kill).
cd "$(dirname "$0")/.." || exit 1
order=5001
echo "Till open. Writing orders to logs/live.log (stop with Ctrl+C)"
trap 'echo "Till closed."; exit 0' TERM INT
while true; do
  echo "$(date +%H:%M:%S) INFO  order $order paid by card" >>logs/live.log
  order=$((order + 1))
  sleep 2
done
EOF

write scripts/daily-total.sh <<'EOF'
#!/usr/bin/env bash
# Adds up one day's takings: bash scripts/daily-total.sh orders/2026-01-05.csv
set -euo pipefail
file="${1:?Usage: daily-total.sh ORDERS.csv}"
awk -F, 'NR > 1 { total += $4 * $5 } END { printf "Total: %.2f\n", total }' "$file"
EOF

# ---- bin: the café's own commands, for Environment Variables & PATH ---------------------------------------
write bin/specials <<'EOF'
#!/usr/bin/env bash
# Prints today's special, or the special for the day you give it: specials Friday
day="${1:-$(date +%A)}"
here="$(cd "$(dirname "$0")/.." && pwd)"
grep -i "^$day:" "$here/menus/specials.txt" || echo "No special on $day."
EOF

write bin/cafe-hello <<'EOF'
#!/usr/bin/env bash
# Greets you using the café's settings. Load them first with: source config/cafe.env
echo "Welcome to ${CAFE_NAME:-a café with no name}! We open at ${CAFE_OPENS:-some time}."
EOF

# ---- permissions: some right, some wrong on purpose (Permissions & Ownership) -------------------------------
find . -type d -exec chmod 755 {} +
find . -type f -exec chmod 644 {} +
chmod 755 scripts/daily-total.sh bin/specials bin/cafe-hello
# Wrong on purpose: anyone can read and change the till settings, and the till script can't be run.
chmod 666 config/till.conf
chmod 644 scripts/open-till.sh scripts/backup.sh
chmod 600 staff/contacts.csv

# ---- fixed dates, so ls -l and find show the same thing everywhere ------------------------------------------
# touch -t takes [[CC]YY]MMDDhhmm; the same syntax works on macOS and Linux.
stamp() { touch -t "$1" "$2"; }
for day in "${LAST_WEEK[@]}" "${THIS_WEEK[@]}"; do
  t="$(echo "$day" | tr -d -)1605"
  [ -f "orders/$day.csv" ] && stamp "$t" "orders/$day.csv"
  [ -f "orders/archive/$day.csv" ] && stamp "$t" "orders/archive/$day.csv"
  [ -f "logs/till-$day.log" ] && stamp "$t" "logs/till-$day.log"
done
stamp 202601111602 logs/till.log
stamp 202601101559 logs/card-reader-debug.log
for f in README.md .till-settings menus/*.txt staff/* config/* scripts/* bin/*; do
  stamp 202601050900 "$f"
done
stamp 202601081422 "menus/notes from priya.txt"
stamp 202601091010 menus/specials.txt
for d in menus orders/archive orders logs scripts bin config staff .; do
  stamp 202601111602 "$d"
done

cd - >/dev/null
cat <<EOF
✓ Created the café's files in $TARGET

  menus/     drinks, breakfast, lunch and specials
  orders/    a CSV of orders for each day, 5 to 11 January 2026 (last week in orders/archive)
  logs/      the till's log for each day (today's is till.log)
  scripts/   backup.sh (broken!), open-till.sh and daily-total.sh
  bin/       the café's own commands: specials and cafe-hello
  config/    till.conf and cafe.env

  Next: cd $TARGET && ls
EOF
