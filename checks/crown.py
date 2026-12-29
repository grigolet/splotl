# Sia's points under the ground and between people, the cards that count steps, titles and outfits side by side
import os; URL='http://127.0.0.1:%s/index.html?menu'%os.environ.get('PORT','8931')
from playwright.sync_api import sync_playwright as P
with P() as p:
    b=p.chromium.launch(); g=b.new_page(); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)+(e.stack or '')[:300])); g.goto(URL); g.wait_for_function("ART.ready")
    r=g.evaluate("""()=>{ state='x'; sim=true; const R=[], ok=(n,v,want)=>R.push([v===want||typeof want==='function'&&want(v)?'ok  ':'FAIL',n,JSON.stringify(v)].join(' '));
      const m=newMatch([{team:[['ilvara','world']]},{team:[['rhea','day']]},{team:[['oren','facet']]},{team:[['ilvara','world']]},{team:[['rhea','day']]},{team:[['oren','facet']]}],{bases:1}), v=m.views[0]; m.ready=0; for(const q of m.views)q.ready=0;
      inView(v,()=>{ g.p.x=SLUICES[0].x; g.p.y=BASES.depth; g.p.ground=true; throwPoint(me(),{a:0}); for(let i=0;i<20;i++)flyPoints(DT); ok('a point flies in the tunnel',g.spikes[0].go,x=>x>200); g.spikes[0].st=1; g.spikes[0].fall=1; for(let i=0;i<120;i++)flyPoints(DT); ok('  and lies on its floor',g.spikes[0].y,BASES.depth-6);
        const full=softer(10); g.spikes=[]; ok('five points on the crown protect between people too',+(full/10-softer(10)/10).toFixed(3),+N.points.guard.toFixed(3));
        const h=me(); h.hp=h.max/2; g.quiet=9; v.actions=-1; healBases(m,DT); healBases(m,DT); const q=v.quiet; throwPoint(h,{a:0}); healBases(m,DT); ok('throwing ends the quiet healing',[q>0,v.quiet].join(),'true,0');
        h.dead=true; g.p.ko=DT/2; stepBases(m,DT); ok('a hero who comes back has the whole crown',[h.dead,crownLeft()].join(),'false,'+crownAll()); });
      match=null; const run=cards=>{ newGame({boss:'dummy',team:[['ilvara','world'],['nyra','tide'],['lumi','lantern']],mods:[cardMods(cards)]}); g.ready=0; let n=0; (g.on.stride=g.on.stride||[]).push(()=>n++); input.x=1; for(let i=0;i<120*9;i++){ if(g.p.x>W-300)input.x=-1; if(g.p.x<300)input.x=1; update(DT); } input.x=0; return n; };
      for(const id of['quay','wake'])ok('card '+id+' alone counts steps',run([id]),n=>n>0);
      newGame({boss:'dummy',team:[['ilvara','world'],['nyra','tide'],['lumi','lantern']]}); g.ready=0; g.p.x=g.b.x-300; useSkill(); g.p.ground=true; crownSkill(me(),1); ok('holding calls at once, also right after a throw',g.spikes[0].st,2);
      P.worn='x'; P.skins=['ilvara-emerald']; P.dress.ilvara='emerald'; ok('title and outfit side by side',[P.worn,wornSkin('ilvara')].join(),'x,emerald');
      return R; }""")
    print('\n'.join(r)); print('errors',errs); b.close()
