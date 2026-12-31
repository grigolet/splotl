// Training Dummy: stands still
BOSS.dummy={ x:880,y:FLOOR-108,mid:0,top:-158,body:[],shadow:()=>46,tip:'',
  layout:[[100,420,220,46],[560,420,190,46],[1010,420,190,46],[1440,420,220,46],[340,260,190,40],[1230,260,190,40]],
  parts:b=>[{x:b.x,y:b.y,r:74}],
  draw:drawDummy, foe(){} };
function drawDummy(b,t){ if(!ART.ready)return; const q=b.squash; at(0,108,()=>flashOver(b,()=>part('gulp',[1959,743,2523,1418],2298,1410,.36)),Math.sin(t*22)*q*.22,1+q*.12,1-q*.12); }
