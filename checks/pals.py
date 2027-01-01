"""The rules of the four partners of round 50 (pals.js), card by card. PORT: running server. How strong they are: partners.py"""
import os,sys
from playwright.sync_api import sync_playwright
T="""()=>{ const out=[]; let n=0; sim=true; const eq=(k,v,w)=>{ n++; if(!(typeof w==='number'?Math.abs(v-w)<1e-6:v===w))out.push(k+': '+v+', expected '+w); };
 const team=[['rhea','day'],['oren','facet'],['tali','reed']], init=(ids,t=team)=>{ newStage('x201',null,{team:t,mods:[cardMods(ids)]}); g.ready=0; for(let i=0;i<260;i++)update(DT); g.p.inv=99; g.b.x=g.p.x+30; g.b.hp=g.b.max=1e7; g.foes=[]; for(const m of g.team){ m.en=0; m.cd=0; } return g.pal; };
 const amount=(k,o={})=>total(against(me(),me().w,o),k), D=k=>PARTNERS[k].num, of=k=>CARDS.filter(c=>c.craft===PARTNERS[k].family).map(c=>c.id), step=(b,t)=>{ for(let i=0;i<t/DT;i++)stepPal2(b,DT); };
 const R=Math.random; try{
 for(const k in PARTNERS){ eq(k+' cards',of(k).length,7); eq(k+' only with them',cardPool(team,k).filter(c=>FAMILIES[c.craft].pal).every(c=>FAMILIES[c.craft].pal===k),true); eq(k+' in every offer',Array.from({length:20},(_,i)=>drawCards([],team,3,i,k)).every(L=>L.some(id=>FAMILIES[CARD_BY_ID[id].craft].pal===k)),true); }
 // Anselm
 let b=init(['warm','signals']); g.p.x=b.lights[0].x; step(b,.05); eq('in the light',b.inside,1); eq('light 2',amount('dmg'),D('anselm').dmg); eq('signals',!!(g.mk.wound&&g.mk.crystal&&g.mk.haunt),true); me().hp=10; step(b,1.02); eq('warm',Math.round(me().hp),10+D('anselm').heal); g.p.x=b.lights[0].x+300; step(b,.05); eq('outside',amount('dmg'),0);
 eq('one light',b.lights.length,1); const was=b.lights[0].x; step(b,8); eq('it moves',b.lights[0].x!==was,true);
 b=init(['restless','stepin']); me().cd=9; g.p.x=b.lights[0].x; step(b,.05); eq('energy',g.team.every(m=>m.en===D('anselm').en),true); eq('restless',amount('dmg'),D('anselm').dmg+D('anselm').step); eq('stepin',me().cd,9-D('anselm').cut);
 b=init(['lens']); g.p.x=b.lights[0].x; step(b,.05); eq('lens',amount('cr'),D('anselm').cr); eq('lens crit dmg',amount('cd'),D('anselm').cdmg);
 b=init(['farlight']); g.p.x=b.lights[0].x; step(b,.05); eq('farlight',amount('long'),D('anselm').fdmg); g.p.x+=400; step(b,.05); eq('farlight, dark',amount('long'),0);
 b=init(['watch']); g.p.x=b.lights[0].x; step(b,.05); hook('swap',g.team[1],me(),false); eq('watch',amount('dmg'),D('anselm').guard);
 b=init(of('anselm')); step(b,9); eq('two lights',b.lights.length,2); eq('button',palReady(),true); usePal(); eq('it follows',b.on,D('anselm').time); g.p.x=g.lo+80; step(b,.05); eq('lit everywhere',b.inside,1); g.b.x=g.p.x+100; eq('vulnerable',amount('vul'),D('anselm').vul+(g.mk.wound?g.mk.wound.n*MARKS.wound.vul:0));
 // Odile
 b=init(['pledge','auction']); b.tokens=1; b.wait=D('odile').every; g.p.inv=0; hurt(10,0); eq('a hit',b.tokens,2); g.p.inv=0; g.p.ko=0; raiseVeil(me()); hurt(10,0); eq('a blocked hit',b.tokens,3); eq('token 2',amount('atk',{shot:1})-amount('atk'),3*D('odile').dmg); const h0=me().hp; hook('skill',me()); eq('pledge',b.tokens,5); for(const q of g.late.splice(0))q.fn(); eq('pledge costs',me().hp,h0-D('odile').hp); b.tokens=0; b.wait=.5; step(b,.6); eq('time',b.tokens,1); for(let i=0;i<20;i++)b.get(); eq('six at most',b.tokens,6);
 b=init(['interest']); step(b,.02); me().hp-=25; step(b,.02); eq('interest',amount('close'),2*D('odile').pdmg); me().hp-=5; step(b,.02); eq('interest, the rest counts',amount('close'),3*D('odile').pdmg); me().hp+=9; step(b,.02); eq('interest, healing',amount('close'),3*D('odile').pdmg); me().hp-=90; step(b,.02); eq('interest, at most',amount('close'),D('odile').pays*D('odile').pdmg);
 b=init(['umbrella']); b.tokens=5; g.p.inv=0; const h1=me().hp; hurt(20,0); eq('insured',me().hp,h1); eq('it costs',b.tokens,3);
 b=init(['stamp']); b.tokens=0; Math.random=()=>0; b.get(); Math.random=R; eq('stamp',b.tokens,2); b=init(['half']); b.tokens=0; me().hp=me().max*.6; eq('half',amount('dmg'),D('odile').hdmg);
 b=init(['toss']); b.tokens=0; Math.random=()=>0; hook('skill',me()); eq('toss won',amount('dmg'),D('odile').tdmg); b=init(['toss']); b.tokens=0; Math.random=()=>.99; hook('skill',me()); Math.random=R; eq('toss lost',b.tokens,2); b=init(['auction']); b.tokens=4; eq('auction',amount('dmg',{ult:1}),4*D('odile').ult); eq('auction, other hits',amount('dmg'),0);
 b=init(of('odile')); b.tokens=0; eq('nothing to sell',palReady(),false); b.tokens=10; eq('token crit',amount('cr'),10*D('odile').cr); const s1=g.score; usePal(); eq('sold',b.tokens,0); eq('sold for something',g.score>s1,true);
 // a blow while Casimir is on credit also counts, and the pledge becomes debt
 b=init(['pledge'],[['casimir','cinder'],['oren','facet'],['tali','reed']]); b.tokens=0; useSkill(); for(const q of g.late.splice(0))q.fn(); eq('pledge on credit',g.owe,D('odile').hp); eq('and no blood',me().hp,me().max); b=init(['interest'],[['casimir','cinder'],['oren','facet'],['tali','reed']]); step(b,.02); g.credit=5; writeDebt(20); step(b,.02); eq('interest on credit',amount('close'),2*D('odile').pdmg);
 // Tobias
 b=init(['spring','overtime']); for(let i=0;i<10;i++)hook('skill',me()); eq('wound 8 times',amount('dmg'),8*D('tobias').dmg); { const S0=()=>{ for(const q of g.late.splice(0))q.fn(); }; b=init(['spring']); S0(); const a=g.score; hook('skill',me()); S0(); eq('spring, first',g.score,a); hook('skill',g.team[1]); S0(); eq('spring, somebody else',g.score,a); hook('skill',me()); S0(); eq('spring, second',g.score>a,true); }
 b=init(['overtime'],[['oren','facet'],['rhea','day'],['tali','reed']]); useSkill(); for(const q of g.late.splice(0))q.fn(); eq('overtime',Math.abs(g.glass-N.pane.dur*(1+D('tobias').more))<.01,true); eq('the ring too',Math.abs(g.mx.glass-g.glass)<.01,true);
 b=init(['oiled']); for(const m of g.team)m.cd=5; hook('stride',me()); eq('oiled',g.team.every(m=>Math.abs(m.cd-5+D('tobias').oil)<1e-9),true);
 b=init(['spare']); me().cd=10; Math.random=()=>0; hook('skill',me()); Math.random=R; for(const q of g.late.splice(0))q.fn(); eq('spare',me().cd,5);
 b=init(['instep']); g.team[1].cardCast=(g.stage.used??g.t); me().cd=9; hook('swap',g.team[1],me(),false); eq('in step',me().cd,5); eq('in step dmg',amount('dmg'),D('tobias').sdmg);
 b=init(['patience']); me().cardCast=-20; hook('skill',me()); eq('patience',amount('dmg',{skill:1}),D('tobias').pat); eq('patience, shots',amount('dmg'),0); g.t+=4; g.stage.used=(g.stage.used||0)+4; hook('skill',me()); eq('no patience',amount('dmg',{skill:1}),0);
 b=init(['minute']); eq('early',amount('dmg'),0); g.stage.used=41; eq('last minute',amount('dmg'),D('tobias').ldmg);
 b=init(of('tobias')); usePal(); eq('time stands',asleep(),true); me().cd=10; const e=g.b,x0=e.state+e.t; for(let i=0;i<60;i++)update(DT); eq('skills run',me().cd<10-60*DT*3.5,true); damage(1,g.b.x,g.b.y,'help',null,me().id); for(let i=0;i<360;i++)update(DT); eq('time goes on',asleep(),false);
 // Wren
 b=init(['letters','heavy']); hook('swap',g.team[1],me(),false); eq('a parcel',b.parcels.length,1); b.parcels[0].x=g.p.x; b.parcels[0].y=g.p.y-10; g.team[1].cd=9; me().ammo=0; step(b,.05); eq('opened',b.parcels.length,0); eq('post 2',amount('dmg'),D('wren').dmg); eq('letters',g.team[1].cd,9-D('wren').cut); eq('heavy',me().guard,D('wren').guard); eq('full',me().ammo,magOf(me()));
 b=init(['stamps']); hook('swap',g.team[2],me(),false); b.parcels[0].x=g.p.x; b.parcels[0].y=g.p.y-10; step(b,.05); eq('stamps',g.mk.wound&&g.mk.wound.n,D('wren').marks);
 b=init(['sender']); hook('swap',g.team[2],me(),false); b.parcels[0].x=g.p.x+600; b.parcels[0].t=.1; const s2=g.score; step(b,.2); for(const q of g.late.splice(0))q.fn(); eq('sender',g.score>s2,true);
 b=init(['express']); me().cardLeft=-99; hook('swap',g.team[1],me(),false); eq('express',amount('dmg'),D('wren').ex); b=init(['express']); me().cardLeft=(g.stage.used??g.t)-1; hook('swap',g.team[1],me(),false); eq('express needs rest',amount('dmg'),0);
 b=init(['round']); hook('swap',g.team[0],g.team[1],false); eq('two of three',amount('dmg'),0); hook('swap',g.team[1],g.team[2],false); eq('round trip',amount('dmg'),D('wren').rdmg);
 b=init(['tail']); b.open({x:0,y:0}); { const F=()=>{ for(const q of g.late.splice(0))q.fn(); }; F(); const a=g.score; hook('burst',g.b,me().id,4,1000,kit(me())); F(); eq('tail',Math.round(g.score-a),1000*D('wren').tail); F(); eq('tail, only once',Math.round(g.score-a),1000*D('wren').tail); } b=init(of('wren')); usePal(); eq('four parcels',b.parcels.length,4);
 // the words
 for(const c of CARDS.slice(MAINCARDS))if(/undefined|NaN/.test(c.text))out.push('text of '+c.id); for(const k in FAMILIES)if(/undefined|NaN/.test(JSON.stringify(FAMILIES[k])))out.push('text of '+k);
 const names=CREW.map(id=>HEROES[id].name); for(const k in PARTNERS)if(k!=='mara')for(const id of of(k))if(names.some(q=>CARD_BY_ID[id].text.includes(q)))out.push(id+' names a hero');
 }finally{ Math.random=R; sim=false; } return [n,out]; }"""
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(); E=[]; g.on('pageerror',lambda e:E.append(str(e)[:300])); g.goto('http://127.0.0.1:%s/?menu'%os.environ.get('PORT','8931')); g.wait_for_function('ART.ready'); n,out=g.evaluate(T); print(n,'rules looked at'); [print('FAIL',o) for o in out+E]; b.close(); sys.exit(1 if out or E else 0)
