// What the player owns and earns: heroes, weapons, cores, enhancements, coins and XP. Also the two sets of equipment: "plan" is what you own and wear, "free" is for training and versus, where everything is open.
// Decided in docs/proposal.md. XP is never spent, it only opens things; coins buy them.
const RANKS=[[0,'hero','rhea'],[100,'hero','oren'],[200,'hero','tali'],[300,'cores'],[500,'hero','ilvara'],[800,'enh',1],[1200,'hero','nyra'],[1800,'mythic'],[2700,'hero','lumi'],[4000,'enh',3]];
const COST={gun:250,myth:1000,core:150,enh:[150,300,500]}, GIFTCORES=['tempo','volley','catalyst'], ENHRANK=[6,8,10]; // the rank from which enhancement 1, 2 and 3 can be bought
const freshPlan=()=>({v:1,step:0,xp:0,coins:0,heroes:['rhea'],guns:['day'],myth:[],cores:[],enh:{},cards:{},fams:{},story:{},best:{},chapter:0,done:{},run:null,news:[]});
if(!save.plan||save.plan.v!==1)save.plan=freshPlan(); const P=save.plan, inPlan=()=>save.realm==='plan', PLANLESS=location.search==='?menu'; // ?menu: the page the checks use, without progress
if(PLANLESS||!save.realm)save.realm='free';
function enterRealm(r){ if(save.realm===r)return; const keep={team:save.team,guns:save.guns,cores:save.cores,view:save.view}, to=save.other||(r==='plan'?{team:[...P.heroes].slice(0,3),guns:{},cores:{},view:P.heroes[0]}:{team:[...STARTERS],guns:{},cores:{},view:'rhea'}); Object.assign(save,{realm:r,other:keep,team:to.team,guns:to.guns,cores:to.cores,view:to.view}); store(); }
const rankNow=(xp=P.xp)=>RANKS.filter(r=>xp>=r[0]).length, opened=k=>RANKS.some((r,i)=>r[1]===k&&i<rankNow());
const owns=(kind,id)=>kind==='gun'?P.guns.includes(id):kind==='myth'?P.myth.includes(id):kind==='core'?P.cores.includes(id):(P.enh[id]||0);
// What somebody may use now: everything outside the plan
const mayHero=id=>!inPlan()||P.heroes.includes(id), mayGun=id=>!inPlan()||P.guns.includes(id), mayCore=id=>!inPlan()||P.cores.includes(id), mythOf=id=>inPlan()?P.myth.includes(id)?1:0:save.tmyth?1:0, enhOf=id=>inPlan()?P.enh[id]||0:save.tfull?3:undefined;
// The shop: [kind, id, price, rank from which it is open, owned]
function shopList(kind){ if(kind==='gun')return WEAPONS.map(w=>owns('gun',w.id)?['myth',w.id,COST.myth,8,owns('myth',w.id)]:['gun',w.id,COST.gun,3,false]); if(kind==='core')return CORES.map(c=>['core',c.id,COST.core,4,owns('core',c.id)]); return P.heroes.map(h=>{ const n=owns('enh',h); return['enh',h,COST.enh[Math.min(2,n)],ENHRANK[Math.min(2,n)],n>=3]; }); }
const mayBuy=([,,price,rank,own])=>own?'owned':rankNow()<rank?'rank':P.coins<price?'coins':'';
function buy(item){ if(mayBuy(item))return false; const[k,id,price]=item; P.coins-=price; if(k==='enh')P.enh[id]=(P.enh[id]||0)+1; else P[k==='gun'?'guns':k==='myth'?'myth':'cores'].push(id); store(); return true; }
// Pays once for something that was done. Returns {coins, xp, open: what the new XP opened}
function earn(coins,xp){ const was=rankNow(); P.coins+=coins; P.xp+=xp; const open=RANKS.slice(was,rankNow()); for(const[,k,v]of open){ if(k==='hero'){ joinPlan(v); } if(k==='cores'){ for(const c of GIFTCORES)if(!P.cores.includes(c))P.cores.push(c); dressCores(); } } store(); return{coins,xp,open}; }
function joinPlan(id){ if(!P.heroes.includes(id))P.heroes.push(id); const s=HEROES[id].sig; if(!P.guns.includes(s))P.guns.push(s); const T=inPlan()?save.team:save.other?save.other.team:null; if(T&&T.length<3&&!T.includes(id))T.push(id); if(P.cores.length>1)dressCores(); }
// The first cores: each of the first three gets four of one and two of another set, nothing is overwritten
function dressCores(){ const at=inPlan()?save:save.other||save; if(!at.cores)at.cores={}; const D={rhea:['tempo','volley'],oren:['volley','catalyst'],tali:['catalyst','tempo']}; for(const h of P.heroes)if(!at.cores[h])at.cores[h]=D[h]||(HEROES[h].role==='DPS'?['tempo','volley']:['volley','catalyst']); }
const starter=()=>{ Object.assign(P,{step:OPENING.length}); P.xp=Math.max(P.xp,200); for(const h of STARTERS)joinPlan(h); P.coins+=200; store(); }; // who skips the opening begins with the same
/* ---------- the opening: one hero, then two, then three ---------- */
const OPENING=[{name:'First steps',school:['move','oren']},{name:'The Silent Quay',stage:'quay',xp:100,team:1},{name:'Oren',school:['oren','tali']},{name:'The Lantern Causeway',stage:'causeway',xp:100,team:2},{name:'Tali',school:['tali',null]}];
const SOLO={1:g=>{ change('foehp',v=>v*.42); change('hurt',v=>v*.6); },2:g=>{ change('foehp',v=>v*.62); change('hurt',v=>v*.75); }}; // the story stages are made for three
/* ---------- copying the progress to another device ---------- */
const packSave=()=>btoa(unescape(encodeURIComponent(JSON.stringify({plan:P,team:inPlan()?{team:save.team,guns:save.guns,cores:save.cores,view:save.view}:save.other,name:save.name}))));
function unpackSave(s){ let o; try{ o=JSON.parse(decodeURIComponent(escape(atob(s.trim())))); }catch{ return false; } const q=o&&o.plan; if(!q||q.v!==1||!Array.isArray(q.heroes)||!q.heroes.every(h=>HEROES[h])||!Number.isFinite(q.xp)||!Number.isFinite(q.coins))return false; save.plan={...freshPlan(),...q}; save.realm='plan'; Object.assign(save,o.team||{}); if(o.name)save.name=String(o.name).slice(0,12); store(); return true; }
