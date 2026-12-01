#!/usr/bin/env bash
# Usage: scripts/deploy.sh <path-to-cedarparkgames.com-checkout>
# Builds the game and replaces <checkout>/mahjong/ with dist/. Does not commit or push.
set -euo pipefail

if [ $# -ne 1 ]; then
  echo "usage: $0 <path-to-cedarparkgames.com-checkout>" >&2
  exit 1
fi
if [ ! -d "$1" ]; then
  echo "error: '$1' is not a directory; refusing to deploy" >&2
  exit 1
fi
target=$(cd "$1" && pwd)
if [ ! -f "$target/CNAME" ]; then
  echo "error: '$target' has no CNAME; refusing to deploy" >&2
  exit 1
fi

root=$(cd "$(dirname "$0")/.." && pwd)
cd "$root"
npm run build

rm -rf "$target/mahjong"
cp -R dist "$target/mahjong"

git -C "$target" status --short
