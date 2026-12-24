# The health bar never covers the face: every hero jumps, runs, aims all round and casts, and after every picture the bar is compared with the highest point of the drawn head. bar.py
import sys,os; from playwright.sync_api import sync_playwright as P
JS="""h=>{ save.team=[h,...CREW.filter(x=>x!==h).slice(0,2)]; newGame({boss:'dummy',team:save.team.map(id=>[id,gunOf(id),coresOf(id)])}); g.ready=0; state='x'; let bad=0,n=0,worst=99,far=0; const bar=barY; let y=0; barY=p=>y=bar(p);
 for(let i=0;i<900;i++){ input.x=Math.sin(i/70)>0?1:-1; if(i%200<40)input.x=0; input.jumpHeld=i%160<30; if(i%80===0)input.jump=true; if(i%190===100)input.dash=true; input.down=i%200<20; input.fire=i%120<80; input.aim=i/23; if(i%240===60){ me().cd=0; input.buddy=true; } if(i%330===200){ me().en=100; input.ult=true; } update(DT); update(DT); update(DT); g.cut=null; hitstop=0; if(i%3)continue;
  vis().top=undefined; draw(i*25); const t=vis().top; if(t===undefined||g.p.ko>0)continue; const k=px?1/px:scale, top=t/k-(sky+camY)-0, gap=top-(y-15+19); n++; worst=Math.min(worst,gap); far=Math.max(far,gap); if(gap<-3)bad++; } barY=bar; input.aim=null; return[bad,n,Math.round(worst),Math.round(far)]; }"""
with P() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':844,'height':390}); e=[]; g.on('pageerror',lambda x:e.append(str(x)+(x.stack or '')[:300])); g.goto('http://127.0.0.1:%s/index.html?menu'%os.environ.get('PORT','8931')); g.wait_for_function('ART.ready'); g.evaluate('window.requestAnimationFrame=()=>0'); f=0
    for h in g.evaluate('CREW'): r=g.evaluate(JS,h); ok=r[0]==0 and r[1]>150; f+=not ok; print('ok  ' if ok else 'FAIL',h,'covered, pictures, smallest and largest gap',r,flush=True)
    print('ERR',e); b.close(); sys.exit(bool(f or e))
