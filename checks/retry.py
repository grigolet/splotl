"""Round 44: Retry in the pause starts the same stage again in every mode, the chest opens and can be skipped, the Challenge page does not fade at a press. retry.py [folder for pictures]"""
import re,os,sys
from playwright.sync_api import sync_playwright as P
PLAN=re.search(r'PLAN="""(.*?)"""',open(os.path.join(os.path.dirname(__file__),'ways.py')).read(),re.S).group(1); O=sys.argv[1] if len(sys.argv)>1 else None; bad=0
def ok(n,v,x=''):
    global bad; bad+=not v; print('ok ' if v else 'FAILED',n,x if not v else '')
with P() as p:
    b=p.chromium.launch(); g=b.new_context(viewport={'width':890,'height':406},has_touch=True,device_scale_factor=2).new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)+(e.stack or '')[:300])); J=g.evaluate
    g.goto(f"http://127.0.0.1:{os.environ.get('PORT','8955')}/"); g.wait_for_function('ART.ready'); J(PLAN); J("P.tour=1;P.step=99;store()"); g.reload(); g.wait_for_function('ART.ready')
    MODES={'Expedition':"P.run=null;startExpedition(0);takeCard(P.run.offer[0]);playStage(1)",'Challenge':"startChallenge(CHALLENGES[0],{})",'Academy':"playRoom(ROOM0)",'Story':"playStory(Object.keys(LEVELS).find(k=>LEVELS[k].story||k==='quay'))",'Introduction':"startSchool({school:STEPOF('oren')})",'Practice stage':"save.mode='stage';startStage()",'Practice boss':"start()"}
    J("window.ROOM0=roomOf(Object.values(LEVELS).find(L=>L.room).room)")
    for n,js in MODES.items():
        J(js); g.wait_for_timeout(250); J("g.t=7;g.me_=1;window.G0=g;window.R0=P.run&&{...P.run};pause()"); st=J("()=>({id:g.stage?g.stage.L.id:g.b.id,run:g.run,team:g.team.map(m=>m.id).join(),pick:g.roomPick,step:g.stage&&g.stage.step})")
        if O and n=='Expedition': g.wait_for_timeout(300); g.screenshot(path=f'{O}/retry-pause.png')
        order=J("[...document.querySelectorAll('.pausego button')].filter(b=>!b.hidden).map(b=>b.id).join()"); g.click('#retry'); g.wait_for_timeout(200)
        new=J("()=>({id:g.stage?g.stage.L.id:g.b.id,run:g.run,team:g.team.map(m=>m.id).join(),pick:g.roomPick,step:g.stage&&g.stage.step})")
        ok(n+': the same fight from its beginning',J("g!==G0&&g.t<3&&state==='play'&&$('paused').hidden") and new==st and order=='quit,retry,resume',[st,new,order])
        if n=='Expedition': ok('the deck stays and it counts as a retry',J("P.run.cards.join()===R0.cards.join()&&P.run.tries===R0.tries+1&&P.run.i===R0.i"))
        g.wait_for_timeout(350); J("pause()"); g.click('#quit')
    J("startChallenge(CHALLENGES[0],{});RUN.i=1;window.G0=g;pause()"); g.click('#retry'); a=J("g===G0&&$('retry').textContent"); g.click('#retry'); ok('Challenge past scene 1 asks once more',a=='From scene 1?' and J("g!==G0&&RUN.i===0"),a)
    J("pause()"); J("match={net:0,views:[]}"); J("pause()"); ok('hidden in a match',J("$('retry').hidden")); J("match=null;menu()")
    # The chest
    J("opened_({open:[[0,'gun','gale'],[0,'cores']]},()=>{window.DONE=1;menu()})"); g.wait_for_function('chestNow&&chestNow.t0'); g.wait_for_timeout(500); ok('words wait for the chest',J("$('opengo').closest('.chestwords').inert"))
    g.wait_for_function("chestNow.shown",timeout=9000); t=J("(performance.now()-chestNow.t0)/1000"); ok('they come after about 4 s',3.9<t<5.5,t); g.wait_for_timeout(900)
    if O: g.screenshot(path=f'{O}/retry-chest.png')
    ok('weapon, price and three buttons',J("document.querySelector('.chestwords').textContent.includes('Congratulations!')&&document.querySelectorAll('.chestwords button').length===3"))
    g.click('#opengo'); g.wait_for_function("chestNow.kind==='cores'&&chestNow.t0"); g.wait_for_timeout(300); g.mouse.click(300,200); g.wait_for_timeout(250); ok('a tap goes to the end',J("!!chestNow.shown")); g.wait_for_timeout(700); g.click('#opengo'); ok('then it goes on',J("window.DONE===1"))
    # A new hero: a star, a figure of light, the hero
    J("window.SAID=0;heroSpeaks=id=>{SAID=id};opened_({open:[[0,'hero','lumi']]},()=>{window.DONE=2;menu()})"); g.wait_for_function("chestNow.kind==='hero'&&chestNow.t0"); g.wait_for_function("chestNow.shown",timeout=9000); g.wait_for_timeout(900)
    if O: g.screenshot(path=f'{O}/retry-hero.png')
    ok('a new hero comes and speaks',J("SAID==='lumi'&&document.querySelector('.chestwords').textContent.includes('A new hero is available in town!')")); g.click('#opengo'); ok('and on',J("DONE===2"))
    # The Challenge page
    J("challengePage('crab')"); g.wait_for_timeout(700); r=J("""()=>{ hurdleAt='hp'; challengePage(); $('more-hp').click(); return [...$('challenge').children].map(e=>getComputedStyle(e).animationName).join(); }"""); ok('no fade at a press',set(r.split(','))=={'none'},r)
    L=J("""()=>{const R=e=>e.getBoundingClientRect(),S=[...document.querySelectorAll('.sigil:not(.pact)')]; return [Math.min(...S.slice(1).map((q,i)=>Math.abs(R(q).y-R(S[i]).y)<3?R(q).x-R(S[i]).right:99)),Math.min(...[...document.querySelectorAll('.crest')].map(c=>{const r=document.createRange(); r.selectNodeContents(c.querySelector('b')); return r.getBoundingClientRect().x-R(c.querySelector('.disc')).right}))]}"""); ok('signs and names have room',L[0]>=12 and L[1]>=6,L)
    ok('no errors',not E,E); b.close()
sys.exit(bad>0)
