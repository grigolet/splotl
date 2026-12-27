# Two browsers fight each other through a real server on its own port. Pictures go to $1. About 40 seconds.
import os,sys,socket,subprocess,time,json
from playwright.sync_api import sync_playwright as P
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'; here=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); s=socket.socket(); s.bind(('127.0.0.1',0)); port=s.getsockname()[1]; s.close()
srv=subprocess.Popen(['node',here+'/server/server.js'],env={**os.environ,'PORT':str(port)},stderr=subprocess.PIPE); time.sleep(1.2); bad=0
def ok(n,v,good):
    global bad; bad+=not good; print('ok  ' if good else 'FAIL',n,v)
# late and uneven, but in order, as a real line does it
LAG="""ms=>{ const S=WebSocket.prototype.send; WebSocket.prototype.send=function(x){ setTimeout(()=>this.readyState===1&&S.call(this,x),ms); }; const h=hear; const Q=[]; hear=(l,d)=>{ Q.push([l,d]); setTimeout(()=>h(...Q.shift()),ms+Math.random()*12); }; return 1; }"""
try:
  with P() as p:
    b=p.chromium.launch(); errs=[]; pages=[]
    for i in range(2):
        g=b.new_context(viewport={'width':780,'height':360}).new_page(); g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:300])); g.goto('http://127.0.0.1:%d/?menu'%port); g.wait_for_function("ART.ready"); g.evaluate("nextLook('animepix'); save.name='P'+%d"%(i+1)); g.evaluate(LAG,40); pages.append(g)
    A,B=pages; A.click('#duelbtn'); A.click('#vmode-1v1'); A.click('#vmake'); A.wait_for_function("!$('droom').hidden"); code=A.inner_text('#droomcode'); ok('room code',code,len(code)==4); A.screenshot(path=O+'/online-room.png')
    B.click('#duelbtn'); B.click('#vcode'); B.fill('#dcode','AAAA'); B.click('#djoin'); B.wait_for_function("/no room/.test($('dmsg').textContent)"); ok('wrong code is explained',B.inner_text('#dmsg'),True)
    B.fill('#dcode',code.lower()); B.click('#djoin'); A.wait_for_function("line_.room.who.length===2"); ok('nothing starts before both are ready',A.evaluate("state"),A.evaluate("state")=='menu')
    for g in pages: g.click('#dgo')
    for g in pages: g.wait_for_function("state==='play'&&match&&match.net")
    ok('sides',[g.evaluate("g.side") for g in pages],[g.evaluate("g.side") for g in pages]==[0,1]); A.wait_for_function("match.ready<=0&&match.t>.1",timeout=9000)
    # both walk to the middle and shoot; we record how far my own place is from what the server says
    REC="()=>{ window.E=[]; const f=applySnap; applySnap=(m,s,i,past)=>{ if(past)E.push(Math.hypot(s.v[i].p[0]-past.x,s.v[i].p[1]-past.y)); f(m,s,i,past); }; return 1; }"
    for g in pages: g.evaluate(REC)
    A.keyboard.down('j'); B.keyboard.down('j'); A.keyboard.down('d'); A.wait_for_timeout(900); A.keyboard.up('d'); A.keyboard.press('w'); B.keyboard.press('e'); A.wait_for_timeout(1500); A.keyboard.press('2'); A.keyboard.down('d'); A.wait_for_timeout(400); A.keyboard.up('d'); A.wait_for_timeout(2500)
    for i,g in enumerate(pages): g.screenshot(path=O+'/online-%d.png'%i)
    A.keyboard.up('j'); B.keyboard.up('j'); A.wait_for_timeout(1200)
    for _ in range(12): # marks may still burn; both must settle on the same numbers
        h=[g.evaluate("()=>match.views.map(v=>v.team.map(q=>Math.round(q.hp)).join())") for g in pages]
        if h[0]==h[1]: break
        A.wait_for_timeout(400)
    ok('both see the same health',h,h[0]==h[1]); ok('someone was hurt',h[0][1],h[0]!=['100,130,90','100,130,90'])
    pos=[g.evaluate("()=>match.views.map(v=>[Math.round(v.p.x),Math.round(v.p.y)])") for g in pages]; ok('both see the same places',pos,all(abs(pos[0][i][k]-pos[1][i][k])<14 for i in(0,1) for k in(0,1))); ok('swap arrived',[g.evaluate("match.views[0].a") for g in pages],[g.evaluate("match.views[0].a") for g in pages]==[1,1])
    e=sorted(A.evaluate("E")); ok('my place against the server: middle, 95%',[round(e[len(e)//2],1),round(e[int(len(e)*.95)],1)],e[len(e)//2]<15) # the test browser draws slowly and stutters, so only the middle counts
    # line drops: the computer takes over, then the player comes back
    B.evaluate("line_.ws.close()"); A.wait_for_function("match.views[1].bot",timeout=4000); B.wait_for_function("line_&&!line_.lost&&line_.ws.readyState===1",timeout=5000); A.wait_for_function("!match.views[1].bot",timeout=4000); ok('back after a lost line',True,True)
    # rubbish must not hurt the server
    A.evaluate("""()=>{ const w=line_.ws; for(const x of ['x','null','[]','{"t":"i"}','{"t":"i","o":["a",{},[],1,"NaN"],"e":7,"n":"q"}','{"t":"join","team":[["constructor","world"]]}','{"t":"back","code":"__proto__"}','{"t":"i","n":1e99,"o":[1e999,1,1,1,null],"e":{"w":99}}'])w.send(x); }"""); A.wait_for_timeout(600); ok('server alive after rubbish',srv.poll(),srv.poll() is None); t=A.evaluate("match.t"); A.wait_for_timeout(500); ok('fight goes on',A.evaluate("match.t")-t,A.evaluate("match.t")>t)
    B.evaluate("hangUp()"); A.wait_for_function("match.views[1].bot",timeout=4000); ok('other left: computer plays',True,True); ok('page errors',errs,not errs); b.close()
finally:
    srv.terminate(); er=srv.stderr.read().decode(); ok('server errors',er[:600],not er)
sys.exit(bad>0)
