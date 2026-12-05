#!/usr/bin/env bash
# Installs the two tools Lesson 9 uses, at the exact versions the Lessons were checked with:
#   ShellCheck 0.12.0   finds bugs and risky habits in shell scripts
#   bats-core 1.14.0    runs tests written for Bash scripts
#
# Usage: bash tools/install.sh [PREFIX]   (PREFIX is ~/.local if you leave it out)
# The commands go in PREFIX/bin. Most Linux and WSL setups already have ~/.local/bin on their PATH; if `shellcheck`
# isn't found afterwards, add it: echo 'export PATH="$HOME/.local/bin:$PATH"' >>~/.bashrc, then open a new terminal.
# Package managers work too (brew install shellcheck bats-core), but they may give you different versions.
set -euo pipefail

SHELLCHECK_VERSION=0.12.0
BATS_VERSION=1.14.0
prefix="${1:-$HOME/.local}"

die() {
  echo "install.sh: $*" >&2
  exit 1
}

case "$(uname -s).$(uname -m)" in
  Linux.x86_64) platform=linux.x86_64 sum=11b3672390576d2dc9d7172d52d51a90f917100b07e0f840a1a96bcc6bc9294e ;;
  Linux.aarch64 | Linux.arm64) platform=linux.aarch64 sum=67c620344c90f87fe229844d537bc45499c9e6bb93efeb136d0ccf05b6f51aed ;;
  Darwin.x86_64) platform=darwin.x86_64 sum=5d7d970bb3b1f4bbc085bb832931732628969873df9e13678cd0204ab540fc65 ;;
  Darwin.arm64) platform=darwin.aarch64 sum=c014f7e5f766d68c9ce6f2cd322f8c2b7e531dc7ad7f008b30ec76b6d606a307 ;;
  *) die "no shellcheck download for $(uname -s) $(uname -m); try your package manager instead" ;;
esac
bats_sum=bb537b70b15b732f6d8827dd6578e3d8ce166636ce1f18ea9a074184fcce9177

command -v curl >/dev/null || die "curl is needed to download the tools"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

# check FILE SHA256 — stops if the download isn't exactly the file these Lessons were checked with.
check() {
  local actual
  if command -v sha256sum >/dev/null; then
    actual="$(sha256sum "$1" | cut -d' ' -f1)"
  else
    actual="$(shasum -a 256 "$1" | cut -d' ' -f1)"
  fi
  [[ $actual == "$2" ]] || die "$1 has the wrong checksum; the download may be damaged, so nothing was installed"
}

echo "Downloading shellcheck $SHELLCHECK_VERSION and bats-core $BATS_VERSION…"
curl -fsSL -o "$work/shellcheck.tar.gz" \
  "https://github.com/koalaman/shellcheck/releases/download/v$SHELLCHECK_VERSION/shellcheck-v$SHELLCHECK_VERSION.$platform.tar.gz"
curl -fsSL -o "$work/bats.tar.gz" "https://github.com/bats-core/bats-core/archive/refs/tags/v$BATS_VERSION.tar.gz"
check "$work/shellcheck.tar.gz" "$sum"
check "$work/bats.tar.gz" "$bats_sum"

mkdir -p "$prefix/bin"
tar -xzf "$work/shellcheck.tar.gz" -C "$work"
cp "$work/shellcheck-v$SHELLCHECK_VERSION/shellcheck" "$prefix/bin/shellcheck"
chmod 755 "$prefix/bin/shellcheck"
tar -xzf "$work/bats.tar.gz" -C "$work"
"$work/bats-core-$BATS_VERSION/install.sh" "$prefix" >/dev/null

echo "Installed in $prefix/bin:"
echo "  $("$prefix/bin/shellcheck" --version | sed -n 's/^version: /shellcheck /p')"
echo "  $("$prefix/bin/bats" --version)"
