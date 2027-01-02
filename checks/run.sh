#!/bin/bash
# Runs every check on this copy of the game. Two at a time, about ten minutes. Pictures go to the folder given as $1.
# Needs python with playwright (chromium). PY and PORT can be set from outside.
cd "$(dirname "$0")/.."; T=~/.local/share/splotl-tools; [ -f $T/env.sh ] && . $T/env.sh; PY=${PY:-$T/v/bin/python}; [ -x "$PY" ] || PY=python3
O=${1:-$(mktemp -d)}; mkdir -p "$O"; export PORT=${PORT:-$(python3 -c 'import socket;s=socket.socket();s.bind(("127.0.0.1",0));print(s.getsockname()[1])')}
(cd prototype; exec python3 -m http.server $PORT --bind 127.0.0.1 >/dev/null 2>&1) & S=$!; trap "kill $S" EXIT; sleep .7
r(){ "$PY" checks/"$@" >"$O/$1.log" 2>&1 || echo "CRASH $1"; }
"$PY" checks/loads.py || exit 1
(r rules.py; r controls.py "$O"; r fight.py "$O" animepix; r overflow.py; r stage.py "$O" bot) & (r pages.py "$O"; "$PY" checks/mobs2.py "$O" rules >"$O/mobs2.py.log" 2>&1 || echo "FAILED mobs2.py"; r draw.py "$O"; r bar.py; r touch.py "$O" animepix; "$PY" checks/stage.py "$O" mobs arenas >"$O/stage_pictures.py.log" 2>&1 || echo "CRASH stage pictures") & wait %2 %3
r speed.py; r school.py "$O" & a=$!; r plan.py "$O"; wait $a; r cards.py & a=$!; r challenge.py; wait $a
r lab.py "$O"; r intros.py "$O"; r moves.py "$O"
(r heroes36.py; r ways.py) & a=$!; r offline.py; wait $a; r mobs3.py "$O"; r rush.py; r crown.py; r threat.py; r back.py; r lost.py # alone: it stops the graphics process of its browser
r fresh.py; r film.py; r retry.py "$O"; r practice.py "$O"; r feats.py "$O"; r sound.py "$O"; r audio.py
(r tour.py "$O" tour) & a=$!; "$PY" checks/tour.py "$O" move >"$O/move.py.log" 2>&1 || echo "FAILED move"; wait $a; r accounts.py "$O"; r ground.py; (r still.py 890) & a=$!; r still.py 1366; wait $a
r mythic.py & a=$!; r ending.py; wait $a; r farm.py; r pals.py; r team.py; r settings.py; node checks/inbox.js >"$O/inbox.log" 2>&1 || echo "FAILED inbox"; r academy.py 1 relay,water,street,wall,small,coats & a=$!; r heroes.py; "$PY" checks/academy.py goals >"$O/academy_goals.py.log" 2>&1 || echo "FAILED academy goals"; wait $a; "$PY" checks/academy.py 1 choir,deck,crowd,deal,mile,hit >"$O/academy2.py.log" 2>&1 || echo "FAILED academy 2"
(node checks/duel.js 8 >"$O/duel.log" 2>&1 || echo 'CRASH duel') & r online.py "$O"; r bases.py "$O"; r brawl.py "$O"; r link.py "$O"; wait %4 2>/dev/null
(node checks/duel.js 4 bases >"$O/bases-rules.log" 2>&1 || echo "CRASH bases rules") & node checks/duel.js 8 brawl >"$O/brawl-rules.log" 2>&1 || echo "CRASH brawl rules"; wait %5 2>/dev/null; sleep .2
for l in "$O"/*.log; do echo "== $(basename $l .py.log)"; grep -v WebGL "$l" | grep -v '^ok ' | cut -c1-400; done; echo "pictures: $O"
