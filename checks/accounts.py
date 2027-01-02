# Two phones and one account: guest, code, both changed, no line, records, signing out. Starts its own server with an empty book. Pictures go to $1. About 30 seconds.
import os,sys,socket,subprocess,time,tempfile,shutil
from playwright.sync_api import sync_playwright as P
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'; here=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); bad=0
def ok(n,good,v=''):
    global bad; bad+=not good; print('ok  ' if good else 'FAIL',n,'' if good else v)
r=subprocess.run(['node','--no-warnings',here+'/checks/accounts.js'],capture_output=True,text=True); print(r.stdout.strip(),r.stderr[-300:]); bad+=r.returncode!=0
s=socket.socket(); s.bind(('127.0.0.1',0)); port=s.getsockname()[1]; s.close(); d=tempfile.mkdtemp(); srv=subprocess.Popen(['node','--no-warnings',here+'/server/server.js'],env={**os.environ,'PORT':str(port),'DB':d+'/book/x.db'}); time.sleep(1.2)
try:
  with P() as p:
    b=p.chromium.launch(); errs=[]; C=[]
    def phone():
        c=b.new_context(viewport={'width':780,'height':360},has_touch=True,is_mobile=True); g=c.new_page(); g.set_default_timeout(25000); g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:300])); g.goto('http://127.0.0.1:%d/'%port); g.wait_for_function("ART.ready"); C.append(c); return g
    def plan(g,xp): g.evaluate("xp=>{ P.tour=1;starter(); enterRealm('plan'); for(const h of CREW.slice(0,5))joinPlan(h); P.xp=xp; P.coins=700; P.step=99; P.best.crab={pts:12,t:141.24,team:CREW.slice(0,3),picks:{}}; store(); delete P.met; store(); }",xp)
    A=phone(); plan(A,3000); A.evaluate("harbour?.()") if A.evaluate("typeof harbour==='function'") else 0; A.reload(); A.wait_for_function("ART.ready"); A.wait_for_timeout(600); A.evaluate("setAt='account';options()"); A.wait_for_function("ACCT.me===null&&$('acguest')"); ok('no Google button without a client',A.evaluate("!document.querySelector('.gbtn')")); A.evaluate("save.name='Ana'; $('acct').scrollIntoView()"); A.wait_for_timeout(300); A.screenshot(path=O+'/acct-none.png')
    A.click('#acguest'); A.wait_for_function("ACCT.code&&save.acct&&save.acct.n===1"); code=A.evaluate("ACCT.code"); A.evaluate("$('acct').scrollIntoView()"); A.wait_for_timeout(300); A.screenshot(path=O+'/acct-code.png'); A.evaluate("acctBests()")
    B=phone(); B.evaluate("setAt='account';options()"); B.wait_for_function("$('accode')"); B.on('dialog',lambda q:q.accept(code)); 
    with B.expect_navigation(): B.click('#accode')
    B.wait_for_function("ART.ready&&ACCT.me&&save.acct"); ok('the second phone has the progress',B.evaluate("[P.xp,P.heroes.length,save.acct.n]")==[3000,5,1],B.evaluate("[P.xp,P.heroes.length,save.acct]"))
    B.evaluate("P.xp=3500; store()"); B.wait_for_function("save.acct.n===2"); ok('a change is sent by itself',True)
    with A.expect_navigation(): A.evaluate("()=>{ acctWho(); }")
    A.wait_for_function("ART.ready&&ACCT.me"); ok('and comes to the first',A.evaluate("P.xp")==3500,A.evaluate("P.xp"))
    C[0].set_offline(True); A.evaluate("P.xp=4000; store(); acctSync()"); ok('without a line nothing breaks',A.evaluate("P.xp")==4000 and A.evaluate("save.acct.n")==2); B.evaluate("P.xp=3700; store(); acctSync()"); B.wait_for_function("save.acct.n===3"); C[0].set_offline(False); A.evaluate("()=>{ acctSync(); }"); A.wait_for_function("ACCT.clash"); A.evaluate("setAt='account';options()"); A.evaluate("$('acct').scrollIntoView()"); A.wait_for_timeout(300); A.screenshot(path=O+'/acct-clash.png'); ok('both changed: a choice',A.evaluate("/3,?700 XP/.test($('acktheirs').textContent)&&/4,?000 XP/.test($('ackmine').textContent)"),A.inner_text('#acct'))
    A.click('#ackmine'); A.wait_for_function("save.acct.n===4&&!ACCT.clash")
    with B.expect_navigation(): B.evaluate("()=>{ acctWho(); }")
    B.wait_for_function("ART.ready&&ACCT.me"); ok('the chosen one goes to both',B.evaluate("P.xp")==4000,B.evaluate("P.xp"))
    n=B.evaluate("save.acct.n"); B.evaluate("store()"); B.wait_for_timeout(500); B.evaluate("acctSync()"); B.wait_for_timeout(400); ok('nothing new, nothing sent',B.evaluate("save.acct.n")==n)
    A.evaluate("challengePage('crab')"); A.wait_for_selector('#chalboard'); A.wait_for_timeout(300); A.screenshot(path=O+'/acct-chal.png'); A.click('#chalboard'); A.wait_for_selector('.boardrow'); A.wait_for_timeout(300); A.screenshot(path=O+'/acct-board.png'); ok('records',"12 points" in A.inner_text('.boardrow') and 'Ana' in A.inner_text('.boardrow'),A.inner_text('.lookbody'))
    B.evaluate("setAt='account';options()"); B.wait_for_function("$('acout')"); B.click('#acout'); B.click('#acout'); B.wait_for_function("ACCT.me===null"); ok('signed out, the progress stays here',B.evaluate("P.xp")==4000 and not B.evaluate("save.acct"))
    A.evaluate("lookShut(); setAt='account';options()"); A.click('#acdel'); A.click('#acdel'); A.wait_for_function("ACCT.me===null"); ok('deleted, the progress stays here',A.evaluate("P.xp")==4000)
    ok('no errors',not errs,errs[:3]); b.close()
finally: srv.kill(); shutil.rmtree(d)
print('FAIL' if bad else 'ok','accounts',bad,'wrong'); sys.exit(bad>0)
