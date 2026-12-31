#!/bin/bash
# Puts the last commit of main live: ~/.local/share/splotl-live is what visitors get. Work in progress is never served.
# deploy.sh next: the same for the branch 'proposal', at its own address (services splotl-next and splotl-next-tunnel).
set -e; cd "$(dirname "$0")/.."; B=main; N=splotl; Q=8940; L=~/.local/share/splotl-live; if [ "$1" = next ]; then B=proposal; N=splotl-next; Q=8942; L=~/.local/share/splotl-next; fi; rm -rf "$L.new"; mkdir -p "$L.new"; git archive $B prototype server | tar x -C "$L.new"
sed -i "s/^const BUILD=.*/const BUILD='$(git rev-parse --short $B)';/" "$L.new/prototype/version.js"
if [ -f "$L.new/server/package-lock.json" ]; then (cd "$L.new/server"; npm ci --omit=dev --silent); fi
# Try the new copy on another port first. If the page does not start, the old one stays live.
T=~/.local/share/splotl-tools; if [ -f $T/env.sh ]; then . $T/env.sh; P=8941; (cd "$L.new"; PORT=$P exec node server/server.js >/dev/null) & S=$!; sleep 1; PORT=$P $T/v/bin/python checks/loads.py || { kill $S; echo "NOT live, the old version stays"; exit 1; }; kill $S; fi
rm -rf "$L.old"; [ -d "$L" ] && mv "$L" "$L.old"; mv "$L.new" "$L"; systemctl --user restart $N; sleep 1; curl -fsS 127.0.0.1:$Q/health; echo " live: $(git log --oneline -1 $B)"
