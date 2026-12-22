// Training Dummy: stands still
BOSS.dummy={ x:880,y:FLOOR-108,mid:0,top:-158,body:[],shadow:()=>46,tip:'',
  layout:[[240,420,250,46],[1270,420,250,46],[520,250,150,40],[1090,250,150,40]],
  parts:b=>[{x:b.x,y:b.y,r:74}],
  draw:drawDummy, foe(){} };
function drawDummy(b,t){ if(!ART.ready)return; const q=b.squash; at(0,108,()=>flashOver(b,()=>part('gulp',[1959,743,2523,1418],2298,1410,.36)),Math.sin(t*22)*q*.22,1+q*.12,1-q*.12); }
