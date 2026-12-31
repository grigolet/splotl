"""Round 47: the pictures of a finished chapter and a won Challenge: they come before the rewards, count over all stages and scenes, can be saved, are kept with the best result and open again. feats.py [folder for pictures]"""
import re,os,sys
from playwright.sync_api import sync_playwright as P
PLAN=re.search(r'PLAN="""(.*?)"""',open(os.path.join(os.path.dirname(__file__),'ways.py')).read(),re.S).group(1); O=sys.argv[1] if len(sys.argv)>1 else None; bad=0
def ok(n,v,x=''):
    global bad; bad+=not v; print('ok ' if v else 'FAILED',n,x if not v else '')
with P() as p:
    b=p.chromium.launch(); g=b.new_context(viewport={'width':890,'height':406},has_touch=True,device_scale_factor=2).new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)+(e.stack or '')[:300])); J=g.evaluate
    def save(name):
        J("touch.on=false")
        with g.expect_download() as d: g.click('#runshare')
        f=open(d.value.path(),'rb').read(); ok(name+': the picture is saved',f[:4]==b'\x89PNG' and len(f)>300000 and int.from_bytes(f[16:20],'big')==1360,len(f))
        if O: d.value.save_as(f'{O}/feat-{name}.png')
    g.goto(f"http://127.0.0.1:{os.environ.get('PORT','8955')}/"); g.wait_for_function('ART.ready'); J(PLAN); J("P.tour=1;P.step=99;P.done={};store()"); g.reload(); g.wait_for_function('ART.ready')
    # A chapter: real shots in every stage, one lost try, the team changes in the middle
    FIGHT="(sec)=>{ g.ready=0; for(let i=0;i<120*sec&&g.over===null;i++){ input.fire=true; for(const m of g.team)m.hp=m.max; if(update(DT))break; } input.fire=false; }"
    r=J("""(FIGHT)=>{ const fight=eval(FIGHT),sum=[0,0]; startExpedition(0); const R=P.run; for(;;){ takeCard(R.offer[0]); if(R.i===4){ playStage(1); fight(1); for(const m of g.team){ m.dead=true; m.hp=0; } g.over=1; runDone(); } if(R.i===6)save.team=['ilvara','oren','tali']; playStage(1); fight(3); g.over=null; g.t=20; if(g.stage)g.stage.at=20; sum[0]+=Math.round(g.score); sum[1]+=g.hits; const last=lastStage(R); runDone(); if(last)break; } return sum; }""",FIGHT)
    f=J("P.done[0].feat"); ok('the picture comes first',J("!!$('featgo')&&$('done').hidden")); ok('all 10 stages are counted, the lost try is not',f['d']==r[0] and f['n'][6]==r[1] and f['d']>1000,[f['d'],f['n'],r]); ok('cards, retries, team',len(f['cards'])==10 and f['tries']==1 and [q[0] for q in f['team']]==['ilvara','oren','tali'],f)
    s=sum(map(sum,f['p']))+sum(f['o']); ok('the parts add up, with the hero who left',f['o'][3]>0 and abs(s-f['d'])<f['d']*.05+60,[s,f['d'],f['o']]); g.wait_for_timeout(1800); 
    if O: g.screenshot(path=O+'/feat-page.png')
    save('chapter'); g.click('#featgo'); g.wait_for_timeout(300)
    for _ in range(9):
        if J("[...document.querySelectorAll('#opengo')].some(e=>e.offsetParent)"): J("$('opengo').click()"); g.wait_for_timeout(200)
        else: break
    ok('then the rewards',J("!$('done').hidden&&!!$('donepic')"),J("[...document.querySelectorAll('section')].filter(e=>!e.hidden).map(e=>e.id).join()")); g.click('#donepic'); ok('the picture again',J("!!$('runshare')&&!$('featgo')")); g.click('#records #backbtn'); ok('and back to the rewards',J("!$('done').hidden")); J("expeditionPage(0)"); g.click('#exppic'); ok('from the map',J("!!$('runshare')")); g.click('#records #backbtn'); ok('back to the map',J("!$('expedition').hidden"))
    J("()=>{ const old=P.done[0].feat; startExpedition(0); const R=P.run; R.tries=5; while(!lastStage(R)){ takeCard(R.offer[0]); R.i++; offerNow(); } takeCard(R.offer[0]); playStage(1); g.t=20; runDone(); }"); ok('a worse run does not replace it',J("P.done[0].feat.tries")==1)
    J("()=>{ goHome(); startExpedition(0); const R=P.run; delete R.log; while(!lastStage(R)){ takeCard(R.offer[0]); R.i++; offerNow(); } takeCard(R.offer[0]); playStage(1); g.t=20; runDone(); }"); ok('a run from before this round ends well',J("!!$('featgo')"))
    # A Challenge
    J("P.best={};store()"); r=J("""(FIGHT)=>{ const fight=eval(FIGHT); let d=0; startChallenge(CHALLENGES[0],{hp:2,atk:1}); for(let i=0;i<4;i++){ fight(3); g.over=null; g.t=20+i; g.stage.at=20+i; d+=Math.round(g.score); if(i<3){ g.stage.next=LEVELS[g.stage.L.next]; g.done=1; if(!nextScene())throw Error('scene '+i); } } runDone(); return d; }""",FIGHT)
    f=J("P.best.crab.feat"); ok('the Challenge: 4 scenes, all damage, the difficulties',f['s']==[20,21,22,23] and f['t']==86 and f['d']==r and f['picks']=={'hp':2,'atk':1} and f['pts']==3,[f,r]); s=sum(map(sum,f['p']))+sum(f['o']); ok('its parts add up',abs(s-f['d'])<f['d']*.05+60,[s,f['d']])
    g.wait_for_timeout(1800); save('challenge'); g.go_back(); g.wait_for_timeout(400); ok('the Back key goes on to the rewards',J("!$('done').hidden||!!chestNow")); J("goHome();challengePage('crab')"); g.click('#chalpic'); ok('from the Challenge page',J("!!$('runshare')"))
    ok('small in the save',J("JSON.stringify(P.done[0].feat).length")<1500,J("JSON.stringify(P.done[0].feat).length")); J("store()"); g.reload(); g.wait_for_function('ART.ready'); ok('kept after loading',J("P.done[0].feat.cards.length===10&&P.best.crab.feat.pts===3"))
    J("startChallenge(CHALLENGES[0],{});for(const m of g.team){m.dead=true;m.hp=0}g.over=1;runDone()"); ok('no picture after a defeat',J("!$('done').hidden&&!$('donepic')"))
    ok('no errors',not E,E); b.close()
sys.exit(bad>0)
