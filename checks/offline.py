# Playing without internet: stores the game, stops the server, starts the page again and plays. Then a newer version arrives by itself.
import os,sys,subprocess,time,shutil,tempfile,urllib.request
from playwright.sync_api import sync_playwright as P
here=os.path.dirname(os.path.abspath(__file__)); top=os.path.dirname(here); PORT=os.environ.get('OFFPORT','8947'); T=tempfile.mkdtemp(); R=T+'/prototype'; shutil.copytree(top+'/prototype',R)
def serve():
    s=subprocess.Popen(['node',top+'/server/server.js'],env={**os.environ,'PORT':PORT,'ROOT':R,'OOPS':T+'/oops.log'},stdout=subprocess.DEVNULL)
    for _ in range(50):
        try: urllib.request.urlopen(f'http://127.0.0.1:{PORT}/health'); return s
        except Exception: time.sleep(.1)
bad=[]; ok=lambda c,w:print(('ok ' if c else 'FAIL ')+w) or (c or bad.append(w))
U=f'http://127.0.0.1:{PORT}/'
s=serve()
try:
  with P() as p:
    b=p.chromium.launch_persistent_context(T+'/me',viewport={'width':844,'height':390},has_touch=True); g=b.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)))
    g.goto(U); g.wait_for_function('ART.ready',timeout=30000); g.evaluate('save.name="Test"; P.tour=1;starter(); store(); options()'); g.wait_for_selector('#offget'); time.sleep(.6); print('  ',g.inner_text('#offline').replace('\n',' | ')); g.click('#offget'); g.wait_for_function('OFF.on',timeout=60000); print('  ',g.inner_text('#offline').replace('\n',' | ')); ok(not g.evaluate('OFF.bad'),'the game is stored')
    s.kill(); s.wait(); b.set_offline(True); t=time.time(); g.close(); g=b.new_page(); g.on('pageerror',lambda e:errs.append(str(e))); miss=[]; g.on('response',lambda r:miss.append(r.url) if r.status>=400 else None); g.on('requestfailed',lambda r:miss.append(r.url))
    g.goto(U); g.wait_for_function('ART.ready',timeout=30000); ok(time.time()-t<12,'starts without a server in %.1f s'%(time.time()-t)); ok(g.evaluate('save.name')=='Test','progress is still there'); ok(g.evaluate("document.fonts.check('20px \"Jersey 25\"')"),'letters')
    t=time.time()
    while time.time()-t<15 and not g.evaluate("!!$('reel')&&$('reel').currentTime>.5"): time.sleep(.4)
    ok(g.evaluate("!!$('reel')&&$('reel').currentTime>.5&&$('reel').videoWidth>0"),'the film of the first page plays without internet')
    g.evaluate('initAudio()'); t=time.time()
    try: g.wait_for_function('!!AU.buf.fx&&!!AU.buf.voice',timeout=20000); ok(True,'sounds after %.1f s'%(time.time()-t))
    except Exception: ok(False,'sounds %s'%g.evaluate('JSON.stringify([!!ac,AU.ready,Object.keys(AU.buf),!!AU.ix])'))
    g.evaluate("save.view='rhea';hero()"); time.sleep(3); ok(g.evaluate("[...document.querySelectorAll('video.showfilm')].every(v=>v.readyState>=2||v.networkState===3)"),'demo films'); print('   films',g.evaluate("[...document.querySelectorAll('video.showfilm')].map(v=>[v.readyState,v.currentSrc])"))
    g.evaluate("goHome();expeditionPage()"); time.sleep(.5); g.evaluate("duelPage(true)"); ok('No internet' in g.inner_text('#duel'),'Versus says that there is no internet')
    g.evaluate("basesBot()"); t=time.time()
    while time.time()-t<25 and not g.evaluate("!!match&&g.t>.5"): time.sleep(.5)
    print('  ',g.evaluate("[state,!!match,g.t,match&&match.t]")); ok(g.evaluate("!!match&&g.t>.5"),'a fight against bots runs'); g.evaluate('leaveMatch();goHome()')
    miss=[m for m in miss if not m.endswith('/files.json') and '/oops' not in m and '/title/' not in m]; ok(not miss,'nothing is missing %s'%miss[:5])
    b.set_offline(False); open(R+'/titles.js','a').write('\nconst NEWER=1;\n'); s=serve(); g.close(); g=b.new_page(); g.goto(U); g.wait_for_function('ART.ready',timeout=30000); ok(g.evaluate('typeof NEWER')=='number','with a connection the newest version runs'); v=g.evaluate('OFF.ver'); g.wait_for_function('OFF.ver!==%r'%v,timeout=40000); ok(True,'the stored copy renews itself')
    s.kill(); s.wait(); b.set_offline(True); g.close(); g=b.new_page(); g.goto(U); g.wait_for_function('ART.ready',timeout=30000); ok(g.evaluate('typeof NEWER')=='number','and the newer copy runs without internet'); ok(not errs,'no errors %s'%errs[:3]); b.close()
finally: s.kill(); shutil.rmtree(T,ignore_errors=True)
sys.exit(1 if bad else 0)
