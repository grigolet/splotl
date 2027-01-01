# The harbour and everything behind it, by touch: shop, heroes, story, an expedition with its cards, a challenge over four scenes, rewards once only, saving and copying the progress. Stages are won at once, the fights themselves have other checks. Pictures go to $1.
import os,sys
from playwright.sync_api import sync_playwright as P
O=sys.argv[1]; U=f"http://127.0.0.1:{os.environ.get('PORT','8931')}/index.html"; bad=[]
def ok(n,v,x=''):
    print('ok  ' if v else 'FAIL',n,x,flush=True); v or bad.append(n)
with P() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True); g=c.new_page(); g.set_default_timeout(20000); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:300]))
    E=g.evaluate; see=lambda s:g.is_visible(s); pic=lambda n:(g.wait_for_timeout(250),g.screenshot(path=f'{O}/plan-{n}.png')); own=lambda:E("[P.coins,P.xp]")
    g.goto(U); g.wait_for_function('ART.ready',timeout=60000); g.click('#skipall'); g.click('#tourskip'); ok('harbour',see('#go-expedition'))
    WIN="""()=>{ g.t=Math.min(g.t+30,50); g.over=null; g.done=1; g.stage.finished=1; g.stage.at=g.t; finish(); }"""
    def opens():
        n=0
        while see('#opengo'): g.click('#opengo'); g.wait_for_timeout(120); n+=1
        return n
    # shop
    ok('three heroes, one weapon, two pistols',E("[P.heroes.length,P.guns.join(),gunOf('rhea'),gunOf('oren'),gunOf('tali')]")==[3,'day','day','pistol','pistol']); ok('a weapon has one holder',E("(()=>{ giveGun('oren','day'); const a=['rhea','oren','tali'].map(gunOf).join(); giveGun('rhea','day'); return a+' '+['rhea','oren','tali'].map(gunOf).join(); })()")=='pistol,day,pistol day,pistol,pistol')
    g.click('#go-shop'); ok('too little XP',E("['gun','core'].map(k=>mayBuy(shopList(k).find(i=>!i[4])))")==['rank','rank']); E("()=>{ P.xp=2900; P.coins=1020; if(!P.cores.length)P.cores.push(...GIFTCORES); shopPage('gun'); }"); g.click('#buy-gun-world'); ok('a weapon is bought',E("P.guns.includes('world')&&P.coins")==420); ok('a new weapon goes to a hero with a pistol',E("gunOf('oren')")=='world'); g.click('#shop-core'); g.click('#buy-core-deadeye'); ok('a core is bought',E("P.cores.includes('deadeye')&&P.coins")==20); ok('no coins: nothing for sale',E("['gun','core','enh'].every(k=>shopList(k).every(i=>mayBuy(i)))")); E("()=>{P.coins=400;P.xp=3400}"); g.click('#shop-enh'); g.click('#buy-enh-rhea'); ok('an enhancement is bought',E("P.enh.rhea")==1); pic('shop'); g.click('#shop #backbtn')
    # heroes
    g.click('#go-heroes'); ok('Lumi is not here yet',g.is_disabled('#see-lumi')); g.click('#tab-gun'); ok('only the weapons one owns',E("document.querySelectorAll('.gunbtn:not(.shut)').length")==E("P.guns.length+1"),str(E("[document.querySelectorAll('.gunbtn:not(.shut)').length,P.guns.length]"))); pic('heroes'); g.click('#heroback'); ok('back in the harbour',see('#map'))
    # story
    def story(falls,seconds,pay,stars):
        g.click('#go-story'); g.click('#school-long'); g.click('#story-quay'); g.click('#storygo'); g.wait_for_function("state==='play'"); a=own()
        E("([n,t])=>{ g.falls=n; g.t=t; g.done=1; finish(); }",[falls,seconds])
        ok(f'story pays {pay}',[y-x for x,y in zip(a,own())]==pay)
        ok('stars from this run',E("endAct.stars")==stars)
        opens()
    story(1,70,[0+20,25],[1,0,1]); E("()=>{menu()}")
    story(0,110,[20,25],[1,1,0])
    ok('stars earned on different runs',E("[P.story.quay.won,P.story.quay.stars,P.story.quay.t]")==[[1,1,1],3,70])
    g.click('#change')
    # academy: a room pays once, a finished chapter opens its things before the XP
    ok('a chapter of the academy opens the shop early',E('''()=>{ const x=P.xp,c=P.coins,shut=!isOpen('gun','facet'); P.xp=300; for(const id of['setup','two','relay']){ playRoom(roomOf(id)); g.falls=0; g.t=30; roomDone(true); } const open=isOpen('gun','facet')&&isOpen('gun','reed'),paid=P.coins-c; playRoom(roomOf('setup')); g.t=50; roomDone(true); const r=[open,paid,P.coins-c,P.rooms.setup.t,P.rooms.setup.stars.join()]; P.xp=x; P.coins=c; P.kept=[]; P.rooms={}; store(); menu(); return r; }''')==[True,120,120,30,'1,1,1'])
    # expedition
    g.click('#go-expedition'); pic('expedition'); g.click('#expgo'); ok('five partners',E("document.querySelectorAll('.paltile').length")==5); g.click('#pal-wren'); pic('partner'); g.click('#setgo'); ok('the partner chosen comes along',E('P.run.pal')=='wren'); ok('three cards',E("document.querySelectorAll('#cards .card').length")==3); o=E("P.run.offer.join()"); g.reload(); g.wait_for_function('ART.ready',timeout=60000); ok('every start begins with the film page',see('#title') and see('#newgame')); g.click('#newgame'); ok('Play leads to the harbour, the film is gone',see('#go-expedition') and E("!$('reel')")); g.click('#go-expedition'); g.click('#expgo'); ok('after a reload the same three',E("P.run.offer.join()")==o); g.click('#redraw'); ok('drawn again',E("P.run.offer.join()")!=o and E('P.run.draws')==2); pic('cards'); N=E("CHAPTERS[0].stages.length"); a=own()
    for i in range(N):
        g.click('#cards .offer .card')
        for _ in range(10):
            g.wait_for_function("state==='play'||document.querySelector('#famnews, #opengo')?.offsetWidth")
            if E("state==='play'"): break
            g.click('#famnews:visible, #opengo:visible')
        g.wait_for_function("state==='play'"); ok(f'stage {i+1} runs',E("g.run==='exp'&&P.run.i")==i and E("P.run.cards.length")==i+1)
        if i in (1,2): g.wait_for_selector('.curtain',state='detached')
        if i==1: E("()=>{for(let k=0;k<240;k++)update(DT)}"); pic('stage'); g.click('#pause'); g.wait_for_timeout(200); ok('the pause shows the cards',see('.runinfo .chip')); pic('pause'); g.click('#resume')
        if i==2:
            spent=E('P.run.t')
            E("""()=>{ state='pose'; g.ready=0; g.p.x=1350; for(let k=0;k<260;k++)update(DT);
              for(const e of g.mobs)if(!e.gone)beaten(e); for(let k=0;k<18;k++)update(DT); }""")
            t=E("rushTime()"); pic('gate')
            ok('clock paused at the gate',E("g.stage.crossing&&g.stage.i===1&&stageCheck===null&&rushLeft()>0"))
            E("""()=>{ input.x=1; for(let k=0;k<600&&g.stage.crossing;k++)update(DT); input.x=0; }""")
            ok('crossing costs no time',E("rushTime()")==t and E("g.stage.locked&&g.lo===2200"))
            E("()=>{for(let k=0;k<340;k++)update(DT); g.p.inv=0}"); pic('second')
            ok('second fight',E("g.stage.phase==='fight'&&rushTime()<g.t&&rushLeft()>0"))
            E("""()=>{ for(const e of g.mobs.slice(1))beaten(e); g.t=g.stage.walked+LIMIT-DT;
              for(let k=0;k<250;k++)if(update(DT)){finish();break} }""")
            ok('one left on both screens',E("g.timeup&&rushLeft()===1&&$('versus').textContent==='1 left'"))
            ok('pay uses fight time',abs(E('P.run.t')-spent-60)<1e-6)
            ok('retry names stage 3',E("$('again').textContent==='Retry stage 3'&&!document.querySelector('[id^=endback-]')"))
            ok('a defeat keeps the stage',E('P.run.i')==2 and E('P.run.tries')==1); pic('lost')
            g.click('#again'); g.wait_for_function("state==='play'")
            ok('retry starts in the first arena',E("g.stage.i===0&&g.stage.locked&&g.hi===1760&&P.run.i===2&&P.run.cards.length===3"))
        E(WIN); g.wait_for_timeout(120); opens()
    pay=[y-x for x,y in zip(a,own())]; ok('chapter 1 complete, chapter 2 open',E("P.run===null&&P.chapter")==1); print('     chapter 1 gave',pay); ok('the picture of the chapter',see('#featgo') and E("P.done[0].feat.cards.length")==10); pic('chapter'); g.click('#featgo'); opens(); g.click('#again'); ok('on to chapter 2',see('#expgo') and E("$('chap-1').getAttribute('aria-pressed')")=='true')
    r=E("""()=>{ startExpedition(0); const R=P.run; for(let i=0;i<7;i++){ takeCard(R.offer[0]); R.i++; if(i<6)offerNow(); } return R.back; }"""); print('     ways back',r); E("()=>{P.run=null;menu()}")
    # challenge
    g.click('#go-challenge'); g.click('#more-hp'); g.click('#more-hp'); g.click('#sign-atk'); g.click('#more-atk'); ok('three points',E("hurdlePoints(P.picks)")==3); pic('challenge'); g.click('#chalgo'); g.wait_for_function("state==='play'"); a=own()
    for i in range(4):
        ok(f'scene {i+1}',E("g.run==='chal'&&RUN.i")==i)
        g.wait_for_function("!g.stage.loading")
        E("""()=>{ me().hp-=10; g.t=30; g.ready=0; const S=g.stage; g.mobs=[]; S.queue=[]; S.phase='calm'; S.t=.2; rushClock();
          if(!S.next){ g.done=1; finish(); return; }
          input.x=0; for(let j=0;j<180;j++)update(DT); if(g.done||g.t!==30||g.foes.length)throw Error('crossing');
          input.x=1; for(let j=0;j<2200&&!g.done;j++)update(DT); if(!nextScene())throw Error('arrival'); input.x=0; }""")
        g.wait_for_timeout(120)
    ok('best kept: 3 points in 2:00',E("[P.best.crab.pts,Math.round(P.best.crab.t)]")==[3,120],str(E("P.best.crab"))); ok('the picture of the Challenge',see('#featgo')); pic('won'); g.click('#featgo'); opens(); x=own(); ok('paid once',x[1]-a[1]==25,str(x)); g.click('#again'); g.wait_for_function("state==='play'"); E("()=>{g.ready=0;g.t=500;for(let i=0;i<900;i++)if(update(DT)){finish();break}}"); g.wait_for_timeout(150); ok('the clock ends it',see('#done') and E("g.timeup")and own()==x,E("$('score').textContent")); g.click('#change'); ok('back to the choice',see('#challenge')); g.click('#challenge #backbtn')
    # training is apart
    g.click('#go-training'); ok('practice: own things only, own team',see('#practice') and E("save.realm")=='plan'); pic('training'); g.click('#practice #backbtn'); ok('and back',E("save.realm")=='plan' and see('#map')); g.click('#go-versus'); ok('versus',see('#duel')); g.click('#duelback'); ok('back from versus',see('#map'))
    # copying
    s=E('packSave()'); x=E('JSON.stringify(P)'); E("()=>{save.plan=freshPlan();save.realm='free';delete save.other;store()}"); g.reload(); g.wait_for_function('ART.ready',timeout=60000); ok('empty again',see('#newgame')); ok('nonsense is refused',E("unpackSave('abc')")is False and E("unpackSave(btoa('{}'))")is False); ok('taken in',E('s=>unpackSave(s)',s)); g.reload(); g.wait_for_function('ART.ready',timeout=60000); ok('the first page',see('#newgame')); g.click('#newgame'); ok('all as before',see('#map') and E('JSON.stringify(P)')==x)
    E("document.fullscreenElement&&document.exitFullscreen()"); g.wait_for_timeout(400) # Play went to full screen, that window cannot be resized
    # Measure after the page and cards settle. Upright maps scroll sideways.
    for w,h in((844,390),(667,375),(1366,768),(390,844)):
        g.set_viewport_size({'width':w,'height':h}); over=[]
        for js in("menu()","shopPage('gun')","shopPage('core')","shopPage('enh')","storyPage()","expeditionPage(0)","startExpedition(0);cardPage()","allCards('expedition')","challengePage()","hero()","options()"):
            E(f"()=>{{{js}}}")
            g.wait_for_function("""()=>{
              const s=document.querySelector('.sheet:not([hidden])');
              return s&&[...s.querySelectorAll('.node,.spot')].every(e=>e.style.left)&&
                !s.getAnimations({subtree:true}).some(a=>a.playState==='running'&&a.effect.getComputedTiming().endTime<2000);
            }""")
            q=E("""()=>{
              const s=document.querySelector('.sheet:not([hidden])'),out=[];
              for(const e of s.querySelectorAll('button,.ware,.hurdle,.chip,h1,h2')){
                const r=e.getBoundingClientRect(),m=e.closest('.mapview.slide,#heronav,.guns'),left=m?m.getBoundingClientRect().left-m.scrollLeft:0;
                const right=m?left+m.scrollWidth:innerWidth;
                if(r.width&&(r.right>right+2||r.left<left-2))out.push((e.id||e.className||e.textContent).slice(0,24));
              }
              for(const e of s.querySelectorAll('.card,.tile,.ware,.hurdle,.place'))
                if(e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+3)out.push('full '+(e.id||e.textContent).slice(0,24));
              return out;
            }""")
            over+=[f'{js}: {z}' for z in q[:5]]
        ok(f'everything fits {w}x{h}',not over,'; '.join(over[:12]))
    print('ERR',errs); b.close()
sys.exit(bool(bad or errs))
