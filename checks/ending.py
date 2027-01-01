"""The red dots of the shop and the end of a stage (round 52): dots stand where something is new and go after a visit; the guitar starts with the pose, letters fly in, then the voice, and nothing is cut short. PORT: running server"""
import os,re,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
PLAN=re.search(r'PLAN="""(.*?)"""',(Path(__file__).parent/'ways.py').read_text(),re.S)[1]; bad=[]
def ok(name,v,more=''): print('ok  ' if v else 'FAIL',name,more); v or bad.append(name)
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':844,'height':390}); g.on('pageerror',lambda e:bad.append(str(e)) or print('ERROR',e)); J=g.evaluate
    g.goto('http://127.0.0.1:%s/'%os.environ.get('PORT','8931')); g.wait_for_function('ART.ready'); J(PLAN); J('P.tour=1;P.step=99;P.shopseen=undefined;store()'); g.reload(); g.wait_for_function('ART.ready')
    dots=lambda at: J(f"document.querySelectorAll('{at} .newbadge').length"); fresh=lambda: J('SHOPKINDS.map(q=>shopFresh(q[0]).length)')
    J('goHome()'); before=fresh(); ok('a dot over the harbour',dots('#map')>0 and sum(before)>0,before)
    J("shopPage('gun')"); ok('dots on the wares and on the other tabs',dots('#shop')>=before[0],dots('#shop')); ok('a visit puts out its own tab only',fresh()[0]==0 and fresh()[1:]==before[1:],fresh())
    J("SHOPKINDS.forEach(q=>shopPage(q[0]))"); J('goHome()'); ok('no dot over the shop after the visit',sum(fresh())==0 and dots('#go-shop')==0,fresh())
    for how in('clear','defeated'):
        J("()=>{ enterRealm('plan'); save.team=[...STARTERS]; P.run=null; playStory('quay'); }"); g.wait_for_function("state==='play'")
        J("""how=>{ g.ready=0; g.stage.intro=null; g.cut=null; for(let i=0;i<60;i++)update(DT); if(how==='defeated'){ for(const m of g.team){ m.hp=0; m.dead=true; } g.over=1.6; } startOutro(how); const T=window.T={},t=()=>+g.outro.t.toFixed(2);
          (function look(){ const o=g.outro; if(!o||state!=='play'){ T.done=1; return; } if(o.n>(T.n||0)){ T.n=o.n; T.letters=t(); } if(o.said)T.voice??=t(); if(o.rocked)T.guitar??=t(); T.end=t(); requestAnimationFrame(look); })(); }""",how)
        g.wait_for_function('T.done',timeout=20000); q=J('T')
        long={'clear':4.5,'defeated':2.4}[how]; ok(how+': guitar at once, letters, voice, the guitar rings out',q.get('n',0)>6 and q.get('guitar',9)<.45 and q['letters']<=q.get('voice',99)<q['end'] and long<=q['end']-q['guitar']<6,q)
    # Time runs out in the middle of a jump (round 54): the hero lands, nothing is hurt any more
    J("()=>{ P.chapter=3; startExpedition(3); P.run.i=13; P.run.cards=CARDS.slice(0,14).map(c=>c.id); P.run.offer=null; playStage(1); g.ready=0; g.cut=null; }"); g.wait_for_timeout(700)
    J("()=>{ g.p.ko=0; g.p.inv=9; g.p.y=FLOOR-150; g.p.vy=-300; g.p.ground=false; g.t=59.97; }"); g.wait_for_function('g.timeup',timeout=9000); was=J('[g.p.ground,g.mobs.reduce((s,e)=>s+e.hp,0),g.score,me().hp]'); g.wait_for_timeout(1000); q=J('[g.p.ground,g.mobs.reduce((s,e)=>s+e.hp,0),g.score,me().hp]')
    ok('time is up in the air: the hero lands, no damage',not was[0] and q[0] and q[1:]==was[1:],[was,q]); g.wait_for_function("state==='done'",timeout=15000)
    b.close()
print('ok' if not bad else 'FAILED %s'%bad); sys.exit(bool(bad))
