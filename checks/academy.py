"""The rooms of the Academy: how often does a robot win that follows the rule (or takes one of the choices), and one that plays as always? PORT: running server.
academy.py <fights> <part 0|1> [room,...] [life factor]; life factor "solve": looks for the health at which the best way needs 38 s, and prints it"""
import sys,os,re
from pathlib import Path
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parent; N=int(sys.argv[1]); PART=int(sys.argv[2]); ONLY=sys.argv[3].split(',') if len(sys.argv)>3 and sys.argv[3] else None; SOLVE=sys.argv[4:]==['solve']; F=float(sys.argv[4]) if len(sys.argv)>4 and not SOLVE else 1
BOT="""()=>{ window.WAYS={
 fresh:()=>{ const pro=proBot(); return(since,none)=>{ const was=g.a; if(!none&&since>3.9&&g.swapT<=0){ for(let k=1;k<3;k++){ const i=(g.a+k)%3; if(!g.team[i].dead&&!(g.team[i].load>.6)){ input.swap=i; return 0; } } } const m=me(); if(m.cd<=0&&canSkill(m.id)&&m.id!=='ilvara')input.buddy=true; if(m.id==='ilvara'&&crownBot())input.buddy=true; if(m.en>=ENERGY)input.ult=true; return since; }; },
 relay:()=>(since,none)=>{ const m=me(),go=()=>{ if(g.swapT>0)return since; for(let k=1;k<3;k++){ const i=(g.a+k)%3; if(!g.team[i].dead){ input.swap=i; return 0; } } return since; }; if(none)return since; if(m.en>=ENERGY&&g.lit())input.ult=true; if(m.cd<=0&&canSkill(m.id)&&(!g.lit()||since>4)){ input.buddy=true; m.gave=g.t; return since; } if(m.gave&&g.t-m.gave<2&&g.t-m.gave>.1&&g.t-(m.castAt||0)>.1){ const q=go(); if(q===0)m.gave=0; return q; } if(!g.lit()&&m.cd>1.5&&since>1.2)return go(); return since; } }; }"""
RUN="""([id,pick,own,f])=>{ const q=roomOf(id),L=LEVELS['room-'+id],keep=L.tough; L.tough*=f; try{ const near={near:170,far:620}[id]; const r=simStage({level:'room-'+id,care:.85,fire:.85,max:62,near:own?near:0,brain:own&&WAYS[id]?WAYS[id]():proBot(),sel:roomSel(q,pick)}); return[!!(r.done&&r.time<60),r.time,r.falls]; }finally{ L.tough=keep; } }"""
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':844,'height':390}); E=[]; g.on('pageerror',lambda e:E.append(str(e))); g.goto('http://127.0.0.1:%s/?menu'%os.environ.get('PORT','8931')); g.wait_for_function('ART.ready'); g.add_script_tag(path=str(R/'stagebot.js')); g.evaluate(BOT)
    L=g.evaluate("ROOMLIST.map(q=>[q.id,q.picks?q.picks.map(String):0])")
    for k,(id,picks) in enumerate(L):
        if k%2!=PART or ONLY and id not in ONLY: continue
        if SOLVE:
            f=.6; ways=range(len(picks)) if picks else [0]
            for turn in range(4):
                n=max(3,N//len(ways)) if turn<2 else N//2+1; best=min(sorted(g.evaluate(RUN,[id,w,1,f])[1] for _ in range(n))[n//2] for w in ways); f*=.55 if best>=59.5 else (38-5)/(best-5)
            print('life',id,round(f*g.evaluate(f"roomOf('{id}').life"),1),flush=True); continue
        for name,pick,own in ([(x[:22],i,1) for i,x in enumerate(picks)] if picks else [('follows the rule',0,1),('plays as always',0,0)]):
            r=[g.evaluate(RUN,[id,pick,own,F]) for _ in range(N)]; t=sorted(x[1] for x in r); print(f'{id:8} {name:24} won {sum(x[0] for x in r)}/{N}  middle {t[N//2]:.0f} s  falls {sum(x[2] for x in r)/N:.1f}',flush=True)
    print('ERR',E)
