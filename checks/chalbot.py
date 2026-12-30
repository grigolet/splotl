"""How hard is the Challenge? The good robot (stagebot.js) plays all four fights in a row with three sets of penalties. chalbot.py <fights> <part 0|1>. PORT: running server."""
import sys,os,re
from pathlib import Path
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parent; SETUP=re.search(r'SETUP="""(.*?)"""',(R/'cards.py').read_text(),re.S)[1]
PICKS=[{},{'hp':3,'atk':2,'def':2,'reload':1,'slowskill':1,'time':1},{'hp':5,'atk':3,'def':3,'reload':2,'slowskill':2,'time':2,'close':1,'powder':1}]
TEAMS=[[['rhea','day',['tempo','deadeye'],1,3],['oren','facet',['volley','hunter'],1,3],['nyra','tide',['chorus','volley'],1,3]],[['ilvara','world',['rush','hunter'],1,3],['lumi','lantern',['volley','deadeye'],1,3],['tali','reed',['catalyst','chorus'],1,3]],[['rhea','cinder',['tempo','deadeye'],1,3],['ilvara','world',['rush','hunter'],1,3],['oren','facet',['volley','hunter'],1,3]]]
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':844,'height':390}); g.goto('http://127.0.0.1:%s/?menu'%os.environ.get('PORT','8931')); g.wait_for_function('ART.ready'); g.add_script_tag(path=str(R/'stagebot.js'))
    for c in range(4):
        if c%2!=int(sys.argv[2]): continue
        for X in PICKS:
            r=[g.evaluate("""([c,X,T])=>{ const ch=CHALLENGES[c],q=simStage({level:ch.scenes[0],challenge:ch,picks:X,care:.95,fire:1,max:220,brain:proBot(),sel:{...EVEN,team:T,hard:0,mods:[hurdleMods(X)],limit:hurdleTime(X)}}); return[!!(q.done&&q.time<hurdleTime(X)),q.time,hurdleScore(X,3),hurdleTime(X)]; }""",[c,X,TEAMS[k%len(TEAMS)]]) for k in range(int(sys.argv[1]))]
            print(g.evaluate(f"CHALLENGES[{c}].name"),f"{r[0][2]} points: won {sum(q[0] for q in r)}/{len(r)}, middle time {sorted(q[1] for q in r)[len(r)//2]:.0f} of {r[0][3]} s",[[int(q[0]),round(q[1])] for q in r],flush=True)
