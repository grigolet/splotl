// The first page: a film of the heroes in battle behind the name of the game (art-source/title40). It is shown at every start; Play leads on to the harbour, for a new player into the introduction.
const TITLE_FILM='dawn'; let hail=false;
const reelStill=()=>{ const c=navigator.connection; return !!(c&&c.saveData)||matchMedia('(prefers-reduced-motion:reduce)').matches; };
function reelStop(){ const v=$('reel'); if(!v)return; v.pause(); v.removeAttribute('src'); v.load(); v.remove(); }   // gives its memory back
function reel(id){ const o=$('reel'); if(o&&o.reel===id)return o; reelStop(); const v=el('video'); v.id='reel'; v.reel=id; v.poster=`title/${id}.webp`; Object.assign(v,{muted:true,loop:true,playsInline:true,autoplay:!reelStill(),preload:reelStill()?'none':'auto',tabIndex:-1}); v.setAttribute('muted',''); v.setAttribute('playsinline',''); v.setAttribute('aria-hidden','true'); v.disablePictureInPicture=true;
  if(!reelStill()){ v.src=`title/${id}.mp4`; v.addEventListener('canplay',()=>v.play().catch(()=>0),{once:true}); } return v; }
function road(){ const o=OPENING[P.step];
  return fill('title',reel(TITLE_FILM),el('div','',logo(),o?el('p','roadname',o.name):'',el('div','row',btn('newgame','play',!o?'Play':P.step?'Continue':'Start',o?openingGo:goHome,'big'),btn('roadopt','options','',options)),o?el('div','row',btn('skipall','','Skip intro',()=>{ starter(); goHome(); })):'')); }
document.addEventListener('visibilitychange',()=>{ const v=$('reel'); if(v&&!reelStill()){ if(document.hidden)v.pause(); else v.play().catch(()=>0); } });
