#!/usr/bin/env bash
set -euo pipefail

DST="$HOME/.gemini/config/plugins/flow-antigravity"
if [ -d "$DST" ]; then
  rm -rf "$DST"
  echo "Removed $DST"
else
  echo "Not installed: $DST"
fi
