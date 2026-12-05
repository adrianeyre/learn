#!/usr/bin/env bats
# Tests for scripts/sales-report.sh. Run them with: bats test

setup() {
  cd "$BATS_TEST_DIRNAME/.."
}

@test "reports on the latest day by default" {
  run scripts/sales-report.sh
  [ "$status" -eq 0 ]
  [ "${lines[0]}" = "Sales report for 2026-12-05 (busy)" ]
  [ "${lines[2]}" = "Takings: 135.00" ]
}

@test "-q prints only the takings" {
  run scripts/sales-report.sh -q -d 2026-11-30
  [ "$status" -eq 0 ]
  [ "$output" = "80.40" ]
}

@test "reads a till export from standard input" {
  run bash -c 'head -n 4 till/2026-12-01.csv | scripts/sales-report.sh -q -'
  [ "$status" -eq 0 ]
  [ "$output" = "9.60" ]
}

@test "a day with no till export fails with exit code 1" {
  run scripts/sales-report.sh -d 2026-12-06
  [ "$status" -eq 1 ]
  [ "$output" = "sales-report: no till export at till/2026-12-06.csv" ]
}

@test "an unknown option fails with exit code 2 and the usage" {
  run scripts/sales-report.sh -x
  [ "$status" -eq 2 ]
  [ "${lines[1]}" = "Usage: scripts/sales-report.sh [-d DAY] [-n TOP] [-q] [FILE]" ]
}
