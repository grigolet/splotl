"""The rooms of the Academy. PORT: running server.
academy.py goals            a pupil who does what the pulsing button says finishes every lesson, and one who presses at random does not
academy.py <fights> [room,...] [life factor]   rooms with a choice: the middle time of a robot with each choice. Right: under 50 s. Wrong: the minute is over (at least half of the choices)
Two robots, because people play both ways: "swaps" changes the hero all the time, "stays" keeps the hero whose weapon counts. For each choice the better one is taken."""
import sys,os,itertools
from pathlib import Path
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parent; bad=0
PUPIL="""([id,mad])=>{ playRoom(roomOf(id)); state='x'; g.ready=0; let end=false,n=0,last='',wait=0; const G=g.goal;
  while(!end&&n++<95*120){ const s=G.R.steps[G.i],p=g.p,k=G.n+':'+G.i; if(k!==last){ last=k; wait=.35; } wait-=DT; input.jumpHeld=true;
    let key=s&&G.rest<=0&&!G.over?(s.who?'h'+seat3(s.who):s.key||''):''; if(mad&&n%60===0)key=['fire','buddy','ult','h0','h1','h2'][Math.random()*6|0]; else if(mad)key='';
    input.fire=key==='fire'||mad; const to=!mad&&s&&s.go?s.go()-p.x:0; input.x=Math.abs(to)<12?0:Math.sign(to); if(!mad&&s&&s.go&&p.ground&&Math.random()<.03)input.jump=true;
    if(wait<=0||mad){ if(key==='buddy'){ input.buddy=true; wait=.3; } if(key==='ult')input.ult=true; if(key[0]==='h'&&g.swapT<=0&&g.team[+key[1]])input.swap=+key[1]; if(!mad&&id==='beat'&&s&&s.on==='beat'&&offBeat()<.1){ const m=me(); if(m.cd<=0&&!g.acted.skill)input.buddy=true; else if(g.swapT<=0&&!g.acted.swap)input.swap=(g.a+1)%3; } }
    end=update(DT); } return[!!G.over,+g.t.toFixed(1),G.n]; }"""
RUN="""([id,pick,stay,f])=>{ const q=roomOf(id),L=LEVELS['room-'+id],keep=L.tough,main=q.wears||q.main; L.tough*=f; const pro=proBot(), brain=(since,none)=>{ const r=pro(since,none); if(stay&&me().id===main&&since<14&&input.swap>=0){ input.swap=-1; return since; } return r; }; try{ return simStage({level:'room-'+id,care:.85,fire:.85,max:62,near:0,brain,sel:roomSel(q,pick)}).time; }finally{ L.tough=keep; } }"""
RELAY="""()=>{ const go=since=>{ if(g.swapT>0)return since; for(let k=1;k<3;k++){ const i=(g.a+k)%3; if(!g.team[i].dead){ input.swap=i; return 0; } } return since; };
  return simStage({level:'room-relay',care:.85,fire:.85,max:62,near:0,sel:roomSel(roomOf('relay'),0),brain:(since,none)=>{ const m=me(); if(none)return since; if(m.en>=ENERGY&&g.lit())input.ult=true; if(m.cd<=0&&canSkill(m.id)&&(!g.lit()||since>4)){ input.buddy=true; m.gave=g.t; return since; } if(m.gave&&g.t-m.gave<2&&g.t-m.gave>.1&&g.t-(m.castAt||0)>.1){ const q=go(since); if(q===0)m.gave=0; return q; } if(!g.lit()&&m.cd>1.5&&since>1.2)return go(since); return since; }}).time; }"""
def ok(n,v,x=''):
    global bad; print('ok  ' if v else 'FAIL',n,x,flush=True); bad+=not v
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':844,'height':390}); E=[]; g.on('pageerror',lambda e:E.append(str(e))); g.goto('http://127.0.0.1:%s/?menu'%os.environ.get('PORT','8931')); g.wait_for_function('ART.ready'); g.add_script_tag(path=str(R/'stagebot.js')); g.evaluate("window.requestAnimationFrame=()=>0")
    if sys.argv[1]=='goals':
        for id in g.evaluate("ROOMLIST.filter(q=>q.goal).map(q=>q.id)"):
            r=g.evaluate(PUPIL,[id,0]); m=g.evaluate(PUPIL,[id,1]); ok(f'{id}: the pupil is done',r[0],r); print('     at random',m)
    else:
        N=int(sys.argv[1]); ONLY=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else None; F=float(sys.argv[3]) if len(sys.argv)>3 else 1
        for id,kind,picks,n in g.evaluate("ROOMLIST.filter(q=>!q.goal).map(q=>[q.id,q.pick||'',q.picks||[],q.team.length])"):
            if ONLY and id not in ONLY: continue
            if not kind: t=sorted(g.evaluate(RELAY) for _ in range(N)); u=sorted(g.evaluate(RUN,[id,0,1,F]) for _ in range(N)); ok(f'{id}: follows the rule {t[N//2]:.0f} s, stays with one hero {u[N//2]:.0f} s',t[N//2]<52 and u[N//2]>t[N//2]+6); continue
            ways=g.evaluate("id=>{ const q=roomOf(id),L=[]; for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++)if(buildOk(q,[a,b,c]))L.push([a,b,c]); return L; }",id) if kind=='build' else [list(w) for w in itertools.permutations(picks,n)] if kind=='wear' else range(len(picks)); out=[]; main=g.evaluate("id=>roomOf(id).wears||roomOf(id).main||''",id)
            for w in ways: out.append((min(sorted(g.evaluate(RUN,[id,w,s,F]) for _ in range(N))[N//2] for s in ([0,1] if main else [0])),' '.join(map(str,w)) if kind in('wear','build') else str(picks[w])[:26]))
            out.sort(); good=sum(t<50 for t,_ in out); lost=sum(t>=59.5 for t,_ in out); print('    ',', '.join(f'{t:.0f} {w}' for t,w in out[:8]))
            if kind=='build': ok(f'{id}: {len(ways)} of 27 builds reach the number, and every one of them wins in time',0<len(ways)<=6 and out[-1][0]<52); continue
            if kind in('gun','core','wear'): ok(f'{id}: {good} of {len(out)} choices are good, {lost} fail',0<good<=len(out)/3 and lost>=len(out)/2 if kind!='core' else good==1)
            else: ok(f'{id}: the best choice is enough',out[0][0]<52)
    ok('no errors',not E,E); b.close()
sys.exit(bad>0)
