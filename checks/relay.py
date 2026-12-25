# Bell Relay: pages, a fight against the computer, and an online room with two friends on one side. Pictures go to $1. About 35 seconds.
import os,sys,socket,subprocess,time
from playwright.sync_api import sync_playwright as P
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'; here=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); s=socket.socket(); s.bind(('127.0.0.1',0)); port=s.getsockname()[1]; s.close()
srv=subprocess.Popen(['node',here+'/server/server.js'],env={**os.environ,'PORT':str(port)},stderr=subprocess.PIPE); time.sleep(1.2); bad=0
def ok(n,v,good):
    global bad; bad+=not good; print('ok  ' if good else 'FAIL',n,v)
try:
  with P() as p:
    b=p.chromium.launch(); errs=[]; pages=[]
    for i in range(2):
        g=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True,device_scale_factor=1.5).new_page(); g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:300])); g.goto('http://127.0.0.1:%d/?menu'%port); g.wait_for_function("ART.ready"); g.evaluate("save.name='P'+%d"%(i+1)); pages.append(g)
    A,B=pages; A.click('#duelbtn'); A.wait_for_timeout(200); A.screenshot(path=O+'/versus.png'); ok('page fits',A.evaluate("[$('duel').scrollHeight,innerHeight]"),A.evaluate("$('duel').scrollHeight<=innerHeight+1"))
    A.click('#rbot'); A.wait_for_timeout(500); A.screenshot(path=O+'/relay-0.png'); A.evaluate("match.ready=.01"); A.evaluate("()=>{ const c=match.c; c.wait=0; g.p.x=c.x; g.p.y=404; }"); A.wait_for_timeout(500); ok('picked up',A.evaluate("carrying(g)"),A.evaluate("carrying(g)")); 
    A.evaluate("()=>{ g.p.inv=9; touch.fire=1; }"); A.wait_for_timeout(350); A.screenshot(path=O+'/relay-1.png'); held=A.evaluate("[g.aimHeld,g.shots.length]"); A.evaluate("()=>{ touch.fire=null; }"); A.wait_for_timeout(250); ok('hold aims, letting go throws',held,held[0]=='auto' and A.evaluate("match.c.by!==g.i"))
    A.evaluate("()=>{ const c=match.c; c.by=g.i; c.side=0; c.notes=[0,2]; g.p.x=bellX(1)-200; g.p.y=FLOOR; g.p.inv=9; }"); A.wait_for_timeout(60); A.evaluate("()=>{ g.p.x=bellX(1)-20; g.p.y=RELAY.bellY+66; }"); A.wait_for_timeout(350); A.screenshot(path=O+'/relay-2.png'); ok('two carriers: 2 points',A.evaluate("match.score"),A.evaluate("match.score[0]")==2)
    A.evaluate("match.score[0]=6; match.over={side:0,why:'goals'}"); A.wait_for_function("state==='done'",timeout=9000); A.wait_for_timeout(300); A.screenshot(path=O+'/relay-end.png'); A.click('#dleave')
    A.click('#rmake'); A.wait_for_function("!$('droom').hidden"); code=A.inner_text('#droomcode'); B.goto('http://127.0.0.1:%d/?menu#%s'%(port,code)); B.reload(); B.wait_for_function("ART.ready"); B.click('#djoin'); A.wait_for_function("line_.room.who.length===2"); B.click('#dside'); A.wait_for_function("line_.room.who[1].side===1"); B.click('#dside'); A.wait_for_function("line_.room.who[1].side===0"); A.wait_for_timeout(200); A.screenshot(path=O+'/relay-room.png'); A.click('#dgo'); B.click('#dgo')
    for g in pages: g.wait_for_function("state==='play'&&match&&match.net")
    for g in pages: g.evaluate("()=>{ window.D=draw; draw=()=>{}; }") # two browsers drawing in software leave no time for the server
    ok('friends on one side',[g.evaluate("[g.i,g.side,match.views.map(v=>v.team[0].id).join()]") for g in pages],A.evaluate("g.side")==B.evaluate("g.side")); A.wait_for_function("match.t>5",timeout=45000); A.wait_for_timeout(200)
    S="()=>[match.score.join(),match.c.by,match.views.map(v=>Math.round(v.p.x/60)).join()]"; a,c=A.evaluate(S),B.evaluate(S); ok('both see the same score',[a,c],a[0]==c[0]); A.evaluate('()=>{draw=D}'); A.wait_for_timeout(300); A.screenshot(path=O+'/relay-net.png'); ok('page errors',errs,not errs); b.close()
finally:
    srv.terminate(); er=srv.stderr.read().decode(); ok('server errors',er[:600],not er)
sys.exit(bad>0)
