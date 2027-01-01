"""Team, partner, weapons and cores stay through a chapter, a pistol may give way to a weapon; new cards, giving back the last card; retrying a lost stage and going back to any stage. PORT: running server"""
import os,sys
from playwright.sync_api import sync_playwright
bad=0
def ok(n,v,w):
    global bad; bad+=v!=w; print('ok  ' if v==w else 'FAIL',n,v,'' if v==w else 'expected %s'%(w,),flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':740,'height':340},has_touch=True); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:200])); g.goto('http://127.0.0.1:%s/index.html'%os.environ.get('PORT','8931')); g.wait_for_function('ART.ready')
    g.evaluate("()=>{ P.guns.push('facet','reed'); P.tour=1;starter(); P.xp=2900; joinPlan('ilvara'); P.chapter=1; armUp(); menu(); save.team=['rhea','ilvara','tali']; armUp(); startExpedition(1); save.team=['oren','rhea','tali']; armUp(); P.run.i=8; P.run.cards=CARDS.slice(0,8).map(c=>c.id); offerNow(); cardPage(); }"); g.wait_for_timeout(400)
    E_=g.evaluate; fight="g.team.map(m=>m.id+':'+(m.w.key||m.w.id)).join()"
    g.click('#cardteam'); ok('no heroes to choose from',E_("!!$('tpart-hero')"),False); g.click("#tslot-1"); g.click('#tpart-gun'); g.click('#tgun-facet'); ok('a weapon once chosen stays',E_("!!$('tgun-reed')||!!$('tgun-pistol')"),False); g.click('#editdone'); g.wait_for_timeout(400)
    ok('back at the cards',E_("!$('cards').hidden"),True); g.click('.offer .card'); g.wait_for_function("state==='play'&&g.run==='exp'")
    ok('the team of the start fights, with the weapon chosen',E_(fight),'rhea:day,ilvara:facet,tali:reed'); ok('stage',E_('g.stage.L.number'),9)
    lose="()=>{ for(const m of g.team){ m.dead=true; m.hp=0; m.fell=1; } g.over=1; runDone(); }"
    E_(lose); ok('the button names the lost stage',g.inner_text('#again').strip(),'Retry stage 9'); g.click('#again'); g.wait_for_function("state==='play'"); ok('retry: same stage',E_('[g.stage.L.number,P.run.cards.length].join()'),'9,9')
    E_(lose); g.click('#change'); g.wait_for_timeout(500); ok('the map too',g.inner_text('#expgo').strip(),'Retry stage 9'); ok('nothing leads back by itself',E_("!!$('expback')"),False)
    g.click('#teamstrip'); g.click('#tslot-0'); g.click('#tpart-gun'); ok('no other weapon on the map',E_("!!$('tgun-pistol')"),False); g.click('#editdone'); g.wait_for_timeout(500); E_("save.guns.rhea='ember'"); g.click('#expgo'); g.wait_for_function("state==='play'"); ok('the weapons of the start fight',E_('[g.team.map(m=>m.id+(m.w.key||m.w.id)).join(),g.stage.L.number].join()'),'rheaday,ilvarafacet,talireed,9')
    E_(lose); g.wait_for_timeout(300); last=E_('P.run.cards.at(-1)'); n=E_('P.run.draws'); g.click('#swaplast'); g.wait_for_timeout(400); ok('the last card goes back for a new offer',E_('[P.run.cards.length,P.run.offer.length,P.run.draws].join()'),f'8,3,{n-1}'); ok('it is not offered again',E_('k=>P.run.offer.includes(k)',last),False)
    was=E_('P.run.offer.join()'); g.click('#redraw'); g.wait_for_timeout(300); ok('new cards',E_('w=>P.run.offer.some(k=>w.split(",").includes(k))',was),False); ok('one draw less',E_('P.run.draws'),n-2); E_('P.run.draws=0; cardPage()'); g.wait_for_timeout(200); ok('none left',E_("!$('redraw')||$('redraw').disabled"),True); g.click('.offer .card'); g.wait_for_function("state==='play'")
    E_(lose); g.click('#change'); g.wait_for_timeout(500); g.click('#node-4'); g.wait_for_timeout(300); g.click('#expback'); ok('it asks first',g.inner_text('#expback').strip(),'Lose 5 cards?'); g.click('#expback'); g.wait_for_timeout(400)
    ok('back at stage 5 with 4 cards',E_('[P.run.i+1,P.run.cards.length].join()'),'5,4'); g.click('.offer .card'); g.wait_for_function("state==='play'"); ok('and it is played',E_('g.stage.L.number'),5)
    E_("()=>{ P.run.i=7; P.run.cards=CARDS.slice(0,8).map(c=>c.id); P.run.offer=null; P.run.draws=0; P.run.decks=2; P.xp=90000; earn(0,1); playStage(1); }"); g.wait_for_function("state==='play'"); pal=E_('P.run.pal'); E_(lose); g.wait_for_timeout(200); g.click('#newdeck'); ok('a new deck asks first',E_('P.run.cards.length'),8); g.click('#newdeck'); g.wait_for_timeout(300)
    ok('all cards back, redraws full, stage and partner stay',E_('[P.run.i,P.run.cards.length,P.run.draws,P.run.decks,P.run.pal].join()'),f'7,0,5,1,{pal}'); four=0
    for i in range(8):
        four+=E_('P.run.offer.length')==4; ok(f'card {i+1} of 8',E_("$('cards').textContent.includes('Card %d of 8')"%(i+1)),True); g.click('.offer .card'); g.wait_for_function("n=>state==='play'||P.run.offer&&P.run.cards.length===n&&document.querySelectorAll('.offer:not(.taken)').length||$('famnews')",arg=i+1)
        for _ in range(4):
            if E_("!!$('famnews')"): g.click('#famnews'); g.wait_for_timeout(150)
        if i<7: g.wait_for_function("document.querySelectorAll('.offer:not(.taken) .card').length>2")
    g.wait_for_function("state==='play'"); ok('then the same stage',E_('[g.stage.L.number,P.run.cards.length,!!P.run.redeal].join()'),'8,8,false'); ok('4 cards after the hard stages before it',four,E_('CHAPTERS[1].stages.slice(0,7).filter(q=>q.hard).length')); E_("P.run.decks=0"); E_(lose); ok('not more than the given number',E_("!!$('newdeck')"),False)
    E_('goHome();expeditionPage()'); g.click('#palstrip'); ok('the partner cannot change',E_("[!!$('setgo'),document.querySelectorAll('.paltile').length].join()"),'false,0'); g.click('.sheet:not([hidden]) #backbtn'); g.click('#expstop'); ok('reset asks first',E_('!!P.run'),True); g.click('#expstop'); ok('reset gives the chapter up',E_('P.run'),None); g.click('#expgo'); g.click('#pal-odile'); g.click('#setgo'); ok('a new team and partner',E_('[P.run.team.join(),P.run.pal,P.run.cards.length].join()'),'oren,rhea,tali,odile,0')
    ok('an old run without a team keeps the present one',E_("()=>{ delete P.run.team; return runTeam().join(); }"),'oren,rhea,tali')
    ok('page errors',E,[]); b.close()
sys.exit(bool(bad))
