"""Round 49. Thin and thick ground, slopes, straight aim behind cover, flat Expedition, the stick in its corner, version page, start screen, sharp banners. PORT: running server"""
import os,re
from playwright.sync_api import sync_playwright
PLAN=re.search(r'PLAN="""(.*?)"""',open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ways.py')).read(),re.S)[1]; bad=0
def ok(n,v,more=''):
    global bad; bad+=not v; print('ok  ' if v else 'FAIL',n,'' if v else more,flush=True)
RULES="""()=>{ const R={}, keep=[state,sim]; sim=true; LEVELS.test49={w:1760,layout:[[300,420,200,20],[700,420,200,40,3],[1100,464,500,96,3,[200,200]],[1640,516,64,44,3]]};
  const fresh=(x,y)=>{ newGame({team:[['rhea','day']],boss:'dummy',level:null,hard:0}); buildTerrain('test49'); g.ready=0; g.lo=0; g.hi=1760; g.mobs=[]; Object.assign(input,{x:0,fire:false,jump:false,jumpHeld:false,down:false,dash:false,aim:null}); g.p.x=x; g.p.y=y; g.p.vx=g.p.vy=0; g.p.ground=false; run(20); return g.p; };
  const run=(n,fn)=>{ for(let i=0;i<n;i++){ fn&&fn(i); updatePlayer(DT); } }, jump=()=>{ input.jump=input.jumpHeld=true; let top=9e9; run(150,()=>{ top=Math.min(top,g.p.y); }); return top; };
  let p=fresh(400,560); jump(); R.thinUp=p.y===420&&p.ground; input.jumpHeld=false; input.down=input.jump=true; run(5); input.down=false; run(120); R.thinDown=p.y===560;
  p=fresh(800,560); const top=jump(); R.thickHead=p.y===560&&top>=460+TALL-14; p=fresh(800,400); R.thickStand=p.y===420; input.down=input.jump=true; run(5); input.down=false; run(120); R.thickNoDrop=p.y===420;
  p=fresh(1040,560); input.x=1; let up=0,inside=0; run(260,()=>{ if(p.x>1310&&p.x<1390)up=p.y; inside+=inThick(p.x)?1:0; }); R.hill=up===464&&!inside; R.wall=p.x<1640&&p.x>1600&&p.y===560; input.jump=input.jumpHeld=true; run(90); R.over=p.x>1700;
  for(const x of[1000,1700,1250]){ p=fresh(x,560-(x===1250?300:0)); input.x=x>1500?-1:1; input.dash=true; run(40); R['dash '+x]=!inThick(p.x)&&Number.isFinite(p.y)&&p.y<=560; }
  // nobody ever gets stuck: a random walk
  { p=fresh(900,560); let r=7,stuck=0; const rnd_=()=>(r=(r*16807)%2147483647)/2147483647; run(24000,i=>{ if(i%30===0)input.x=[-1,0,1][rnd_()*3|0]; input.jumpHeld=true; if(rnd_()<.02)input.jump=true; input.down=rnd_()<.1; if(rnd_()<.01)input.dash=true; if(inThick(p.x))stuck++; if(p.y>560||p.y<-20)stuck++; }); R.walk=stuck===0||stuck; }
  // shots of heroes and of enemies
  const shot=(x,y)=>{ fresh(100,560); const s={x,y,vx:0,vy:-600,r:6,age:0}; let hit=0; for(let i=0;i<120&&!hit&&s.y>200;i++)hit=moveShot(s,DT); return hit; }; R.shotThin=shot(400,540)===0; R.shotThick=shot(800,540)===3;
  const foe=(x,y)=>{ fresh(100,560); g.foes=[{x,y,vx:0,vy:-600,r:6,age:0,dmg:0,k:'orb',by:'dummy',from:g.b,e:g.b}]; for(let i=0;i<60;i++){ g.foes.length&&updateFoes(DT); } return g.foes.length?g.foes[0].y:0; };
  R.foeThin=foe(400,540)<400; R.foeThick=foe(800,540)===0;
  // aim: free line at the enemy, thick between: straight ahead
  fresh(800,560); R.aim=[hidden(400,480),hidden(800,300)].join(); const T=()=>({team:[['rhea','day']]}); const m=newMatch([T(),T()],{ready:0}); const A=m.views[0],B=m.views[1]; const aims=(a,b,c,d)=>{ [W,CW,solid]=m.world; buildTerrain('breakwater'); Object.assign(A.p,{x:a,y:b}); Object.assign(B.p,{x:c,y:d}); return[A,B].map((v,i)=>{ g=v; g.p.face=i?-1:1; return +pvpAim().toFixed(2); }); };
  R.pvpHill=aims(1150,560,1850,560).join(); R.pvpFree=aims(700,560,860,372); R.pvpBridge=aims(1500,464,1500,240).join();
  delete LEVELS.test49; [state,sim]=keep; return R; }"""
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_context(viewport={'width':890,'height':410},has_touch=True,is_mobile=True,device_scale_factor=2).new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)+(e.stack or '')[:300])); g.goto('http://127.0.0.1:%s/'%os.environ.get('PORT','8931')); g.wait_for_function('ART.ready'); J=g.evaluate; J(PLAN); J('()=>{P.tour=1;P.step=99;store()}'); g.reload(); g.wait_for_function('ART.ready')
    R=J(RULES)
    for k,v in R.items():
        if k in('aim','pvpHill','pvpFree','pvpBridge'): continue
        ok(k,v is True,v)
    ok('cover seen',R['aim']=='false,true',R['aim']); ok('hill between: both straight ahead',R['pvpHill']=='0,3.14',R['pvpHill']); ok('bridge between: both straight ahead',R['pvpBridge']=='0,3.14',R['pvpBridge']); ok('free line: at the enemy, up and down',R['pvpFree'][0]<-.3 and R['pvpFree'][1]>1.6,R['pvpFree'])
    ok('Expedition: two at most, none at the sides',J("CHAPTERS.every((C,c)=>C.stages.every((s,i)=>LEVELS[chapterStage(c,i)].scenes.every(q=>q.layout.length<3&&q.layout.every(l=>l[0]>=440&&l[0]+l[2]<=1320))))"))
    ok('Versus map is mirrored',J("(()=>{ const m=newMatch([{team:[['rhea','day']]},{team:[['rhea','day']]}],{}); for(let j=0;j<560/CELL;j++)for(let i=0;i<CW;i++)if(at1(solid,i*CELL,j*CELL)!==at1(solid,(CW-1-i)*CELL,j*CELL))return[i,j]; return true; })()") is True)
    # the stick: wherever the thumb goes down on the left half, its middle stays near the corner
    J("()=>{ P.step=99; newGame({...loadout(),boss:'crab',hard:0}); g.ready=0; state='play'; show(null); padNow(true); }"); g.wait_for_timeout(200); C=g.context.new_cdp_session(g); far=0
    for x,y in((95,345),(300,200),(420,60),(30,120),(200,390),(20,400)):
        C.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]}); q=J("()=>{ const h=stickHome(),s=touch.stick; return s?[dist(s.ox,s.oy,h.x,h.y)/h.r,input.x]:[9,9]; }"); far=max(far,q[0]); C.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        if x==300: ok('thumb right of the stick: walks right at once',q[1]==1,q)
    ok('the stick stays in its corner',far<=.56,far)
    # version, list, start screen
    J("()=>{ state='menu'; goHome(); options(); }"); ok('version in the options',J("$('verbtn').textContent.includes(VERSION)")); g.click('#verbtn'); ok('list of versions',J("document.querySelectorAll('.verlist article').length===CHANGES.length&&!$('changes').hidden")); ok('every version once, newest first',J("CHANGES.every((c,i)=>!i||parseFloat(CHANGES[i-1][0])>parseFloat(c[0]))"))
    g.click('#backbtn'); ok('back to the options',J("!$('options').hidden")); wide=J("[...document.querySelectorAll('#options button')].every(b=>b.scrollWidth<=b.clientWidth+2)"); ok('no cut words',wide)
    g.click('#tostart'); ok('start screen',J("!$('title').hidden&&!!$('newgame')")); g.click('#newgame'); ok('Play leads to the harbour',J("!$('map').hidden"))
    # the banner: more fine shades than the pixels around it
    J("()=>{ newGame({...loadout(),boss:'crab',hard:0}); g.ready=0; state='play'; show(null); bannerOf('rhea'); }"); g.wait_for_timeout(500); same=J("""()=>{ g.cut={t:.6,id:'rhea',name:'High Noon',col:'#d9952a'}; draw(performance.now()); drawHud(1); const n=Math.max(2,Math.round(px*scale)),k=cv.getContext('2d').getImageData(0,Math.round(cv.height*.2),Math.round(cv.width*.2),60).data,w=Math.round(cv.width*.2); let eq=0,all=0; for(let y=0;y<60;y++)for(let x=0;x<w-1;x++){ const i=(y*w+x)*4; if(Math.floor(x/n)!==Math.floor((x+1)/n))continue; all++; if(k[i]===k[i+4]&&k[i+1]===k[i+5]&&k[i+2]===k[i+6])eq++; } return [px,n,eq/all]; }"""); ok('banner without pixels',same[2]<.97,same)
    ok('no errors',not E,E); b.close()
raise SystemExit(bad>0)
