#!/usr/bin/env bats
# Tests for scripts/stock-check.sh. Run them with: bats test

setup() {
  cd "$BATS_TEST_DIRNAME/.."
}

@test "checks every item and counts the low ones" {
  run scripts/stock-check.sh
  [ "$status" -eq 0 ]
  [ "${lines[2]}" = "LOW: oat milk (l) (3 left, minimum 6)" ]
  [ "${lines[-1]}" = "2 of 6 low" ]
}

@test "--low lists only what's running low" {
  run scripts/stock-check.sh --low
  [ "$status" -eq 0 ]
  [ "${#lines[@]}" -eq 3 ]
  [ "${lines[1]}" = "LOW: scones (5 left, minimum 8)" ]
}

@test "checks one item by its full name, spaces and all" {
  run scripts/stock-check.sh "oat milk (l)"
  [ "$status" -eq 0 ]
  [ "$output" = "LOW: oat milk (l) (3 left, minimum 6)
1 of 1 low" ]
}

@test "a * in the name is not a wildcard" {
  run scripts/stock-check.sh "s*"
  [ "$status" -eq 1 ]
  [ "$output" = "Unknown item: s*" ]
}

@test "an unknown item fails with exit code 1" {
  run scripts/stock-check.sh tea
  [ "$status" -eq 1 ]
  [ "$output" = "Unknown item: tea" ]
}
