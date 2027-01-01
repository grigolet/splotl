"""Threat: Expedition stages answer to the time left. PORT: running server. Pictures into the folder given"""
import os,sys
from playwright.sync_api import sync_playwright
out=sys.argv[1] if len(sys.argv)>1 else None; bad=0
def ok(n,v,w):
    global bad; bad+=v!=w; print('ok  ' if v==w else 'FAIL',n,v,'' if v==w else 'expected %s'%(w,),flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':740,'height':340},has_touch=True); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:200])); g.goto('http://127.0.0.1:%s/index.html'%os.environ.get('PORT','8931')); g.wait_for_function('ART.ready'); e=g.evaluate
    ok('one more enemy per level, 5 at once at most',e("""()=>CHAPTERS.flatMap((C,c)=>C.stages.map((q,i)=>LEVELS[chapterStage(c,i)])).filter(L=>!L.boss).every(L=>{ const n=l=>l.scenes.flatMap(s=>s.waves).flat().length,was=JSON.stringify(L.scenes); return[0,1,4,7,10].every(k=>{ const q=moreFoes(L,k); return n(q)===n(L)+k&&q.scenes.every(s=>s.waves.every(w=>w.length>0&&w.length<=5&&w.every(m=>BOSS[m[0]]&&(m[1]==='L'||m[1]==='R'||m[1]>0&&m[1]<1)))); })&&JSON.stringify(L.scenes)===was; })"""),True)
    ok('a boss gets health',e("Math.round(moreFoes(LEVELS.x110,10).hp/LEVELS.x110.hp*100)"),170)
    e("()=>{ P.guns.push('facet','reed'); P.tour=1;starter(); P.xp=900; P.chapter=1; armUp(); menu(); startExpedition(1,3); }"); ok('no choice before a chapter is finished',e('P.run.threat'),0)
    e("()=>{ P.run=null; P.done[1]={tries:2,cards:[],n:1}; expeditionPage(1); }"); e("()=>{ for(let i=0;i<3;i++)$('thrmore').click(); }"); g.wait_for_timeout(700); out and g.screenshot(path=f'{out}/threat-pick.png'); e("$('expgo').click();$('setgo').click()"); ok('chosen on the map',e('P.run.threat'),3)
    e("()=>{ P.run.i=4; P.run.cards=CARDS.slice(0,4).map(c=>c.id); offerNow(); expeditionPage(); }"); g.wait_for_timeout(900); shot=lambda n:out and g.screenshot(path=f'{out}/threat-{n}.png'); shot('map')
    e('playStage()'); g.wait_for_function("state==='play'"); ok('the fight has them',e("rushLeft()-CHAPTERS[1].stages[4].waves.flat().length"),3); ok('DEF',e("(()=>{ const e=enemy('skid'); return foeDef(e)-FOES.skid.def-CHAPTERS[1].stages[4].armour; })()"),45)
    coins=e('P.coins'); e("()=>{ g.t=28; g.stage.at=28; runDone(); }"); ok('a win leaves it alone',e('P.run.threat'),3); ok('20% more coins per level',e('P.coins')-coins,e('Math.round(PART[1]*1.6)')); g.wait_for_timeout(1200); shot('cards')
    e("()=>{ takeCard(P.run.offer[0]); playStage(); }"); g.wait_for_function("state==='play'"); e("()=>{ for(const m of g.team){ m.dead=true; m.hp=0; } g.over=1; runDone(); }"); ok('a loss too',e('P.run.threat'),3); g.wait_for_timeout(500); shot('lost');
    ok('other modes stay as they are',e("(()=>{ startChallenge(CHALLENGES[0],{}); return g.stage.L===LEVELS[CHALLENGES[0].scenes[0]]; })()"),True)
    ok('page errors',E,[]); b.close()
sys.exit(bool(bad))
