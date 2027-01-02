# The start behind its cover, the sections of the settings, and the keys a player has chosen.  settings.py
import os
from playwright.sync_api import sync_playwright as P
U='http://127.0.0.1:%s/'%os.environ.get('PORT','8931'); errs=[]
def ok(n,v): print('ok  ' if v else 'FAIL',n,'' if v else repr(v))
with P() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':1366,'height':768}); g.set_default_timeout(15000); g.on('pageerror',lambda e:errs.append(str(e))); J=g.evaluate
    # what can be seen before the end of loading: only the cover. And when it goes, the page below it is complete
    g.add_init_script("""window.SEEN=[]; window.BAR=[]; const iv=setInterval(()=>{ if(typeof LOAD==='undefined'||!document.body)return; if(!LOAD.on){ clearInterval(iv); const t=document.getElementById('title'); window.AT={shown:!t.hidden,font:document.fonts.check('20px "Jersey 25"'),logo:t.querySelector('img').naturalWidth>0,icons:[...t.querySelectorAll('canvas.px')].every(c=>c.width>1&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v)),art:ART.ready}; return; } const e=document.elementFromPoint(innerWidth/2,20); SEEN.push(!!(e&&e.closest('#load'))); const r=document.querySelector('#loadbar'); if(r)BAR.push(+r.getAttribute('aria-valuenow')); },8)""")
    g.goto(U); g.wait_for_function('!LOAD.on&&window.AT'); s=J('SEEN'); ok('only the cover while loading (%d looks)'%len(s),len(s)>5 and all(s)); r=J('BAR'); ok('the bar only grows and ends full',r==sorted(r) and r[-1]==100 and len(set(r))>5); at=J('AT'); ok('then everything at once %s'%at,all(at.values()))
    g.wait_for_function("!document.getElementById('load')"); ok('every script counted',J('LOAD.n===LOAD.all'))
    q=b.new_page(); q.route('**/anime-rhea.webp',lambda r:r.abort()); q.goto(U); q.wait_for_selector('#loadsay button'); ok('a missing picture is told, with a button',q.evaluate('LOAD.on')); q.unroute('**/anime-rhea.webp'); q.click('#loadsay button'); q.wait_for_function('typeof LOAD!=="undefined"&&!LOAD.on'); ok('and the button helps',True); q.close()
    # the sections
    J("()=>{ starter(); P.tour=1; goHome(); options(); }"); L=J("[...document.querySelectorAll('.setnav button')].map(b=>b.id)"); ok('sections %d'%len(L),len(L)>=7)
    for i in L: g.click('#'+i); ok(i,J("i=>$(i).getAttribute('aria-pressed')==='true'&&document.activeElement.id===i&&$('opts').lastElementChild.textContent.length>5",i))
    # keys
    g.click('#set-keyboard'); g.click('#key-skill-0'); g.keyboard.press('j'); ok('J is the skill, and no longer fires',J("actOf('KeyJ')==='skill'&&!keysOf('fire').length"))
    g.click('#key-ult-0'); g.keyboard.press('F5'); ok('a key of the browser is refused',J("keysOf('ult')[0]==='KeyQ'&&!!$('keywait')")); g.keyboard.press('Escape'); ok('Escape changes nothing',J("keysOf('ult')[0]==='KeyQ'&&!$('keywait')&&!$('options').hidden"))
    g.click('#key-ult-0'); g.keyboard.press('k'); g.click('#key-jump-1'); g.mouse.click(700,740,button='right'); g.click('#key-pal-1'); g.click('#keydrop'); ok('right click jumps, one key removed',J("keysOf('jump').join()==='KeyW,Mouse2,ArrowUp'&&keysOf('pal').join()==='KeyR'"))
    g.reload(); g.wait_for_function('!LOAD.on'); ok('kept',J("keysOf('skill')[0]==='KeyJ'"))
    J("()=>{ save.boss='dummy'; practiceGo(0); }"); g.wait_for_function('g.ready<=0'); g.keyboard.press('e'); ok('E does nothing now',J('input.buddy!==true&&!(me().cd>0)')); g.keyboard.press('j'); g.wait_for_function('me().cd>0'); ok('J uses the skill',True)
    J('()=>{ me().en=ENERGY; }'); g.keyboard.press('k'); g.wait_for_function('g.ults>0'); ok('K is the ultimate',True); g.wait_for_timeout(1500)
    g.mouse.move(800,300); g.mouse.down(); g.mouse.down(button='right'); ok('both buttons of the mouse together',J("mouse.down&&keyOn('jump')")); g.mouse.up(button='right'); ok('each for itself',J("mouse.down&&!keyOn('jump')")); g.mouse.up(); ok('no more fire',J('!mouse.down'))
    g.keyboard.down('d'); ok('D runs',J("keyOn('right')")); g.keyboard.up('d'); ok('signs show the keys',J("keyTag('skill')+keyTag('ult')")=='JK')
    g.keyboard.press('Escape'); g.click('#p-keys'); ok('one list only',J("document.querySelectorAll('#keysbox').length===1")); g.click('#keysreset'); g.click('#keysreset'); ok('standard keys again',J('!save.keys')); g.keyboard.press('Escape'); ok('Escape closes the sheet, not the pause',J("!$('closer')&&state==='pause'")); g.click('#resume'); ok('goes on',J("state==='play'"))
    c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True).new_page(); c.goto(U); c.wait_for_function('!LOAD.on'); c.evaluate("()=>{ starter(); P.tour=1; goHome(); options(); }"); ok('a phone has no Keyboard section',c.evaluate("!$('set-keyboard')&&!!$('set-controls')"))
    print('ERR',errs) if errs else print('ok   no errors'); b.close()
