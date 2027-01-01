"""The first time in the harbour, and the move to the new address. PORT: running server. Pictures go to $1. $2: tour or move, without it both.
The tour starts once by itself, shows every place with its sign inside the free part of the screen, can be skipped and started again; nothing new is announced during the opening; progress travels in the link from an old address."""
import os,sys
from playwright.sync_api import sync_playwright as P
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'; PART=sys.argv[2] if len(sys.argv)>2 else ''; PORT=os.environ.get('PORT','8931'); bad=0
def ok(n,v,x=''):
    global bad; print('ok  ' if v else 'FAIL',n,x,flush=True); bad+=not v
INSIDE="""()=>{ const e=document.querySelector('.spot.lit .plate'),b=document.querySelector('.tourbox').getBoundingClientRect(); if(!e)return true; const r=e.getBoundingClientRect(); return r.left>=-2&&r.right<=innerWidth+2&&r.top>=-2&&r.bottom<=innerHeight+2&&(r.bottom<=b.top+26||r.top>=b.bottom-6); }"""
with P() as p:
    b=p.chromium.launch(args=['--host-resolver-rules=MAP *.trycloudflare.com 127.0.0.1, MAP afterburst.cloud 127.0.0.1']); errs=[]
    for w,h in((844,390),(667,375),(800,360),(1366,768)) if PART!='move' else():
        g=b.new_context(viewport={'width':w,'height':h},has_touch=w<1000,is_mobile=w<1000).new_page(); g.set_default_timeout(15000); g.on('pageerror',lambda e:errs.append(str(e))); g.goto(f'http://127.0.0.1:{PORT}/index.html'); g.wait_for_function('ART.ready')
        if w==844: ok('the opening announces no hero and no next thing',g.evaluate("()=>{ P.step=1; endPage({title:'1:00',top:'x',stars:[1,1,1],level:LEVELS.quay,change:menu,next:menu},earn(100,100)); const r=[!$('opengo'),!document.querySelector('#payrow .rankbar'),!document.querySelector('#payrow .newtitle'),P.heroes.length]; P.step=0; goHome(); return r; }")==[True,True,True,2])
        g.click('#skipall'); g.wait_for_selector('#tour'); g.wait_for_timeout(2700); n=g.evaluate('TOUR.length'); out=[]; cut=[]
        for i in range(n-1):
            g.click('#tournext'); g.wait_for_timeout(950)
            if not g.evaluate(INSIDE): out.append(g.evaluate('TOUR[tourAt].name'))
            if g.evaluate("document.querySelector('.tourmara').getBoundingClientRect().top<-1"): cut.append(g.evaluate('TOUR[tourAt].name'))
            if w==844 or i in(0,2): g.screenshot(path=f'{O}/tour-{w}-{i+1}.png')
        ok(f'{w}x{h}: every sign is seen beside the words',not out,out); ok('the head of the captain is never cut off',not cut,cut); ok('no text is cut',g.evaluate("(()=>{ const b=document.querySelector('.tourbox').getBoundingClientRect(); return b.top>=0&&b.bottom<=innerHeight+1; })()"))
        g.click('#tourstay'); ok('it ends in the harbour',not g.is_visible('#tour') and g.is_visible('#go-expedition') and g.evaluate('P.tour')==1); g.reload(); g.wait_for_function('ART.ready'); g.wait_for_timeout(400); ok('only once',not g.query_selector('#tour'))
        g.click('#newgame'); g.wait_for_timeout(300); ok('nor after Play',not g.query_selector('#tour')); g.click('#help-harbour'); g.click('#helptour'); g.wait_for_selector('#tour'); g.keyboard.press('Escape'); ok('again from the question mark, Escape ends it',not g.query_selector('#tour')); g.click('#go-shop'); ok('the harbour works after it',g.is_visible('#shop'))
    # the old address
    if PART!='tour':
        c=b.new_context(viewport={'width':844,'height':390}); g=c.new_page(); g.set_default_timeout(15000); g.on('pageerror',lambda e:errs.append(str(e))); old=f'http://old.trycloudflare.com:{PORT}/index.html'
        g.goto(old); g.wait_for_function('ART.ready'); g.evaluate("()=>{ P.tour=1; starter(); joinPlan('nyra'); P.xp=4321; P.coins=77; store(); goHome(); }"); g.wait_for_selector('#movenow'); g.screenshot(path=O+'/move.png'); s=g.evaluate('packSave()')
        n=c.new_page(); n.on('pageerror',lambda e:errs.append(str(e))); U=f'http://127.0.0.1:{PORT}/index.html'; n.goto(U+'#progress='+s); n.wait_for_timeout(1500); n.wait_for_function('ART.ready'); ok('a fresh game takes the progress',n.evaluate('[P.xp,P.coins,P.heroes.length,location.hash]')==[4321,77,4,''],n.evaluate('[P.xp,P.coins,P.heroes.length,location.hash]'))
        n.evaluate("()=>{ P.xp=5000; store(); }"); n.goto('about:blank'); n.goto(U+'#progress='+s); n.wait_for_function('ART.ready'); n.wait_for_selector('#keepold'); n.screenshot(path=O+'/arrive.png'); ok('otherwise the player is asked',n.evaluate('P.xp')==5000); n.click('#keepold'); n.wait_for_timeout(1500); n.wait_for_function('ART.ready'); ok('and gets what was chosen',n.evaluate('P.xp')==4321)
    ok('no errors',not errs,errs[:3]); b.close()
sys.exit(bad>0)
