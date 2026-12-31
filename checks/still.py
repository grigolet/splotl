"""still.py [890|1366] (one size only)
No picture of the menus may grow by itself. Every page of news (hero, weapon, cores, enhancement, mythic), and the pages after a run, is opened on a phone and watched: the size of each canvas must stay the same, and none is larger than the screen. PORT: running server."""
import os,sys
from playwright.sync_api import sync_playwright
bad=0
SIZES="[...document.querySelectorAll('canvas')].filter(c=>c.clientWidth).map(c=>[c.className+'<'+c.parentElement.className,c.width,c.height,c.clientWidth,c.clientHeight])"
with sync_playwright() as p:
    b=p.chromium.launch()
    for W,H,D in [s for s in ((890,406,2.6),(1366,768,1)) if len(sys.argv)<2 or sys.argv[1]==str(s[0])]:
        g=b.new_context(viewport={'width':W,'height':H},has_touch=D>1,is_mobile=D>1,device_scale_factor=D).new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e))); g.goto('http://127.0.0.1:%s/'%os.environ.get('PORT','8931')); g.wait_for_function('ART.ready')
        g.evaluate("enterRealm('plan'); P.step=OPENING.length; P.heroes=[...CREW]; P.guns=WEAPONS.map(w=>w.id); P.xp=9e4")
        def watch(name,js):
            global bad; g.evaluate(js); g.wait_for_timeout(450); z=g.evaluate(SIZES); cap=max(W,H)*D*1.35
            for again in range(4): # a busy computer may still be adding pictures: a picture that really grows fails every time
                a=z; g.wait_for_timeout(450); z=g.evaluate(SIZES); wrong=[q for q,r in zip(a,z) if q[:3]!=r[:3] and q[1:3]!=[300,150] or r[1]>cap or r[2]>cap] or ([] if len(a)==len(z) else ['count'])
                if not wrong: break
            if wrong: bad+=1; print('FAIL',W,name,wrong[:3])
        for k,v in g.evaluate("RANKS.map(r=>[r[1],r[2]??null])"): watch(f'news {k} {v}',f"opened_({{open:[[0,{k!r},{'undefined' if v is None else repr(v)}]]}},()=>0)")
        for name,js in {'harbour':'goHome()','shop':"shopPage('gun')",'cores':"shopPage('core')",'outfits':"shopPage('skin')",'way':'wayPage()','armoury':"collectionPage('armory')",'enemies':"collectionPage('foes')",'expedition':'expeditionPage(0)','challenge':'challengePage()','practice':'practicePage()'}.items(): watch(name,js)
        for r in g.evaluate("ROOMLIST.map(q=>q.id)"): watch('room '+r,f"storyPage('room:{r}')")
        for t in ('hero','tal','gun','core','attr'): watch('hero page '+t,f"save.view='rhea'; save.tab='{t}'; hero()")
        if E: bad+=1; print('FAIL errors',E[:3])
    b.close()
print('ok   no picture grows' if not bad else f'{bad} wrong'); sys.exit(bad>0)
