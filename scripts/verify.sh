#!/bin/sh
# SPDX-FileCopyrightText: 2026 Michael Resch
# SPDX-License-Identifier: EUPL-1.2
#
# Checks that the single-file app still follows the project standard and parses.
# Run before every commit:  ./scripts/verify.sh
set -eu

cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT INT TERM
fail=0
bad() { printf 'verify: %s\n' "$*" >&2; fail=1; }

[ -f index.html ] || { echo 'verify: index.html is missing' >&2; exit 1; }

# The app script is the only bare <script>…</script> block; the two vendor bundles start
# on the same line as their opening tag.
awk '/^<script>$/{on=1;next} on&&/^<\/script>$/{on=0} on' index.html >"$tmp/app.js"
[ -s "$tmp/app.js" ] || bad 'no inline app script found'
if command -v node >/dev/null 2>&1; then
  node --check "$tmp/app.js" || bad 'the app script does not parse'
  node scripts/check-i18n.js || bad 'the language dictionaries are incomplete'
  node scripts/mdi-icons.js || bad 'the inline MDI sprite is out of date'
else
  echo 'verify: node not found, skipping the JavaScript and i18n checks' >&2
fi

grep -qE "^const APP_VERSION = '[0-9]+\.[0-9]+\.[0-9]+';" index.html ||
  bad 'APP_VERSION is missing or is not an X.Y.Z literal'

# Standard, section 11: the browser loads only the app itself (plus the update check).
if grep -nE '<script[^>]+src=|<iframe|<object|<embed' index.html >"$tmp/refs"; then
  printf '%s\n' 'verify: external or embedded content found:' >&2; cat "$tmp/refs" >&2; fail=1
fi
if grep -nE '<link[^>]+href=["'"'"']?(https?:)?//|<img[^>]+src=["'"'"']?(https?:)?//' index.html >"$tmp/refs"; then
  printf '%s\n' 'verify: external styles or images found:' >&2; cat "$tmp/refs" >&2; fail=1
fi
if grep -nE '@import|url\(["'"'"']?https?:|url\(["'"'"']?//' index.html >"$tmp/refs"; then
  printf '%s\n' 'verify: CSS loads an external resource:' >&2; cat "$tmp/refs" >&2; fail=1
fi
{
  grep -n 'fetch(' index.html | grep -v 'api\.github\.com' || true
  grep -nE 'XMLHttpRequest|sendBeacon|new WebSocket' index.html || true
} >"$tmp/refs"
if [ -s "$tmp/refs" ]; then
  printf '%s\n' 'verify: network access other than the update check:' >&2
  cat "$tmp/refs" >&2; fail=1
fi

if [ "$fail" -eq 0 ]; then
  echo 'verify: ok'
else
  echo 'verify: failed' >&2
  exit 1
fi
