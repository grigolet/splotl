// What the player owns and earns: heroes, weapons, cores, enhancements, coins and XP. Also the two sets of equipment: "plan" is what you own and wear, "free" is for training and versus, where everything is open.
// Decided in docs/proposal.md. XP is never spent, it only opens things; coins buy them.
// Heroes come without a weapon of their own (round 29): each weapon stands in the shop from its own XP. Times and coins: docs/council/round29
const RANKS=[[0,'hero','rhea'],[100,'hero','oren'],[200,'hero','tali'],[300,'gun','facet'],[650,'gun','reed'],[1000,'gun','cinder'],[1350,'cores'],[2350,'hero','ilvara'],[2850,'gun','world'],[3350,'enh',1],[3850,'hero','nyra'],[4300,'gun','tide'],[4550,'gun','gale'],[4750,'mythic'],[5150,'hero','lumi'],[5600,'gun','lantern'],[6050,'gun','prism'],[6500,'enh',2],[7000,'enh',3],[7500,'hero','casimir'],[8000,'gun','loom'],[8600,'hero','aurel'],[9200,'gun','smoke'],[9800,'hero','vesna']];
const COST={gun:600,first:{facet:250,reed:200,cinder:450},myth:900,core:400,enh:[400,600,800]}, GIFTCORES=['tempo','volley','catalyst'], gunCost=id=>COST.first[id]||COST.gun;
const freshPlan=()=>({v:1,kept:[],r29:1,titles:{},worn:'',dress:{},skins:[],paid:{},step:0,xp:0,coins:0,heroes:['rhea'],guns:['day'],myth:[],cores:[],enh:{},cards:{},fams:{},story:{},best:{},chapter:0,done:{},run:null,news:[],tour:0});
// Whoever played before the slower way of round 29 keeps everything, also what was already open in the shop
function keepOld(q){ if(q.tour===undefined)q.tour=q.step>=5?1:0; if(q.r29)return q; const x=q.xp, k=q.kept=[]; if(x>=200)for(const r of RANKS)if(r[1]==='gun')k.push('gun'+r[2]); if(x>=300)k.push('cores'); if(x>=800)k.push('enh1'); if(x>=1800)k.push('mythic','enh2'); if(x>=4000)k.push('enh3'); q.r29=1; q.titles={}; q.worn=''; q.paid={}; return q; }
if(!save.plan||save.plan.v!==1)save.plan=freshPlan(); const P=keepOld(save.plan), inPlan=()=>save.realm==='plan', PLANLESS=location.search==='?menu'; // ?menu: the page the checks use, without progress
P.skins=P.skins||[]; if(P.worn&&typeof P.worn==='object'){ P.dress=P.worn; P.worn=''; } P.worn=P.worn||''; P.dress=P.dress||{}; // worn: the title (titles.js), dress: the outfits (skins.js)
if(!P.pal)P.pal='mara'; // the partner for the next chapter. A run that began without one keeps ''
if(PLANLESS||!save.realm)save.realm='free';
function enterRealm(r){ if(save.realm===r)return; const keep={team:save.team,guns:save.guns,cores:save.cores,view:save.view}, to=save.other||(r==='plan'?{team:[...P.heroes].slice(0,3),guns:{},cores:{},view:P.heroes[0]}:{team:[...STARTERS],guns:{},cores:{},view:'rhea'}); Object.assign(save,{realm:r,other:keep,team:to.team,guns:to.guns,cores:to.cores,view:to.view}); if(inPlan())armUp(); store(); }
// What is open: by XP, or kept from before. One line of RANKS: [XP, kind, which]
const isOpen=(k,v)=>k==='hero'?P.heroes.includes(v):P.kept.includes(k+(v??''))||P.xp>=gateXp(k,v), gateXp=(k,v)=>{ const r=RANKS.find(r=>r[1]===k&&r[2]===v); return r?r[0]:0; }, nextRank=()=>RANKS.find(r=>!isOpen(r[1],r[2]));
const owns=(kind,id)=>kind==='gun'?P.guns.includes(id):kind==='myth'?P.myth.includes(id):kind==='core'?P.cores.includes(id):(P.enh[id]||0);
// What somebody may use now: everything outside the plan
const mayHero=id=>!inPlan()||P.heroes.includes(id), mayGun=id=>!inPlan()||P.guns.includes(id), mayCore=id=>!inPlan()||P.cores.includes(id), mythOf=id=>inPlan()?P.myth.includes(id)?1:0:save.tmyth?1:0, enhOf=id=>inPlan()?P.enh[id]||0:save.tfull?3:undefined;
// The shop: [kind, id, price, XP it still waits for (0: open), owned]
const waitXp=(k,v)=>isOpen(k,v)?0:gateXp(k,v), GUNROW=()=>RANKS.filter(r=>r[1]==='gun').map(r=>r[2]);
function shopList(kind){ if(kind==='skin')return skinList(); if(kind==='gun')return ['day',...GUNROW()].map(w=>owns('gun',w)?['myth',w,COST.myth,waitXp('mythic'),owns('myth',w)]:['gun',w,gunCost(w),waitXp('gun',w),false]); if(kind==='core')return CORES.map(c=>['core',c.id,COST.core,waitXp('cores'),owns('core',c.id)]); return P.heroes.map(h=>{ const n=owns('enh',h),i=Math.min(2,n); return['enh',h,COST.enh[i],waitXp('enh',i+1),n>=3]; }); }
const mayBuy=([,,price,wait,own])=>own?'owned':wait?'rank':P.coins<price?'coins':'';
function buy(item){ if(mayBuy(item))return false; const[k,id,price]=item; P.coins-=price; if(k==='enh')P.enh[id]=(P.enh[id]||0)+1; else if(k==='skin'){ P.skins.push(id); wearSkin(baseId(id),id.slice(baseId(id).length+1)); } else P[k==='gun'?'guns':k==='myth'?'myth':'cores'].push(id); if(k==='gun'){ const at=inPlan()?save:save.other, h=at&&(at.team||[]).find(q=>P.heroes.includes(q)&&(at.guns||{})[q]==='pistol'); if(h)at.guns[h]=id; armUp(at); } store(); return true; }
// Pays once for something that was done. Returns {coins, xp, open: what the new XP opened}
function earn(coins,xp){ const shut=RANKS.filter(r=>!isOpen(r[1],r[2])); P.coins+=coins; P.xp+=xp; const open=shut.filter(r=>P.xp>=r[0]); for(const[,k,v]of open){ if(k==='hero')joinPlan(v); if(k==='cores'){ for(const c of GIFTCORES)if(!P.cores.includes(c))P.cores.push(c); dressCores(); } } store(); return{coins,xp,open}; }
// In the plan each weapon is there once, so only one hero can carry it (round 30). Whoever has none carries the pistol. A new weapon goes to the first hero of the team with a pistol
function armUp(at=inPlan()?save:save.other){ if(!at)return; const G=at.guns=at.guns||{},held=new Set(),L=[...(at.team||[]).filter(h=>P.heroes.includes(h)),...P.heroes.filter(h=>!(at.team||[]).includes(h))];
  for(const h of L){ const w=G[h]; if(w&&w!=='pistol'&&P.guns.includes(w)&&!held.has(w))held.add(w); else G[h]=w==='pistol'?w:null; }
  for(const h of L)if(!G[h]){ const own=P.guns.find(w=>!held.has(w))||'pistol'; G[h]=own; held.add(own); } }
const holder=w=>w==='pistol'?null:P.heroes.find(h=>save.guns[h]===w);
function giveGun(id,w){ if(inPlan()){ const h=holder(w); if(h&&h!==id)save.guns[h]=save.guns[id]||'pistol'; } save.guns[id]=w; if(inPlan())armUp(); store(); }
function joinPlan(id){ if(!P.heroes.includes(id))P.heroes.push(id); const at=inPlan()?save:save.other; if(at){ const T=at.team; if(T&&T.length<3&&!T.includes(id))T.push(id); armUp(at); } if(P.cores.length>1)dressCores(); }
// The first cores: each of the first three gets four of one and two of another set, nothing is overwritten
function dressCores(){ const at=inPlan()?save:save.other||save; if(!at.cores)at.cores={}; const D={rhea:['tempo','volley'],oren:['volley','catalyst'],tali:['catalyst','tempo']}; for(const h of P.heroes)if(!at.cores[h])at.cores[h]=D[h]||(HEROES[h].role==='DPS'?['tempo','volley']:['volley','catalyst']); }
// Who skips the opening begins with what the rest of it would have paid; those two stages do not pay a first time again
const starter=()=>{ for(const o of OPENING)if(o.stage&&!P.story[o.stage]&&!P.paid[o.stage]){ P.paid[o.stage]=1; P.coins+=100; } P.step=OPENING.length; P.xp=Math.max(P.xp,200); for(const h of STARTERS)joinPlan(h); store(); };
/* ---------- the opening: one hero, then two, then three ---------- */
const OPENING=[{name:'First steps',school:['move','oren']},{name:'The Silent Quay',stage:'quay',xp:100,team:1},{name:'Oren',school:['oren','tali']},{name:'The Lantern Causeway',stage:'causeway',xp:100,team:2},{name:'Tali',school:['tali',null]}];
const SOLO={1:g=>{ change('foehp',v=>v*.42); change('hurt',v=>v*.6); },2:g=>{ change('foehp',v=>v*.62); change('hurt',v=>v*.75); }}; // the story stages are made for three
/* ---------- copying the progress to another device ---------- */
const packSave=lean=>btoa(unescape(encodeURIComponent(JSON.stringify({plan:lean?{...P,runs:undefined}:P,team:inPlan()?{team:save.team,guns:save.guns,cores:save.cores,view:save.view}:save.other,name:save.name,found:save.found}))));
function unpackSave(s){ let o; try{ o=JSON.parse(decodeURIComponent(escape(atob(s.trim())))); }catch{ return false; } const q=o&&o.plan; if(!q||q.v!==1||!Array.isArray(q.heroes)||!q.heroes.every(h=>HEROES[h])||!Number.isFinite(q.xp)||!Number.isFinite(q.coins))return false; save.plan={...freshPlan(),...keepOld(q),...P.runs&&!q.runs?{runs:P.runs}:{}}; save.realm='plan'; Object.assign(save,o.team||{}); if(o.name)save.name=String(o.name).slice(0,12); if(Array.isArray(o.found))save.found=o.found.filter(x=>typeof x==='string').slice(0,300); armUp(save); store(); return true; }
armUp(); // saves from before round 30, where several heroes shared one weapon
