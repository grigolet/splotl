# Two people who have never played: one makes a room for Bases, the other opens the link, types a name and joins. link.py <folder for pictures> [address]: without an address a server is started here. About 20 seconds.
import os,sys,socket,subprocess,time
from playwright.sync_api import sync_playwright as P
O=(sys.argv[1] if len(sys.argv)>1 else '/tmp')+'/link-'; srv=None
if len(sys.argv)>2: U=sys.argv[2]
else:
    s=socket.socket(); s.bind(('127.0.0.1',0)); port=s.getsockname()[1]; s.close(); U='http://127.0.0.1:%d/'%port
    srv=subprocess.Popen(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','server/server.js')],env={**os.environ,'PORT':str(port)}); time.sleep(1.2)
def ok(n,good): print('ok  ' if good else 'FAIL',n)
try:
  with P() as p:
    b=p.chromium.launch(); E=[]; G=[]
    for _ in range(2):
        g=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True).new_page(); g.on('pageerror',lambda e:E.append(str(e)[:200])); G.append(g)
    A,B=G; A.goto(U); A.wait_for_function('ART.ready',timeout=60000); A.evaluate("P.tour=1;starter();menu();document.querySelector('#go-versus').click()"); ok('no name, no way on',A.is_disabled('#vnext')); A.fill('#dname','Ann'); A.click('#vnext'); A.click('#vmode-3v3'); A.click('#vmake'); A.wait_for_function("inRoom()"); c=A.inner_text('#droomcode'); A.screenshot(path=O+'room.png')
    B.goto(U+'#'+c); B.wait_for_function('ART.ready',timeout=60000); B.wait_for_timeout(500); B.screenshot(path=O+'name.png'); B.fill('#dname','Bo'); B.click('#vnext'); ok('the code is there already',B.input_value('#dcode')==c); B.click('#djoin'); A.wait_for_function("inRoom().who.length===2",timeout=8000); A.click('#dgo'); B.click('#dgo')
    for g in G: g.wait_for_function("match&&match.net&&match.t>1",timeout=30000)
    B.screenshot(path=O+'play.png'); ok('both in the same fight',[g.evaluate("match.views.map(v=>v.name).join()") for g in G][0].count('Bo')==1); ok('page errors %s'%E,not E); b.close()
finally:
    if srv: srv.terminate()
