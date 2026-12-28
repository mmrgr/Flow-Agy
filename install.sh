#!/usr/bin/env bash
set -euo pipefail

SRC="$(cd "$(dirname "$0")" && pwd)"
DST="$HOME/.gemini/config/plugins/flow-antigravity"

mkdir -p "$DST"
cp -f "$SRC/plugin.json" "$SRC/mcp_config.json" "$SRC/hooks.json" "$DST/"
rm -rf "$DST/dist" "$DST/assets" "$DST/skills"
cp -r "$SRC/dist" "$SRC/assets" "$SRC/skills" "$DST/"

echo "Installed flow-antigravity to $DST"
echo "Open the right side pane (+) -> Flow, or restart Antigravity if it does not appear yet."
