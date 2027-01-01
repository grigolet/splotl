// Finds the health of every stage of the Expedition (LIFE in chapters.js): a robot that knows the rules plays each stage with the teams, cards and gear of a player at that point, until it wins as often at the first try as GOAL says.
//   node checks/tune.js solve 3456 [fights per stage and round, 30] [rounds, 3] > out.json     node checks/tune.js write out.json
//   node checks/tune.js cards [fights, 40]: well chosen cards against random ones     node checks/tune.js measure 123456 [fights, 40]
// The fights run through simrun.js: on a borrowed computer if one is there, else on two cores here.
'use strict';
const fs=require('fs'),path=require('path'),{run}=require('./simrun.js'),[,,what,arg,a3,a4]=process.argv;
// What the team has: gear -2: no cores, two pistols. -1: no cores. 0: cores. 1, 2: fifth talents too. myth: how many carry a Mythic weapon, enh: enhancements of each. Round 53: chapters 4 to 6 expect what the best player has (a recording: chapter 4, stage 14 in 37 s; the robot with that gear needs 35), the first Mythic weapon alone is most of it
const GEAR=[{gear:-2},{gear:-1},{gear:0,myth:1,enh:1},{gear:0,myth:1,enh:3},{gear:1,myth:3,enh:3},{gear:2,myth:3,enh:3}];
// Round 53: a real player with full gear and two whole families never failed in chapter 4, so the goals fell and the robot picks cards like that player (pick 2).
// Wins at the first try with well chosen cards: first stage, last stage before the boss, boss. Hard stages: a fifth less
const GOAL=[[.96,.88,.84],[.93,.7,.62],[.8,.42,.3],[.62,.25,.15],[.5,.17,.1],[.42,.12,.05]], size=c=>c?20:10;
const goal=(c,i)=>{ const n=size(c),[a,b,z]=GOAL[c]; return i===n-1?z:(a+(b-a)*(i/(n-2))**1.1)*((c?[6,13]:[5]).includes(i)?.8:1); };
// How the robot plays: [care, fire, does it know the rules]
const SKILL=[[.6,.6,0],[.85,.8,1],[.92,.92,1],[.95,1,1],[.95,1,1],[.95,1,1]];
const EARLY=[['rhea oren tali','brass','dash'],['rhea oren tali','powder','swap'],['rhea oren tali','shard','skill']], LATE=[...EARLY,['ilvara oren tali','powder','skill'],['rhea ilvara oren','salt','dash'],['ilvara tali oren','crown','skill']];
const job=(c,i,k,seed,f=1,pick=2)=>{ const L=c<2?EARLY:LATE,j=k%L.length; return{k:'stage',c,i,s:seed,j,squad:L[j],f,brain:SKILL[c],pick,...GEAR[c]}; };
const all=cs=>cs.flatMap(c=>Array.from({length:size(c)},(_,i)=>[c,i])), chapters=(arg||'3456').split('').map(q=>q-1), WALK=8; // WALK: seconds of a stage that do not depend on the health
const say=(...a)=>console.error(...a), rate=(R,t=60)=>R.filter(r=>r[0]&&r[1]<t).length/R.length;
async function solve(){ const n=+a3||30,S=all(chapters).map(([c,i])=>({c,i,f:1,past:[],won:0})); let rounds=+a4||3;
  for(let r=0;r<rounds;r++){ const R=await run(S.flatMap(q=>Array.from({length:n},(_,k)=>job(q.c,q.i,k+r,500+r*n+k,q.f)))); S.forEach((q,m)=>{ const got=R.slice(m*n,m*n+n),w=goal(q.c,q.i); q.past.push(got.map(([d,t])=>d?Math.max(.1,(t-WALK)/q.f):999)); const L=q.past.slice(-2).flat().sort((a,b)=>a-b),z=L[Math.min(L.length-1,Math.max(0,w*L.length-.5))|0]; q.won=rate(got); q.was=q.f; q.f=Math.min(q.f*2.5,Math.max(q.f*.4,z<900?(60-WALK)/z:q.f*.75)); }); say(`round ${r+1}: ${(run.ms/1000).toFixed(0)} s, off by ${(S.reduce((s,q)=>s+Math.abs(q.won-goal(q.c,q.i)),0)/S.length).toFixed(3)} on average`); }
  for(const q of S)say(`${q.c+1}-${q.i+1} x${q.f.toFixed(2)} won ${q.won.toFixed(2)} goal ${goal(q.c,q.i).toFixed(2)}`); console.log(JSON.stringify(S.map(q=>[q.c,q.i,q.f]))); }
function write(file){ const p=path.join(__dirname,'../prototype/chapters.js'),s=fs.readFileSync(p,'utf8'),a=s.indexOf('const LIFE=['),b=s.indexOf('];',a),rows=JSON.parse(s.slice(a+11,b+1)); for(const[c,i,f]of JSON.parse(fs.readFileSync(file)))rows[c][i]=Math.round(rows[c][i]*f*10)/10; fs.writeFileSync(p,s.slice(0,a)+'const LIFE=[\n'+rows.map(q=>'    ['+q.join(',')+']').join(',\n')+s.slice(b)); }
async function table(picks,n,cs){ const S=all(cs).filter(([c,i])=>(c?[0,6,9,13,16,18,19]:[0,4,5,8,9]).includes(i)),J=[]; for(const[c,i]of S)for(const p of picks)for(let k=0;k<n;k++)J.push(job(c,i,k,9000+k,1,p)); const R=await run(J); S.forEach(([c,i],m)=>say(`${c+1}-${i+1}`.padEnd(6),picks.map((p,v)=>{ const at=(m*picks.length+v)*n; return rate(R.slice(at,at+n)).toFixed(2); }).join('  '),' goal',goal(c,i).toFixed(2))); }
(async()=>{ if(what==='write')return write(arg); if(what==='solve')await solve(); else if(what==='cards')await table([2,0],+arg||40,[1,2,3,4,5]); else await table([2],+a3||40,chapters); process.exit(); })();
