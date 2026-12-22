#!/bin/bash
# Puts the last commit of main live: ~/.local/share/splotl-live is what visitors get. Work in progress is never served.
set -e; cd "$(dirname "$0")/.."; L=~/.local/share/splotl-live; rm -rf "$L.new"; mkdir -p "$L.new"; git archive main prototype server | tar x -C "$L.new"
if [ -f "$L.new/server/package-lock.json" ]; then (cd "$L.new/server"; npm ci --omit=dev --silent); fi
# Try the new copy on another port first. If the page does not start, the old one stays live.
T=~/.local/share/splotl-tools; if [ -f $T/env.sh ]; then . $T/env.sh; P=8941; (cd "$L.new"; PORT=$P exec node server/server.js >/dev/null) & S=$!; sleep 1; PORT=$P $T/v/bin/python checks/loads.py || { kill $S; echo "NOT live, the old version stays"; exit 1; }; kill $S; fi
rm -rf "$L.old"; [ -d "$L" ] && mv "$L" "$L.old"; mv "$L.new" "$L"; systemctl --user restart splotl; sleep 1; curl -fsS 127.0.0.1:8940/health; echo " live: $(git log --oneline -1 main)"
