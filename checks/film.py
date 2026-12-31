# The sound of the film on the first page: silent at the start, the button turns it on and off, the choice is kept, the menu music waits for the harbour.
import os,re; from playwright.sync_api import sync_playwright as P
U=f"http://127.0.0.1:{os.environ.get('PORT','8931')}/index.html"; bad=[]; here=os.path.dirname(os.path.abspath(__file__)); PLAN=re.search(r'PLAN="""(.*?)"""',open(here+'/ways.py').read(),re.S).group(1)
ok=lambda n,c,x='':print('ok  ' if c else 'BAD ',n,x) or (c or bad.append(n))
with P() as p:
    b=p.chromium.launch(); g=b.new_context(viewport={'width':844,'height':390}).new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e))); loud='reelLoud()'; until=lambda js,t=15000:g.wait_for_function(js,timeout=t)
    def tryit(n,js):
        try: until(js); ok(n,1)
        except Exception: ok(n,0,g.evaluate("(()=>{const v=$('reel');return JSON.stringify([v&&v.muted,v&&v.paused,v&&v.currentTime,AU.track&&AU.track.k,AU.want,ac&&ac.state,state])})()"))
    g.goto(U); until('ART.ready'); g.evaluate(PLAN+";P.tour=1;P.step=99;store()"); g.reload(); until('ART.ready')
    tryit('the film starts by itself',"$('reel').currentTime>.3"); ok('and is silent',not g.evaluate(loud))
    g.click('#reelsound'); tryit('the button gives it sound',loud); tryit('there is sound in the film',"$('reel').webkitAudioDecodedByteCount>9000"); tryit('the game sounds are loaded','AU.ready'); g.wait_for_timeout(600); ok('no menu music at the same time',g.evaluate('!AU.track'))
    g.click('#reelsound'); ok('off again',not g.evaluate(loud)); g.click('#reelsound'); tryit('on again',loud)
    g.reload(); until('ART.ready'); tryit('plays after a new start',"$('reel').currentTime>.3"); g.mouse.click(760,300); tryit('the first tap brings the sound back',loud)
    g.click('#newgame'); tryit('the film is gone in the harbour',"!$('reel')&&!document.querySelector('#title video')"); tryit('and the menu music plays',"AU.track&&AU.track.k==='menu'")
    ok('no errors',not E,E); b.close()
raise SystemExit(len(bad))
