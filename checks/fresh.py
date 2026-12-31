# A game that stays open loads the newest version by itself when it is looked at again, but never in the middle of a fight
import os,subprocess,time,shutil,tempfile,urllib.request
from playwright.sync_api import sync_playwright as P
top=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); PORT=os.environ.get('OFFPORT','8948'); T=tempfile.mkdtemp(); R=T+'/prototype'; shutil.copytree(top+'/prototype',R); bad=0
def ok(w,c):
    global bad; bad+=not c; print('ok  ' if c else 'FAIL',w)
s=subprocess.Popen(['node',top+'/server/server.js'],env={**os.environ,'PORT':PORT,'ROOT':R,'OOPS':T+'/oops.log'},stdout=subprocess.DEVNULL); time.sleep(1.2)
LOOK="()=>{ FRESH.at=0; document.dispatchEvent(new Event('visibilitychange')); }"
try:
  with P() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':844,'height':390}); E=[]; g.on('pageerror',lambda e:E.append(str(e))); g.goto(f'http://127.0.0.1:{PORT}/'); g.wait_for_function('ART.ready'); g.evaluate("P.tour=1;starter();goHome();store()"); g.wait_for_function('FRESH.ran'); ok('the version is known',len(g.evaluate('FRESH.ran'))==12)
    g.evaluate("window.mark=1"); g.evaluate(LOOK); g.wait_for_timeout(3500); ok('nothing new, nothing happens',g.evaluate("window.mark===1"))
    open(R+'/titles.js','a').write('\nconst NEWER=1;\n'); time.sleep(5.2)   # the server looks at its files every 5 s
    g.evaluate("startExpedition(0);P.run.offer=null;playStage()"); g.evaluate(LOOK); g.wait_for_timeout(4000); ok('not in the middle of a fight',g.evaluate("window.mark===1&&FRESH.old"))
    with g.expect_navigation(timeout=9000): g.evaluate("()=>{ goHome(); }")
    g.wait_for_function('ART.ready'); ok('in the harbour the newest one starts',g.evaluate("typeof NEWER")=='number' and g.evaluate("P.step>=OPENING.length")); g.evaluate("window.mark=2"); g.wait_for_timeout(6500); ok('only once',g.evaluate("window.mark===2")); ok('no errors '+str(E[:2]),not E); b.close()
finally: s.kill(); shutil.rmtree(T,ignore_errors=True)
raise SystemExit(bad>0)
