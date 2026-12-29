// Outfits (round 33). Bought with coins, only for the eye. An outfit has its own painting and film (img/full-, img/live-, film/<hero>-<outfit>); the small figure of the fight is dyed here, pixel by pixel.
// dye: gets red, green, blue and returns the new colour, or nothing for what stays
const SKINS={ ilvara:[ {id:'',name:'Crimson',col:'#a3152c'},
  {id:'emerald',name:'Emerald',col:'#0f7a4a',price:800,dye:(r,g,b)=>r>28&&r<178&&b>=g*.95&&r>g*2.1?[r*.1,r*.74,r*.42]:null} ] };
const skinsOf=id=>SKINS[id]||[], ownsSkin=(id,s)=>!s||P.skins.includes(id+'-'+s), wornSkin=id=>{ const s=P.dress[id]; return s&&ownsSkin(id,s)&&skinsOf(id).some(q=>q.id===s)?s:''; };
const lookId=id=>{ const s=wornSkin(id); return s?id+'-'+s:id; }, baseId=k=>k.split('-')[0];
function wearSkin(id,s){ P.dress[id]=s; store(); dressUp(); }
// The sheets as they were drawn are kept, and every outfit is dyed from them. boxes: only these places belong to the hero, nothing: the whole sheet
const PLAIN={}; let dressed={};
function dressUp(){ if(!ART.ready)return; for(const id in SKINS){ const s=wornSkin(id), POSE=typeof POSES==='undefined'?{}:POSES;
    for(const[n,boxes]of[['anime-'+id],['anime-win-'+id],['anime-daze-'+id],['anime-moves',(MOVES[id]||[]).filter(Boolean)],['anime-casts',(POSE[id]||[]).map(q=>q[0])]]){ const A=ART[n],key=s; if(!A||(dressed[n]||'')===key)continue; dressed[n]=key; const old=PLAIN[n]||(PLAIN[n]={near:A.near,far:A.far}); if(!s){ A.near=old.near; A.far=old.far; continue; }
      const dye=skinsOf(id).find(q=>q.id===s).dye, dip=L=>{ if(!L)return null; const o=L[0],c=keep(o.width,o.height),k=c.getContext('2d'); k.drawImage(o,0,0); for(const[x0,y0,x1,y1]of boxes||[[0,0,o.width,o.height]]){ const d=k.getImageData(x0,y0,x1-x0,y1-y0),v=d.data; for(let i=0;i<v.length;i+=4)if(v[i+3]){ const q=dye(v[i],v[i+1],v[i+2]); if(q){ v[i]=q[0]; v[i+1]=q[1]; v[i+2]=q[2]; } } k.putImageData(d,x0,y0); } return[c,half(c),half(half(c))]; };
      A.near=dip(old.near); A.far=dip(old.far); } } }

/* ---------- shop and hero page ---------- */
const skinPic=(id,s)=>{ const i=new Image(); i.alt=''; i.draggable=false; i.className='skinpic'; i.src='img/full-'+id+(s?'-'+s:'')+'.webp'; return i; };
const skinList=()=>Object.keys(SKINS).flatMap(id=>skinsOf(id).filter(q=>q.price).map(q=>['skin',id+'-'+q.id,q.price,P.heroes.includes(id)?0:gateXp('hero',id),ownsSkin(id,q.id)]));
const skinNamed=k=>{ const id=baseId(k); return skinsOf(id).find(q=>q.id===k.slice(id.length+1)); };
// Small round samples of the cloth over the text of the hero page
function skinRow(id){ if(!inPlan()||skinsOf(id).length<2||!mayHero(id))return ''; return el('div','skinrow',el('small','','Outfit'),...skinsOf(id).map(q=>{ const own=ownsSkin(id,q.id),b=press(el('button','cloth'+(own?'':' shut'),el('i',''),el('b','',q.name),own?'':chip('coin',num(q.price))),wornSkin(id)===q.id); b.style.setProperty('--c',q.col); b.id='cloth-'+(q.id||'plain'); b.onclick=()=>{ if(!own)return shopPage('skin'); sfx('swap'); wearSkin(id,q.id); hero(); }; return b; })); }
