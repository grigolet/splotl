# the workshop (lab.html): same numbers as the game, edits, versions, played fights, phone width.  lab.py <out>
import sys,os
from playwright.sync_api import sync_playwright as P
O=sys.argv[1]; U='http://127.0.0.1:%s/'%os.environ.get('PORT','8931'); errs=[]
def ok(n,v,good=lambda v:bool(v)): print('ok  ' if good(v) else 'FAIL',n,v)
with P() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':1440,'height':900}); g.set_default_timeout(20000); g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:300])); g.on('console',lambda m:errs.append(m.text[:300]) if m.type=='error' else 0); g.goto(U+'lab.html'); g.wait_for_selector('.total b')
    dps=lambda:int(g.inner_text('.total b').replace(',','')); n0=dps(); ok('an estimate',n0)
    F='[id="f-WEAPONS.day.dmg"]'; g.click('[id="i-WEAPONS:day"]'); was=float(g.input_value(F)); g.fill(F,str(was*1.2)); g.press(F,'Tab'); ok('more damage per shot, more damage',dps(),lambda v:v>n0*1.05); ok('the text follows',g.inner_text('.texts')[:60],lambda v:str(round(was*1.2)) in v)
    g.click('#undo'); ok('undo',dps(),lambda v:v==n0); g.click('[id="f-WEAPONS.day.dmg-p"]'); g.evaluate("window.prompt=()=>null"); g.fill('#find','sunstroke'); ok('search',g.locator('#list button').all_inner_texts(),lambda v:'Rhea' in v and len(v)<5); g.fill('#find','')
    bad=[]
    for i in g.locator('#list button').evaluate_all('L=>L.map(q=>q.id)'):
        g.click(f'[id="{i}"]')
        if any(w in g.inner_text('#item') for w in('NaN','undefined','Infinity')): bad.append(i)
        g.screenshot(path=O+'/lab.png') if i=='i-all:effects' else 0
    ok('every page without holes',bad,lambda v:not v)
    # every formula: the estimate of the game now against the game itself
    ok('same hit as in the game',g.evaluate("""async()=>{ const G=makeBox(await loadBox()), T=[['rhea','day'],['oren','facet'],['tali','reed']].map(([id,gun])=>({id,gun,tune:G.EVEN})), q=G.probe({team:T,a:0,core:'close',def:300,far:1,low:0,spot:'normal',marks:{wound:0,haunt:0,crystal:0},fx:[],extra:{}}), s=G.statSheet('rhea','day',G.EVEN,300,1); return [q.one.F.long>1,Math.abs(q.shot.plain/s.plain-1)<.35]; }"""),lambda v:all(v))
    g.click('#play'); g.wait_for_function("()=>{const q=document.querySelector('#fight p');return q&&!/Playing/.test(q.textContent)}",timeout=60000); ok('played fights',g.inner_text('#fight p')); 
    g=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True).new_page(); g.on('pageerror',lambda e:errs.append(str(e))); g.goto(U+'lab.html'); g.wait_for_selector('#item h2'); g.screenshot(path=O+'/lab_p1.png')
    for t in('list','est','item'): g.click(f'#tabs [data-t={t}]'); g.wait_for_timeout(100); ok('phone, no sideways scroll: '+t,g.evaluate("document.querySelector('main').scrollWidth-innerWidth"),lambda v:v<=0); g.screenshot(path=O+f'/lab_{t}.png')
    g.click('#tabs [data-t=list]'); g.click('[id="i-WEAPONS:world"]'); g.wait_for_timeout(100); g.screenshot(path=O+'/lab_p2.png'); print('ERR',errs); b.close()
