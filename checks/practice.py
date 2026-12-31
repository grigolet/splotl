"""Rounds 46 and 47: Practice has only the player's own things, the turret hits on the floor and not on the platforms and nobody falls, 60 seconds are recorded with everything worn, at most 100 runs with the best kept, the picture can be saved, records by team, hero, weapon and core; cores can be set on the team page and no icon is squeezed. practice.py [folder for pictures]"""
import re,os,sys
from playwright.sync_api import sync_playwright as P
PLAN=re.search(r'PLAN="""(.*?)"""',open(os.path.join(os.path.dirname(__file__),'ways.py')).read(),re.S).group(1); O=sys.argv[1] if len(sys.argv)>1 else None; bad=0
def ok(n,v,x=''):
    global bad; bad+=not v; print('ok ' if v else 'FAILED',n,x if not v else '')
with P() as p:
    b=p.chromium.launch(); g=b.new_context(viewport={'width':890,'height':406},has_touch=True,device_scale_factor=2).new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)+(e.stack or '')[:300])); J=g.evaluate
    def pic(n):
        if O: g.wait_for_timeout(500); g.screenshot(path=f'{O}/practice-{n}.png')
    g.goto(f"http://127.0.0.1:{os.environ.get('PORT','8955')}/"); g.wait_for_function('ART.ready'); J(PLAN); J("P.tour=1;P.step=99;store()"); g.reload(); g.wait_for_function('ART.ready')
    # Cores on the team page
    J("enterRealm('plan');goHome();openTeam('plan')"); J("window.ID=save.team[0]"); g.click('#tpart-core'); n0=J("coresOf(ID).join()")
    other=J("CORES.find(c=>mayCore(c.id)&&!coresOf(ID).includes(c.id)).id"); g.click('#tplace-1'); g.click('#tset-'+other); ok('the 2 cores change on the team page',J("coresOf(ID)[1]")==other and J("coresOf(ID)[0]")==n0.split(',')[0],n0)
    J("window.C0=coresOf(ID).join()"); g.click('#tplace-0'); g.click('#tset-'+other); ok('a set is worn in one place only',J("new Set(coresOf(ID)).size===coresOf(ID).length&&coresOf(ID)[0]")==other)
    ok('only own cores are offered',J("[...document.querySelectorAll('.tset')].every(b=>mayCore(b.id.slice(5)))&&document.querySelectorAll('.tset').length>4")); pic('team')
    J("save.view=ID;save.tab='core';hero()"); g.wait_for_timeout(300); q=J("[...document.querySelectorAll('.slots6 canvas')].map(c=>{const r=c.getBoundingClientRect();return[r.width,r.height]})"); ok('six cores, all of one size and square',len(q)==6 and all(abs(w-h)<1 and abs(w-q[0][0])<1 for w,h in q),q); pic('hero')
    # The page
    J("goHome();practicePage()"); ok('own team, no stages and no other heroes',J("document.querySelectorAll('#practice .tslot').length===save.team.length&&save.realm==='plan'&&save.team.every(mayHero)"))
    ok('no bosses to choose',J("document.querySelectorAll('.pracaim').length===0&&document.querySelectorAll('.pracway').length===2")); g.click('#turon'); ok('the turret is chosen',J("P.turret===1&&$('turon').getAttribute('aria-pressed')==='true'")); pic('page')
    g.click('#pracfree'); g.wait_for_timeout(200); J("g.ready=0")
    STAND="""([x,y])=>{ const h=g.hits; g.p.x=x; g.p.y=y; g.p.vx=g.p.vy=0; input.x=0; for(const m of g.team)m.hp=m.max; let low=1e9; for(let i=0;i<720;i++){ if(y<FLOOR||g.p.ground&&g.p.inv<=0)g.p.x=x; update(DT); low=Math.min(low,me().hp); } return[g.hits-h,Math.round(me().max-low),g.p.y]; }"""
    r=J(STAND,[600,560]); ok('6 s on the floor: hit again and again',3<=r[0]<=6 and r[1]>14,r); r=J(STAND,[1500,560]); ok('also behind the target',r[0]>=3,r)
    for x in(210,650,1100,1550,430,1320):
        y=J("x=>LEVELS.hall.layout.find(q=>x>q[0]&&x<q[0]+q[2])[1]",x); r=J(STAND,[x,y-2]); ok(f'platform at {x}: safe',r[0]==0 and abs(r[2]-y)<4,r)
    for w in('world','prism','facet','gale','loom','cinder'):
        J("w=>{ const m=g.team[0]; m.w=g.w=gunFor(w); g.a=0; m.ammo=magOf(m); }",w)
        for n,x,y in(('from the floor',520,560),('from below the platform',760,560),('from the platform',680,452)):
            d=J("([x,y])=>{ const d=g.score; g.shots=[]; for(let i=0;i<300;i++){ g.p.x=x; if(i<3)g.p.y=y; g.p.inv=9; input.fire=true; me().ammo=9; update(DT); } input.fire=false; return g.score-d; }",[x,y]); ok(f'{w} {n} hits the target',d>50,d)
    J("g.p.inv=0"); ok('only in Practice shots pass thin platforms',J("()=>{ const a=thin(1),q=g.prac; g.prac=null; const b=thin(1); g.prac=q; return a===0&&b===1&&thin(2)===2&&thin(3)===3; }"))
    J(STAND,[600,560]); g.wait_for_timeout(300); pic('turret'); n=J("g.hits"); g.click('#pracgun'); ok('off: no more hits',J(STAND,[600,560])[0]<=1 and J(STAND,[600,560])[0]==0 and J("P.turret")==0)
    g.keyboard.press('h'); ok('H turns it on',J("P.turret===1&&g.prac.on===1"))
    J("()=>{ for(let k=0;k<30;k++){ g.p.x=600; g.p.y=FLOOR; for(let i=0;i<150;i++)update(DT); } }"); ok('nobody falls, the target neither',J("state==='play'&&g.over===null&&g.team.every(m=>m.hp>=1)&&g.b.hp===null"),J("[state,g.over,g.b.hp]+g.team.map(m=>m.hp)"))
    ok('free practice is not recorded',J("P.runs.length")==0)
    # 60 seconds
    J("window.G0=g"); g.click('#practime'); ok('the clock starts a new run',J("g!==G0&&g.timed===true&&document.querySelector('#practime')===null&&document.querySelector('#pracgun')===null"))
    J("()=>{ for(let i=0;i<120*70&&!g.outro;i++){ input.fire=true; if(i%700===0)input.buddy=true; if(update(DT)){ startOutro('time'); break; } } input.fire=false; }"); g.wait_for_function("$('runshare')",timeout=20000)
    r=J("P.runs[0]"); ok('with the turret',r.get('tu')==1); ok('the run is recorded whole',J("P.runs.length===1&&goodRun(P.runs[0])") and r['t']==60 and r['d']>500 and len(r['l'])==20 and [q[0] for q in r['team']]==J("save.team") and r['team'][0][2]==J("coresOf(save.team[0])"),r); s=sum(map(sum,r['p']))+sum(r['o']); ok('damage per 3 s and per hero add up',abs(sum(r['l'])-r['d'])<30 and abs(s-r['d'])<r['d']*.03+30,[sum(r['l']),s,r['d']]); g.wait_for_timeout(1500); pic('run')
    J("touch.on=false")
    with g.expect_download() as d: g.click('#runshare')
    f=open(d.value.path(),'rb').read(); ok('the picture is saved',f[:4]==b'\x89PNG' and len(f)>200000 and int.from_bytes(f[16:20],'big')==1360,len(f))
    # 100 at most, the best stays
    J("()=>{ const r=P.runs[0]; P.runs=Array.from({length:100},(_,i)=>({...r,at:r.at-9000+i,d:i===0?999999:1000+i})); practiceGo(1); g.score=5000; g.line=r.l; g.t=60; pracDone(); }"); ok('100 runs, the best is kept, the oldest other goes',J("P.runs.length===100&&P.runs[0].d===999999&&P.runs[1].d===1002&&P.runs[99].d===5000"),J("P.runs.slice(0,3).map(r=>r.d)+' '+P.runs.length"))
    J("()=>{ const r=P.runs[99]; P.runs.push({...r,tu:undefined,d:7},{...r,b:'crab',d:9}); recordsPage(); }"); ok('with and without turret are apart, old boss runs too',J("['off','on','boss'].every(k=>$('recfoe-'+k))")); J("P.runs.length=100;recordsPage()")
    J("store()"); g.reload(); g.wait_for_function('ART.ready'); ok('still there after loading',J("P.runs.length")==100); ok('100 runs take less than 60 KB',J("JSON.stringify(P.runs).length")<60000)
    s=J("packSave(1)"); ok('a copy of the progress leaves the runs out and taking one in keeps them',len(s)<30000 and J("s=>unpackSave(s)",s) and J("P.runs.length")==100,len(s)); g.reload(); g.wait_for_function('ART.ready'); ok('and after that load',J("P.runs.length")==100)
    J("enterRealm('plan');goHome();practicePage()"); g.click('#go-records')
    for t in('team','hero','gun','core','runs'):
        g.click('#rec-'+t); g.wait_for_timeout(80); n=J("document.querySelectorAll('.recline,.recrow').length"); ok('records: '+t,n>0 and not J("/undefined|NaN/.test($('records').textContent)"),n)
        if t=='core': pic('cores')
    g.click('.recrow'); g.click('#rundrop'); g.click('#rundrop'); ok('a run can be deleted, asked twice',J("P.runs.length")==99)
    J("P.runs=[{},null,5,{d:1}].filter(goodRun)"); ok('broken runs are refused',J("P.runs.length")==0); J("recordsPage()"); ok('an empty list says so',J("$('records').textContent.includes('No run yet')"))
    ok('no errors',not E,E); b.close()
sys.exit(bad>0)
