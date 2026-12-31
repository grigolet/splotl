# The brawl online: three players, one who watches and one who comes late, through a real server on its own port. Team changes before the fight and before the next one. Pictures go to $1. About 50 seconds.
import os,sys,socket,subprocess,time
from playwright.sync_api import sync_playwright as P
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'; here=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); s=socket.socket(); s.bind(('127.0.0.1',0)); port=s.getsockname()[1]; s.close()
# the server of this check has a door to end a fight early: a line on its input beats that player's team
SRV="""process.env.PORT=%d; const m=require('module'),load=m._load; let R; m._load=function(n,...a){ const x=load.call(this,n,...a); return n==='./rules.js'?root=>{ R=x(root); const f=R.newMatch; R.newMatch=(...q)=>globalThis.M=f(...q); return R; }:x; }; process.stdin.on('data',d=>{ for(const n of String(d).trim().split('\\n')){ const v=M.views.find(v=>v.name===n); for(const q of v.team){ q.hp=0; q.dead=true; } v.p.ko=999; } }); require(%r);"""%(port,os.path.abspath(here+'/server/server.js'))
srv=subprocess.Popen(['node','-e',SRV],stdin=subprocess.PIPE,stderr=subprocess.PIPE); time.sleep(1.2); bad=0
def ok(n,v,good):
    global bad; bad+=not good; print('ok  ' if good else 'FAIL',n,v)
def beat(n): srv.stdin.write((n+'\n').encode()); srv.stdin.flush()
try:
  with P() as p:
    b=p.chromium.launch(); errs=[]; T={}
    def page(n):
        g=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True).new_page(); g.on('pageerror',lambda e:errs.append(n+' '+str(e)+(e.stack or '')[:300])); g.goto('http://127.0.0.1:%d/?menu'%port); g.wait_for_function("ART.ready"); g.evaluate("n=>{ save.name=n; backStage=()=>{}; window.D=draw; draw=()=>{}; }",n); g.click('#duelbtn'); T[n]=g; return g
    def shot(g,n): g.evaluate("()=>{draw=D}"); g.wait_for_timeout(350); g.screenshot(path=O+'/'+n+'.png'); g.evaluate("()=>{draw=()=>{}}")
    A=page('Ann'); A.click('#vmode-brawl'); A.click('#vmake'); A.wait_for_function("inRoom()"); code=A.inner_text('#droomcode'); ok('alone it cannot start',A.is_disabled('#dgo'),A.is_disabled('#dgo'))
    for n in('Bo','Cy','Dee'): g=page(n); g.click('#vcode'); g.fill('#dcode',code); g.click('#dlook' if n=='Dee' else '#djoin'); g.wait_for_function("inRoom()")
    B,C,D=T['Bo'],T['Cy'],T['Dee']; A.wait_for_function("inRoom().who.length===4"); ok('three play, one watches',A.evaluate("inRoom().who.map(w=>w.name+w.watch).join()"),A.evaluate("inRoom().who.map(w=>w.watch).join()")=='0,0,0,1')
    B.click('#droomteam'); B.click('#tslot-0'); B.click('#tpart-hero'); B.click('#thero-lumi'); B.click('#tpart-gun'); B.click('#tgun-prism'); B.click('#editdone'); A.wait_for_function("inRoom().who[1].team[0].join()==='lumi,prism'"); ok('others see the new team',True,True)
    A.click('#dmore'); A.wait_for_function("inRoom().bots===1"); A.click('#dgo'); B.click('#dgo'); A.wait_for_timeout(300); ok('waits for the third',[A.evaluate("state"),A.inner_text('#dsteps')],A.evaluate("state")=='menu' and 'Cy' in A.inner_text('#dsteps')); shot(A,'brawl-room'); ok('room fits',A.evaluate("[$('duel').scrollHeight,$('duel').scrollWidth]"),A.evaluate("$('duel').scrollHeight<=innerHeight+1&&$('duel').scrollWidth<=innerWidth"))
    C.click('#dgo'); L=[A,B,C,D]
    for g in L: g.wait_for_function("state==='play'&&match&&match.net")
    ok('four sides, each a side of their own',A.evaluate("match.views.map(v=>v.side).join()"),A.evaluate("match.views.map(v=>v.side).join()")=='0,1,2,3'); ok('who plays which',[g.evaluate("[match.you,g.name].join()") for g in L],all(g.evaluate("g.name")==n for g,n in((A,'Ann'),(B,'Bo'),(C,'Cy'))) and D.evaluate("match.you")==-1); ok('team arrived',B.evaluate("g.team[0].id+g.team[0].w.id"),B.evaluate("g.team[0].id+g.team[0].w.id")=='lumiprism')
    i=A.evaluate("match.you"); D.click('#look-%d'%i); ok('watching Ann',D.evaluate("g.name"),D.evaluate("g.name")=='Ann'); A.wait_for_function("match.t>.3",timeout=20000); A.keyboard.down('j'); A.keyboard.down('d'); A.wait_for_timeout(1500); A.keyboard.up('d'); A.wait_for_timeout(900)
    a,d=A.evaluate("[g.p.x,g.team.map(q=>Math.round(q.hp)).join(),g.w.id]"),D.evaluate("[g.p.x,g.team.map(q=>Math.round(q.hp)).join(),g.w.id]"); ok('the watcher sees Ann where she is',[a,d],abs(a[0]-d[0])<60 and a[2]==d[2]); shot(D,'brawl-watch'); shot(A,'brawl-play')
    E=page('Eve'); E.click('#vcode'); E.fill('#dcode',code); E.click('#djoin'); E.wait_for_function("inRoom()&&inRoom().live"); ok('who comes late waits for the next round',E.inner_text('#dsteps'),'next one' in E.inner_text('#dsteps')); E.click('#dsee'); E.wait_for_function("match&&match.t>1"); ok('and may watch this one',E.evaluate("match.you"),E.evaluate("match.you")==-1)
    beat('Ann'); A.wait_for_function("watching()",timeout=6000); ok('out: sees another player',A.evaluate("[g.name,stillIn(g)]"),A.evaluate("stillIn(g)")); D.wait_for_function("g.name!=='Ann'",timeout=4000); ok('the watcher moves on',D.evaluate("g.name"),True)
    A.click('#watchleave'); A.wait_for_function("!$('droom').hidden"); ok('back in the room while the others play',A.inner_text('#dsteps'),'Round in progress' in A.inner_text('#dsteps')); A.click('#droomteam'); A.click('#tslot-1'); A.click('#tpart-hero'); A.click('#thero-nyra'); A.click('#editdone')
    bot=B.evaluate("match.views.find(v=>v.bot).name"); beat(bot); beat('Cy'); B.wait_for_function("state==='done'",timeout=15000); D.wait_for_function("state==='done'",timeout=9000); C.wait_for_function("state==='done'",timeout=9000); ok('results',[B.inner_text('#dverdict'),C.inner_text('#dverdict'),D.inner_text('#dverdict')],B.inner_text('#dverdict')=='You win!' and D.inner_text('#dverdict')=='Bo wins' and 'of 4' in C.inner_text('#dverdict')); shot(C,'brawl-end')
    A.wait_for_function("!inRoom().live"); B.click('#dchange'); B.click('#tpart-hero'); B.click('#thero-rhea'); B.click('#editdone'); ok('back at the result',B.evaluate("$('duelend').hidden"),not B.evaluate("$('duelend').hidden")); C.click('#dagain'); C.wait_for_function("/1 of 4/.test($('dwait').textContent)"); B.click('#dagain'); D.click('#dtoroom'); A.click('#dgo'); E.click('#dtoroom') if E.evaluate("state")=='done' else None; E.wait_for_function("!$('dgo').hidden",timeout=9000); E.click('#dgo')
    for g in L+[E]: g.wait_for_function("state==='play'&&match&&match.net&&!match.over",timeout=9000)
    ok('next round with new teams',[g.evaluate("g.team.map(q=>q.id).join()") for g in(A,B,E)],A.evaluate("g.team[1].id")=='nyra' and B.evaluate("g.team[0].id")=='rhea' and E.evaluate("match.you>=0&&match.views.length===5"))
    B.evaluate("line_.ws.close()"); A.wait_for_function("match.views.find(v=>v.name==='Bo').bot",timeout=4000); A.wait_for_function("!match.views.find(v=>v.name==='Bo').bot",timeout=6000); ok('back after a lost line',True,True)
    A.evaluate("""()=>{ const w=line_.ws; for(const x of ['{"t":"team","team":7}','{"t":"team","team":[["constructor","world"],[],1]}','{"t":"bots","n":1e9}','{"t":"watch"}','{"t":"ready","on":{}}','{"t":"see"}','{"t":"side"}'])w.send(x); }"""); A.wait_for_timeout(500); ok('server alive after rubbish',srv.poll(),srv.poll() is None); ok('page errors',errs,not errs); b.close()
finally:
    srv.terminate(); er=srv.stderr.read().decode(); ok('server errors',er[:600],not er)
sys.exit(bad>0)
