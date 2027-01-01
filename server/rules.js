// Loads the rules of the game, the very same files the browser uses, into a closed box without screen or sound.
'use strict';
const vm=require('vm'), fs=require('fs'), path=require('path');
const FILES=['data','looks','art','sound','core','shots','bosses','stun','boss-crab','combat','weapons','mythic','marks','skills','crown','pal','player','game','bases','duel'];
module.exports=root=>{ const nothing=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:nothing,apply:()=>nothing,construct:()=>nothing,set:()=>true});
  const box={console,performance,matchMedia:()=>({matches:false}),document:nothing,localStorage:{},Image:function(){return nothing;},addEventListener(){},window:{},Path2D:function(){return nothing;}}; vm.createContext(box);
  const page=fs.readFileSync(path.join(root,'index.html'),'utf8'), extra=[...page.matchAll(/src="([\w-]+)\.js"/g)].map(m=>m[1]).filter(n=>/^(heroes|starters|net-rules)/.test(n)); // further rule files
  for(const f of [...FILES.slice(0,-2),...extra,'bases','duel'])vm.runInContext(fs.readFileSync(path.join(root,f+'.js'),'utf8'),box,{filename:f+'.js'});
  vm.runInContext('sim=true; state="play"; globalThis.api={newMatch,stepMatch,snapMatch,freshInput,fillSix,brawlBots,BRAWL,HEROES,WEAPONS,PVP,DT};',box); return box.api; };
