# A monkey plays with the real picture loop: random stages, heroes, weapons, cards, difficulties, taps. Any error inside a frame would freeze the game for a player, so any error is a failure.
# usage: monkey.py [seconds] [seed]
import os,sys,time,json; from playwright.sync_api import sync_playwright as P
URL='http://127.0.0.1:%s/index.html?menu'%os.environ.get('PORT','8931'); SEC=float(sys.argv[1]) if len(sys.argv)>1 else 45; SEED=int(sys.argv[2]) if len(sys.argv)>2 else 1
JS=r"""([seed,ms])=>{ let s=seed*7919+13; const R=(n=1)=>{ s=(s*1103515245+12345)&0x7fffffff; return s/0x7fffffff*n; }, I=n=>R(n)|0, any=L=>L[I(L.length)], M=window.MONKEY||(window.MONKEY={now:performance.now()+1e6,errs:{},frames:0,runs:0,what:''}), t0=performance.now();
 const note=(e,where)=>{ const k=(e.stack||e+'').split('\n').slice(0,5).join(' | '); (M.errs[k]=M.errs[k]||{n:0,where:M.what+' '+where}).n++; later=null; try{ G=cx; cx.setTransform(1,0,0,1,0,0); cx.globalAlpha=1; }catch{} };
 const begin=()=>{ M.runs++; const all=[...CREW].sort(()=>R()-.5).slice(0,1+I(3)), team=all.map(id=>[id,R()<.5?HEROES[id].sig:any(WEAPONS).id,R()<.3?[]:[any(CORES).id,any(CORES).id],R()<.4?1:0,I(4)]); hitstop=slow=0; info=null; const k=R();
   if(k<.45){ const c=I(6),i=I(CHAPTERS[c].stages.length),cards=[...CARDS].sort(()=>R()-.5).slice(0,I(20)).map(q=>q.id); M.what='exp '+(c+1)+'-'+(i+1)+' '+JSON.stringify(team)+' '+cards; P.run={c,i,cards,offer:null,seed:1,draws:0,tries:0,team:all,t:0,back:{}}; const mods=[cardMods(cards,PARTNERS[Object.keys(PARTNERS)[I(5)]]?Object.keys(PARTNERS)[I(5)]:'')],C=CHAPTERS[c]; if(C.rule&&C.rule.mod)mods.push(C.rule.mod); goRun(chapterStage(c,i),{team,hard:C.hard,mods,run:'exp'},1); }
   else if(k<.7){ const ch=any(CHALLENGES),i=I(4),picks={}; for(const h of HURDLES)if(R()<.45)picks[h.id]=h.kinds?any(h.kinds(team)):1+I(h.steps.length); M.what='chal '+ch.id+i+' '+JSON.stringify(team)+JSON.stringify(picks); RUN={kind:'chal',ch,picks,i,used:0,carry:null,src:{},pts:0}; goRun(ch.scenes[i],{team,hard:0,mods:[hurdleMods(picks)],run:'chal',limit:200},1); }
   else if(k<.85){ const id=any(CHAPTER.slice(1)); M.what='story '+id+JSON.stringify(team); initAudio(); newStage(id,null,{...EVEN,team,hard:0}); g.run='story'; release(); beat=0; state='play'; show(null); }
   else if(k<.92){ const a=any([['move',null],['oren',null],['tali',null],['boss',null]]); M.what='school '+a; startSchool({plan:a}); }
   else { save.boss=any(BOSSES).id; M.what='boss '+save.boss; save.mode='boss'; start(); }
   g.ready=Math.min(g.ready,.3); M.left=90+I(330); for(const m of g.team)m.en=ENERGY*R(); };
 if(!g||state!=='play')begin();
 while(performance.now()-t0<ms){ if(state!=='play'||M.left--<0){ if(state==='play'&&R()<.5){ g.team.forEach(m=>{ if(R()<.7){ m.dead=true; m.hp=0; m.fell=g.t; } }); if(g.team.every(m=>m.dead)){ g.over=1; M.left=60; } else if(g.team[g.a].dead)g.p.ko=.5; else begin(); if(M.left<0)begin(); } else begin(); }
  touch.on=true; const p=g.p; if(I(12)===0)M.dir=I(3)-1; touch.sid=9; input.x=M.dir||0; input.down=I(30)===0||input.down&&I(8)>0; touch.fire=R()<.8?1:null; input.aim=R()<.15?R(6.28)-3.14:input.aim&&R()<.9?input.aim:null; if(I(18)===0)input.jump=true; if(I(25)===0)input.dash=true; if(I(40)===0)input.buddy=true; if(I(60)===0)input.ult=true; if(I(45)===0)input.swap=I(3); if(I(70)===0)input.combo=I(3);
  if(I(50)===0)g.team.forEach(m=>{ m.en=ENERGY; if(!m.dead&&R()<.8)m.hp=m.max; }); if(I(90)===0&&p.ko<=0&&g.ready<=0&&g.over===null){ p.inv=0; hurt(1,p.x+20,1); } if(I(40)===0&&spots.length){ const q=any(spots); tapInfo(q.x+q.w/2,q.y+q.h/2); } if(I(300)===0){ pause(); try{ paintPics(); }catch(e){ note(e,'pause'); } resume(); }
  M.now+=[16,33,50][I(3)]; last=M.now-[16,33,50][I(3)]; M.frames++; try{ oneFrame(M.now); }catch(e){ note(e,g.stage?g.stage.L.id+' t'+g.t.toFixed(1)+' mobs '+g.mobs.map(q=>q.id+':'+q.state+(q.stun>0?'*':'')).join():''); } }
 return [M.frames,M.runs]; }"""
with P() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); c=b.new_context(viewport={'width':640,'height':296},has_touch=True); g=c.new_page(); g.set_default_timeout(90000); errs=[]; g.on('pageerror',lambda e:errs.append(str(e)[:300]))
    g.add_init_script("const RAF=window.requestAnimationFrame.bind(window); window.requestAnimationFrame=f=>window.MONKEYS&&f.name==='frame'?0:RAF(f);")
    g.goto(URL); g.wait_for_function("ART.ready"); g.evaluate("()=>{window.MONKEYS=1;save.mute=true;setMute();CREW.forEach(i=>{winArt(i);dazeArt(i);bannerOf(i)})}"); g.wait_for_timeout(1500); t=time.time(); r=0
    while time.time()-t<SEC: r=g.evaluate(JS,[SEED,2500]); SEED+=1; g.wait_for_timeout(30)
    E=g.evaluate("MONKEY.errs"); print('%d pictures, %d runs, %d kinds of error'%(r[0],r[1],len(E)))
    for k,v in sorted(E.items(),key=lambda q:-q[1]['n']): print(' FAIL x%d'%v['n'],k[:700],'\n    in',v['where'][:300])
    print('ERR',errs[:4]); b.close(); sys.exit(1 if E or errs else 0)
