// The first page: a film of the heroes in battle behind the name of the game (art-source/title40). It is shown at every start; Play leads on to the harbour, for a new player into the introduction.
const TITLE_FILM='dawn'; let hail=false;
const reelStill=()=>{ const c=navigator.connection; return !!(c&&c.saveData)||matchMedia('(prefers-reduced-motion:reduce)').matches; };
function reelStop(){ const v=$('reel'); if(!v)return; const end=()=>{ v.pause(); v.removeAttribute('src'); v.load(); v.remove(); }; if(v.muted||v.paused)return end();   // gives its memory back
  v.id=''; v.style.display='none'; let n=6; const t=setInterval(()=>{ if(--n>0)v.volume*=.6; else{ clearInterval(t); end(); } },45); }   // its sound fades out
// Browsers allow no sound before the first tap, so the film starts silent. The button plays it from the beginning with sound; the choice is kept, and next time the first tap beside the buttons is enough
const reelLoud=()=>{ const v=$('reel'); return !!v&&!v.muted&&!v.paused; };
function reelMark(){ const b=$('reelsound'), v=$('reel'); if(b&&v)b.setAttribute('aria-pressed',!v.muted); }
function reelSound(on){ const v=$('reel'); if(!v)return; if(!on){ v.muted=true; return reelMark(); } if(!v.getAttribute('src'))v.src=`title/${v.reel}.mp4`; v.muted=false; v.volume=clamp(curve(volume('music'))*1.9,.15,1); v.currentTime=0; reelMark(); v.play().catch(()=>reelHush(v)); }
function reelHush(v){ v.muted=true; reelMark(); v.play().catch(()=>0); }   // the browser said no: silent as before
function reelBtn(){ const b=el('button','reelsound'); b.id='reelsound'; b.setAttribute('aria-label','Film sound'); b.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 5h3l4-4v14l-4-4H1z"/><path class="on" d="M10 5h2v6h-2zM13 3h2v10h-2z"/><path class="off" d="M10 6l1-1 4 4-1 1zM14 5l1 1-4 4-1-1z"/></svg>'; b.onclick=()=>{ const on=$('reel').muted; save.reelsound=on; store(); reelSound(on); }; return b; }
$('title').addEventListener('click',e=>{ const v=$('reel'); if(save.reelsound&&v&&v.muted&&!e.target.closest('button'))reelSound(true); });
function reel(id){ const o=$('reel'); if(o&&o.reel===id)return o; reelStop(); const v=el('video'); v.id='reel'; v.reel=id; v.poster=`title/${id}.webp`; Object.assign(v,{muted:true,loop:true,playsInline:true,autoplay:!reelStill()&&!LOAD.on,preload:reelStill()?'none':'auto',tabIndex:-1}); v.setAttribute('muted',''); v.setAttribute('playsinline',''); v.setAttribute('aria-hidden','true'); v.disablePictureInPicture=true;
  if(!reelStill()){ v.src=`title/${id}.mp4`; v.addEventListener('canplay',()=>{ if(!LOAD.on)reelGo(); },{once:true}); } return v; }
// Behind the loading cover the film waits on its first picture (boot.js lets it go)
function reelGo(){ const v=$('reel'); if(!v||reelStill())return; if(save.reelsound&&v.muted)reelSound(true); else if(v.paused)v.play().catch(()=>0); }
function road(){ const o=OPENING[P.step];
  fill('title',reel(TITLE_FILM),el('div','',logo(),o?el('p','roadname',o.name):'',el('div','row',btn('newgame','play',!o?'Play':P.step?'Continue':'Start',o?openingGo:goHome,'big'),btn('roadopt','options','',options),reelBtn()),el('p','vertag','Version '+VERSION),o?el('div','row',btn('skipall','','Skip intro',()=>{ starter(); goHome(); })):'')); reelMark(); }
document.addEventListener('visibilitychange',()=>{ const v=$('reel'); if(v&&!reelStill()&&!LOAD.on){ if(document.hidden)v.pause(); else v.play().catch(()=>0); } });
