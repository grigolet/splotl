"""The borrowed computer: page, keys, a round of fights through a real browser, the same numbers as on this machine. Starts its own server."""
import os,subprocess,tempfile,time,json,socket,sys,urllib.request
from playwright.sync_api import sync_playwright
K,A='h'*32,'a'*32; D=tempfile.mkdtemp(); q=socket.socket(); q.bind(('127.0.0.1',0)); P=q.getsockname()[1]; q.close(); E={**os.environ,'PORT':str(P),'FARM_KEY':K,'FARM_ADMIN':A,'DB':D+'/t.db'}; s=subprocess.Popen(['node','server/server.js'],env=E,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); U=f'http://127.0.0.1:{P}'; bad=0
def ok(n,v):
    global bad; bad+=not v; print('ok  ' if v else 'FAIL',n,flush=True)
def code(at,key,data=None,extra={}):
    try: return urllib.request.urlopen(urllib.request.Request(U+at,data=data,headers={'X-Key':key,**extra}),timeout=5).status
    except urllib.error.HTTPError as e: return e.code
J="""const{run}=require('./checks/simrun.js');(async()=>{ const r=await run(Array.from({length:10},(_,s)=>({k:'stage',c:3,i:6,s,j:1,squad:['rhea oren tali','powder','swap'],gear:0,brain:[.95,1,1]}))); console.log(JSON.stringify(r)); process.exit(); })()"""
time.sleep(1.2)
try:
    ok('wrong key',code('/work/take','x')==403); ok('a helper cannot put in work',code('/work/put',K,b'{"jobs":[]}')==403); ok('the admin key does not work from outside',code('/work/put',A,b'{"jobs":[]}',{'CF-Connecting-IP':'1.2.3.4'})==403)
    with sync_playwright() as p:
        b=p.chromium.launch(); g=b.new_page(); err=[]; g.on('pageerror',lambda e:err.append(str(e)[:300])); g.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' else None); g.goto(U+'/work#'+K); g.evaluate("$('n').value=1"); g.click('#go'); time.sleep(2)
        r=subprocess.run(['node','-e',J],env={**E,'FARM':U,'FARM_ADMIN':A},capture_output=True,text=True,timeout=100); ok('a borrowed computer did it: '+r.stderr.strip()[:200],r.stderr.strip()=='on a borrowed computer'); far=json.loads(r.stdout or '0'); time.sleep(1.3); ok('the page counts: '+g.inner_text('#count'),g.inner_text('#count')=='10 fights'); ok('no errors '+str(err),not err); b.close()
    near=json.loads(subprocess.run(['node','-e',J],env={**E,'LOCAL':'1'},capture_output=True,text=True,timeout=100).stdout); ok('the same numbers here and there',near==far)
finally: s.kill()
sys.exit(bool(bad))
