// What a hero does better with a certain weapon is not written anywhere (round 35). Whoever wins with the two together finds it out, and from then on it stands on the page of the hero.
const FOUNDTEXT=(id,w)=>{ const L=[],t=(HEROES[id].trained||[]).includes(w.cls)&&!w.key; if(t)L.push(`With ${w.cls} weapons: +${pc(TRAINED)} [DMG].`); if(w.sign&&w.sign.by===id)L.push(`With ${w.name}: ${w.sign.text}`); return L; };
const foundOf=id=>(save.found||[]).filter(q=>q.startsWith(id+':')).map(q=>q.slice(id.length+1)), knowsPair=(id,gun)=>(save.found||[]).includes(id+':'+gun);
// After a fight that was won: [hero, weapon, texts] of everything new
function findPairs(team){ const out=[]; for(const m of team){ const w=m.w; if(w.key||knowsPair(m.id,w.id))continue; const L=FOUNDTEXT(m.id,w); if(!L.length)continue; const old=foundOf(m.id).flatMap(g_=>FOUNDTEXT(m.id,anyGun(g_))), fresh=L.filter(x=>!old.includes(x)); (save.found=save.found||[]).push(m.id+':'+w.id); if(fresh.length)out.push([m.id,w.id,fresh]); } if(out.length||team.length)store(); return out; }
const foundLines=id=>[...new Set(foundOf(id).flatMap(g_=>FOUNDTEXT(id,anyGun(g_))))];
// On the page after a fight that was won
function foundNews(L){ const old=document.getElementById('foundnews'); if(old)old.remove(); if(!L.length)return; const d=el('div','foundnews',...L.map(([h,w,T])=>seen(el('div','foundone',faceOf(h,52),armPic(w,120,48),el('div','',el('b','','Found out'),...T.map(t=>el('p','',...rich(t))))),'hero',h))); d.id='foundnews'; $('fates').before(d); requestAnimationFrame(paintPics); }
