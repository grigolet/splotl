"""Changing the team in the middle of a chapter, retrying a lost stage and going back to any stage. PORT: running server"""
import os,sys
from playwright.sync_api import sync_playwright
bad=0
def ok(n,v,w):
    global bad; bad+=v!=w; print('ok  ' if v==w else 'FAIL',n,v,'' if v==w else 'expected %s'%(w,),flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':740,'height':340},has_touch=True); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:200])); g.goto('http://127.0.0.1:%s/index.html'%os.environ.get('PORT','8931')); g.wait_for_function('ART.ready')
    g.evaluate("()=>{ P.guns.push('facet','reed'); P.tour=1;starter(); P.xp=2900; joinPlan('ilvara'); P.chapter=1; armUp(); menu(); startExpedition(1); P.run.i=8; P.run.cards=CARDS.slice(0,8).map(c=>c.id); offerNow(); cardPage(); }"); g.wait_for_timeout(400)
    E_=g.evaluate; fight="g.team.map(m=>m.id+':'+(m.w.key||m.w.id)).join()"
    g.click('#cardteam'); g.click('#tslot-1'); g.click('#tpart-hero'); g.click('#thero-ilvara'); g.click('#tpart-gun'); g.click('#tgun-facet'); g.click('#editdone'); g.wait_for_timeout(400)
    ok('back at the cards',E_("!$('cards').hidden"),True); g.click('.offer .card'); g.wait_for_function("state==='play'&&g.run==='exp'")
    ok('the new hero fights, with the weapon chosen',E_(fight),'rhea:day,ilvara:facet,tali:reed'); ok('stage',E_('g.stage.L.number'),9)
    lose="()=>{ for(const m of g.team){ m.dead=true; m.hp=0; m.fell=1; } g.over=1; runDone(); }"
    E_(lose); ok('the button names the lost stage',g.inner_text('#again').strip(),'Retry stage 9'); g.click('#again'); g.wait_for_function("state==='play'"); ok('retry: same stage',E_('[g.stage.L.number,P.run.cards.length].join()'),'9,9')
    E_(lose); g.click('#change'); g.wait_for_timeout(500); ok('the map too',g.inner_text('#expgo').strip(),'Retry stage 9'); ok('nothing leads back by itself',E_("!!$('expback')"),False)
    g.click('#teamstrip'); g.click('#tslot-0'); g.click('#tpart-hero'); g.click('#thero-oren'); g.click('#editdone'); g.wait_for_timeout(500); g.click('#expgo'); g.wait_for_function("state==='play'"); ok('changed on the map, changed in the fight',E_('[g.team.map(m=>m.id).join(),g.stage.L.number].join()'),'oren,ilvara,tali,9')
    E_(lose); g.click('#change'); g.wait_for_timeout(500); g.click('#node-4'); g.wait_for_timeout(300); g.click('#expback'); ok('it asks first',g.inner_text('#expback').strip(),'Lose 5 cards?'); g.click('#expback'); g.wait_for_timeout(400)
    ok('back at stage 5 with 4 cards',E_('[P.run.i+1,P.run.cards.length].join()'),'5,4'); g.click('.offer .card'); g.wait_for_function("state==='play'"); ok('and it is played',E_('g.stage.L.number'),5)
    ok('page errors',E,[]); b.close()
sys.exit(bool(bad))
