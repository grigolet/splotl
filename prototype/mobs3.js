// Machines from the lower town and the palace. As in mobs.js all times given to
// mobWind, mobGo and mayStrike are seconds on the player's clock.
(()=>{
ELITES.push('chevalier');
KS.mobs3=1;
FILES.push('anime-mobs3');

// Sheet pixels, pivot last. The same parts and pivots are used after a defeat.
const atlas3={
  screw:[94,3,296,260,195,232], miner:[436,8,709,251,565,231], kiln:[819,12,1095,251,958,138], shoe:[1213,31,1467,244,1284,73],
  wheel:[75,267,330,512,202,390], plume:[443,263,672,508,562,455], drum:[811,271,1106,501,948,387], mitt:[1201,278,1467,488,1330,380],
  spool:[94,521,289,763,191,642], silk:[419,517,694,749,554,712], hem:[780,532,1128,759,957,554], pin:[1175,611,1516,662,1214,637],
  hat:[10,772,373,1016,200,988], coat:[438,773,695,1022,565,982], blade:[764,819,1156,978,831,890], boot:[1260,769,1451,1020,1316,797]
};
function piece(n,x,y,s,a=0,w=1,h=1){
  const q=atlas3[n];
  at(x,y,()=>part('mobs3',q,q[4],q[5],s),a,w,h);
}
function fall(b){
  const B=BOSS[b.id],big=isElite(b);
  b.gib=B.pieces.map(([n,x,y,s,a=0])=>({n,x,y,s,a,vx:rnd(200,-200)+4*x*b.f,vy:-rnd(big?650:510,230),spin:rnd(10,-10)}));
  cue('mob_die'); shake(big?10:4);
  if(!sim){
    const x=b.x,y=b.y+B.mid,r=big?190:110;
    eff(.5,k=>{fxGlow('#ff9971',x,y,r,r,.8*(1-k));fxGlow('#fff2c9',x,y,r*.6,r*.6,1-k);});
    dust(x,12,370,y);
  }
  return big?1.35:1;
}
function scraps(b){
  if(!b.gib||!ART.ready)return;
  const t=b.t,z=clamp(b.left*3,0,1);
  for(const q of b.gib){
    const y=q.y+q.vy*t+980*t*t, floor=FLOOR-b.y-12;
    piece(q.n,q.x*b.f+q.vx*t*(1-.35*t),y<floor?y:floor-18*Math.abs(Math.sin(.013*(y-floor)))*z,q.s*z,q.a*b.f+t*q.spin,b.f,1);
  }
}
const common={...small2, x:900,y:FLOOR,die:fall};
const walk=(b,dt,v,r=110)=>{
  mobWalk(b,dt,v+apart(b,r));
  b.x=inside(b.x,62);
};
function feet(b,spread,hip,s){
  for(const side of [1,-1]){
    const [x,y]=foot2((b.ph||0)+(side>0?Math.PI:0),16*going(b),12*going(b));
    piece('shoe',x+side*spread,hip+y,s,-x*.017);
  }
}
// A ribbon of sparks draws in towards the weapon. Its full reach is lit from
// the first beat. The hot centre and the last flash follow the attack clock.
function light(x,y,w,h,c,k){
  fxGlow(c,x,y,w*1.35,h*1.4,.62+.35*k);
  fxGlow('#fff4ce',x,y,w*.9,h*.52,.48+.5*k);
}
function lane(b,x,end,y,c,t){
  const k=windK(b),T=fxT(t),len=end-x;
  light(x+len/2,y,Math.abs(len)*.59,14+k*11,c,k);
  for(let i=0;i<13;i++){
    const u=(T*(.68+k*.6)+i/13)%1, X=x+len*(1-u), Y=y+Math.sin(i*9+T*6)*(15-9*k);
    fxGlow(i%3?c:'#ffffff',X,Y,14+u*18,5+3*k,.9);
  }
  light(x,y,27+15*k,26+13*k,c,k);
  if(b.t<sec(.15))fxGlow('#ffffff',x,y,58,50,1-b.t/sec(.15));
}
function embers(x,r,c,k,t){
  light(x,FLOOR-5,r,19+17*k,c,k);
  for(let i=0;i<12;i++){
    const u=(t*1.8+i/12)%1,X=x+Math.sin(i*16+u*.37)*r*.83;
    fxGlow(i%3?c:'#fff4ce',X,FLOOR-u*(28+58*k),8,12+10*k,1-u);
  }
}
const wind=b=>b.state==='tele'?windK(b):0;

// Auger. The seam in the paving leads to a fixed exit. It has no body
// above ground in transit. A cancelled wind-up always leaves it on the surface.
const buried=b=>b.state==='tele'?ease2(Math.min(1,windK(b)*3)):b.state==='rise'?(1-Math.min(1,windK(b)*3))**3:0;
BOSS.auger={...common,name:'Auger',hp:105,dmg:15,mid:-55,top:-172,shape:{rise:'col'},
  shadow:b=>b.gone?0:38*(1-buried(b)),
  parts(b){
    const depth=buried(b)*147;
    return [46,88,119].filter(h=>h>depth).map(h=>({x:b.x,y:b.y-h+depth,r:h===119?17:30,k:b.state==='rest'?'weak':undefined}));
  },
  pieces:[['screw',0,-96,.19],['miner',0,-60,.22],['kiln',0,-42,.25],['shoe',-18,-20,.13],['shoe',17,-20,.13]],
  step(b,dt,{p,sp}){
    base2(b,dt,16);
    if(b.state==='enter')return mobEnter(b,dt,240);
    if(b.state==='idle'){
      b.f=side1(b);
      walk(b,dt,Math.abs(p.x-b.x)>340?b.f*120*sp:0);
      if(b.t<=0&&mayStrike(b,'col',1.25,1.52)){
        b.from=b.x; b.lock=inside(p.x,48); b.vx=0;
        mobWind(b,'rise',1.25); cue('crumble');
      }
    }else if(b.state==='tele'){
      b.x=b.from+(b.lock-b.from)*ease2(clamp((windK(b)-.33)*1.9,0,1));
      if(b.t<=0){ b.x=b.lock; mobGo(b,'rise',.36); cue('mob_strike'); dust(b.x,15,350); shake(6); }
    }else if(b.state==='rise'){
      if(windK(b)<.72&&Math.abs(p.x-b.x)<53&&p.y>FLOOR-125*(1-buried(b)))strike(b,15);
      if(b.t<=0){ mobGo(b,'rest',1.45); b.sq=.45; }
    }else if(b.t<=0)mobGo(b,'idle',1.15/sp);
  },
  over(b,t){
    if(b.state==='tele'){
      const k=windK(b);
      embers(b.lock,62,'#ff5324',k,fxT(t));
      // The tip breaks the surface before the rest of the machine.
      if(k>.55)at(b.lock,FLOOR,()=>{
        G.beginPath(); G.rect(-40,-80,80,81); G.clip();
        piece('screw',0,42-25*ease2((k-.55)/.45),.19,.08*Math.sin(fxT(t)*40));
      });
      light(b.x,FLOOR-3,36,13,'#ff9b20',.6);
    }else if(b.state==='rise')embers(b.x,58,'#ff8127',1-windK(b),fxT(t));
  },
  draw(b,t){
    if(b.gone)return scraps(b);
    const z=buried(b),k=wind(b),open=b.state==='rest',T=fxT(t);
    if(z===1)return;
    mobAt(b,()=>{
      if(z){ G.beginPath(); G.rect(-100,-230,200,231); G.clip(); G.translate(0,z*147); }
      feet(b,17,-23,.135);
      at(0,-42+Math.sin(T*3)*2,()=>{
        piece('kiln',0,0,.25);
        piece('miner',3,-15,.225,open?.17:0);
        piece('screw',-1,-54+(open?15:0),.19,open?-.8:Math.sin(T*54)*k*.13,1,open?.75:1);
        if(open)fxGlow('#ffad36',7,0,32,28,.62+.17*Math.sin(T*6));
      },.04*Math.sin(b.ph||0)*going(b));
    });
  }
};

// Reel. Both legs of the trip are separate low attacks with their own
// reservation. The wheel waits harmlessly at the far end until recalled.
const wheelOut=b=>['roll','waitWheel','recall'].includes(b.state)||b.state==='tele'&&b.next==='recall';
const axle=b=>b.x+b.f*42;
BOSS.reel={...common,name:'Reel',hp:120,dmg:12,mid:-62,top:-160,shape:{roll:'low',recall:'low'},
  shadow:b=>b.gone?0:40,
  parts:b=>[{x:b.x,y:b.y-54,r:34,k:wheelOut(b)?'weak':undefined},{x:b.x,y:b.y-93,r:24}],
  pieces:[['drum',0,-53,.24],['plume',0,-79,.25],['wheel',40,-37,.31],['shoe',-16,-23,.14],['shoe',15,-23,.14]],
  step(b,dt,{p,sp}){
    base2(b,dt,16);
    if(b.state==='enter')return mobEnter(b,dt,260);
    if(b.state==='idle'){
      b.f=side1(b);
      const d=Math.abs(p.x-b.x);
      walk(b,dt,b.f*(d>410?140:d<240?-90:0)*sp);
      if(b.t<=0&&d<580&&mayStrike(b,'low',1,1.76)){
        b.vx=0; b.edge=inside(b.x+b.f*660,40); b.wx=axle(b);
        mobWind(b,'roll',1); cue('mob_lid');
      }
    }else if(b.state==='tele'){
      if(b.t<=0){ mobGo(b,b.next,.76); cue('mob_slide'); }
    }else if(b.state==='roll'||b.state==='recall'){
      const u=windK(b),back=b.state==='recall';
      b.wx=axle(b)+(b.edge-axle(b))*(back?1-u:u);
      if(touches(b.wx,FLOOR-35,40))strike(b,12);
      if(b.t<=0){ mobGo(b,back?'rest':'waitWheel',.34); b.sq=.24; cue('clink'); }
    }else if(b.state==='waitWheel'){
      if(b.t<=0&&mayStrike(b,'low',.85,1.61))mobWind(b,'recall',.85);
    }else if(b.t<=0)mobGo(b,'idle',1.5/sp);
  },
  over(b,t){
    if(b.state==='tele')lane(b,b.wx,b.next==='roll'?b.edge:axle(b),FLOOR-14,'#ff5035',t);
    if(wheelOut(b)){
      const d=b.f*(b.next==='roll'?1:-1);
      if(b.state==='roll'||b.state==='recall')light(b.wx-26*d,FLOOR-19,64,23,'#ff5028',.8);
      piece('wheel',b.wx,FLOOR-35,.296,fxT(t)*d*(b.state==='tele'?9:20));
    }
  },
  draw(b,t){
    if(b.gone)return scraps(b);
    const T=fxT(t),k=wind(b),out=wheelOut(b);
    mobAt(b,()=>{
      feet(b,16,-24,.14);
      at(-5*k,-56+Math.sin(T*3)*1.6,()=>{
        piece('drum',0,0,.246);
        piece('plume',-3,-22,.253,-.16*k+.045*Math.sin(T*3));
        if(out)fxGlow('#ff4c34',12,0,35,34,.5+.18*Math.sin(T*8));
      },-.09*k);
      if(!out)piece('wheel',42,-37,.296,(b.ph||0)+k*k*18);
    });
  }
};

// Mender. One green thread repairs both its ends. The same curve is used for
// the moving light and contact. Walk or jump through it, or Burst the spool.
const thread=(b,q)=>{
  const e=b.sewn,y=e.y+BOSS[e.id].mid;
  return [b.x+(e.x-b.x)*q,b.y-69+(y-b.y+69)*q+72*q*(1-q)];
};
function snap(b){
  b.sewn=null; mobGo(b,'dizzy',1.45); b.sq=.35; cue('chain_snap');
}
const pins=b=>[b.lock-105,b.lock,b.lock+105].filter(x=>x>=g.lo&&x<=g.hi);
BOSS.mender={...common,name:'Mender',hp:85,dmg:11,mid:-67,top:-174,shape:{stitch:'col'},
  shadow:b=>b.gone?0:36,
  parts:b=>[{x:b.x,y:b.y-31,r:29},{x:b.x,y:b.y-70,r:25,k:b.state==='dizzy'?'weak':undefined},{x:b.x,y:b.y-109,r:26}],
  pieces:[['hem',0,-44,.23],['silk',0,-92,.24],['spool',0,-68,.23],['pin',28,-68,.19],['mitt',23,-67,.078],['mitt',-23,-65,.078]],
  burst(b){ if(b.state==='mend'||b.state==='sew')snap(b); },
  step(b,dt,{p,sp}){
    base2(b,dt);
    if(b.state==='enter')return mobEnter(b,dt,230);
    if(b.state==='idle'){
      b.sewn=null;
      const ally=others(b).filter(e=>e.max&&e.id!=='mender'&&e.state!=='enter'&&Math.abs(e.x-b.x)<540)
        .sort((a,c)=>a.hp/a.max-c.hp/c.max)[0];
      b.f=side1(b);
      const d=Math.abs(p.x-b.x);
      walk(b,dt,b.f*(d>440?125:d<210?-105:0)*sp);
      if(b.t<=0){
        if(ally&&(ally.hp<ally.max||b.hp<b.max)){
          b.sewn=ally; b.f=Math.sign(ally.x-b.x)||b.f; b.vx=0;
          mobGo(b,'sew',.6); cue('gather');
        }else if(d<660&&mayStrike(b,'col',1.1,1.42)){
          b.lock=inside(p.x,32); b.vx=0; mobWind(b,'stitch',1.1);
        }
      }
    }else if(b.state==='sew'||b.state==='mend'){
      const e=b.sewn;
      if(e.gone||Math.abs(e.x-b.x)>600||!parts(e).length)return snap(b);
      if(b.state==='sew'){
        if(b.t<=0){ mobGo(b,'mend',3); cue('mob_orb'); }
        return;
      }
      const n=Math.ceil(Math.hypot(e.x-b.x,e.y+BOSS[e.id].mid-b.y+69)/12)+3;
      for(let j=0;j<=n;j++)if(p.ko<=0&&touches(...thread(b,j/n),18))return snap(b);
      for(const q of [b,e])q.hp=Math.min(q.max,q.hp+q.max*.045*dt/MOBT);
      if(b.t<=0||b.hp===b.max&&e.hp===e.max){ b.sewn=null; mobGo(b,'rest',1.5); }
    }else if(b.state==='tele'){
      if(b.t<=0){ mobGo(b,'stitch',.32); cue('mob_shot'); }
    }else if(b.state==='stitch'){
      if(p.y>FLOOR-78&&pins(b).some(x=>Math.abs(p.x-x)<25))strike(b,11);
      if(b.t<=0)mobGo(b,'rest',1);
    }else if(b.t<=0)mobGo(b,'idle',1.1/sp);
  },
  over(b,t){
    const T=fxT(t);
    if(b.state==='tele'||b.state==='stitch')for(const x of pins(b)){
      const stab=b.state==='stitch',u=stab?1:wind(b);
      embers(x,27,'#ed3877',u,T);
      if(stab){
        const h=1-.6*windK(b)**5;
        piece('pin',x,FLOOR-10,.245,-Math.PI/2,h,1.5);
        fxGlow('#ffe4ec',x,FLOOR-55,15,62,.7);
      }
    }
    if(!['sew','mend'].includes(b.state)||b.sewn.gone)return;
    const k=b.state==='sew'?windK(b):1,n=36;
    for(let i=0;i<=n;i++){
      const q=i/n*k,[x,y]=thread(b,q),hot=.5+.5*Math.cos(q*19-T*10);
      fxGlow('#009981',x,y,20,11,.8); fxGlow('#a5ffce',x,y,14,4+4*hot,.98);
    }
    for(const q of [0,k])light(...thread(b,q),30,36,'#37f3aa',k);
  },
  draw(b,t){
    if(b.gone)return scraps(b);
    const T=fxT(t),lift=b.state==='sew'?windK(b):b.state==='mend'?1:wind(b),slump=b.state==='dizzy'?1:0;
    mobAt(b,()=>{
      at(0,-48+Math.sin(T*3)*2,()=>{
        piece('hem',0,0,.235,.06*Math.sin(T*3)+(b.hang||0)*.15);
        piece('spool',0,-21,.236,.05*Math.sin(T*6));
        piece('silk',1,-42,.25,-.13*lift+.04*Math.sin(T*2)+.32*slump);
        piece('mitt',-23,-14-lift*19,.08,0,-1,1);
        const x=22+lift*16,y=-19-lift*9;
        piece('pin',x,y,.185,-.8+.8*lift+slump*1.6);
        piece('mitt',x,y,.09);
      },.04*Math.sin(T*3)+.21*slump);
    });
  }
};

// Chevalier. A dash during the salute or thrust earns a second pass,
// low this time. The direction is locked anew only when that warning starts.
const reach=220,advance=300;
BOSS.chevalier={...common,name:'Chevalier',hp:780,dmg:20,mid:-112,top:-260,shape:{thrust:'high',sweep:'low'},
  shadow:b=>b.gone?0:60,
  parts(b){
    const x=b.x+b.f*(b.lean||0)*22,y=b.y+(b.lean||0)*35;
    return [{x,y:y-121,r:38,k:b.state==='dizzy'?'weak':undefined},{x,y:y-182,r:32},{x:b.x,y:b.y-52,r:34}];
  },
  pieces:[['hat',0,-172,.32],['coat',0,-86,.36],['boot',-16,-80,.34],['boot',14,-80,.34],['blade',62,-110,.49],['mitt',52,-106,.12],['mitt',-50,-120,.12]],
  step(b,dt,{p,sp}){
    base2(b,dt,22);
    const st=b.state,d=Math.abs(p.x-b.x),attack=st==='thrust'||st==='sweep';
    toward(b,'lean',attack?1:st==='dizzy'?.8:0,dt,attack?25:7);
    if(st==='enter')return mobEnter(b,dt,280);
    if((st==='tele'||st==='thrust')&&b.next==='thrust'&&p.dash>0)b.reply=true;
    if(st==='idle'){
      holdFace(b,dt,.18);
      walk(b,dt,b.f*(d>420?210:d<145?-105:0)*sp,155);
      if(b.t<=0&&d<=490&&b.f===side1(b)&&mayStrike(b,'high',1.05,1.46)){
        b.reply=false; b.vx=0; mobWind(b,'thrust',1.05); cue('clink');
      }
    }else if(st==='tele'){
      if(b.t<=0){
        b.from=b.x; b.to=inside(b.x+b.f*advance,62); mobGo(b,b.next,.41); cue('mob_lance');
      }
    }else if(attack){
      const u=windK(b),low=st==='sweep',h=low?26:LINEY;
      b.x=b.from+(b.to-b.from)*ease2(u);
      const dx=(p.x-b.x)*b.f;
      if(dx>=-16&&dx<=reach&&touches(p.x,FLOOR-h,low?23:16))strike(b,low?17:20);
      if(b.t<=0){
        dust(b.x,9,270);
        if(b.reply&&!low)mobGo(b,'turn',.45);
        else mobGo(b,'dizzy',1.75);
      }
    }else if(st==='turn'){
      b.f=side1(b);
      if(b.t<=0&&mayStrike(b,'low',1,1.41)){ mobWind(b,'sweep',1); cue('mob_shove'); }
    }else if(b.t<=0)mobGo(b,'idle',.85/sp);
  },
  over(b,t){
    const low=b.next==='sweep',y=FLOOR-(low?26:LINEY),c=low?'#ff6435':'#e62c87';
    if(b.state==='tele')lane(b,b.x+b.f*26,inside(b.x+b.f*(advance+reach),0),y,c,t);
    if(b.state==='thrust'||b.state==='sweep')light(b.x+b.f*105,y,158,26,c,1);
    if(b.state==='dizzy')fxGlow('#ffc760',b.x+18*b.f,FLOOR-93,60,55,.52+.19*Math.sin(fxT(t)*8));
  },
  draw(b,t){
    if(b.gone)return scraps(b);
    const T=fxT(t),ph=b.ph||0,k=wind(b),l=b.lean||0,dizzy=b.state==='dizzy',attack=b.state==='thrust'||b.state==='sweep';
    const y=-86+35*l+Math.sin(T*3)*2, x=22*l-9*k;
    mobAt(b,()=>{
      for(const side of [1,-1]){
        const [u,v]=foot2(ph+(side>0?Math.PI:0),22*going(b),14*going(b)),foot=side*(21+l*25)+u;
        const hip=x+side*7,a=Math.atan2(hip-foot,-y+v);
        // Keep the toe of the rear boot out of the paving on a deep lunge.
        const sole=Math.max(0,40*Math.sin(a)-3);
        piece('boot',hip,y,.37,a,1,(Math.hypot(hip-foot,y-v)-sole)/81);
      }
      const arm=(sx,sy,ex,ey)=>{
        const [mx,my]=joint(sx,sy,ex,ey,45,48,-1);
        limb2('limb',45,sx,sy,mx,my,0,1.24); limb2('limb',48,mx,my,ex,ey,0,1.25);
        piece('mitt',ex,ey,.126);
      };
      arm(x-28,y-47,-55-29*l,y-6-40*k);
      at(x,y,()=>{
        piece('coat',0,0,.366);
        piece('hat',2,-64,.329,-.13*l+.38*dizzy+.045*Math.sin(T*3));
      },.23*l-.09*k+.17*dizzy);
      const low=b.next==='sweep', hx=attack?74:45-27*k, hy=attack?(low?-54:-LINEY):dizzy?-42:-103+18*k;
      const salute=-.86+.08*Math.sin(T*3);
      const angle=attack?(low?.19:0):dizzy?.2:salute*(1-k)+k*(low?.49:.15);
      piece('blade',hx,hy,.462,angle,1,.65);
      arm(x+17,y-47,hx,hy);
    });
  }
};

Object.assign(REEL,{
  auger:(b,t,k,draw)=>tip(0,-4,Math.sin(t*12)*.29*k,draw),
  reel:(b,t,k,draw)=>tip(25*b.f,-8,Math.cos(t*9)*.26*k,draw),
  mender:(b,t,k,draw)=>{ b.state='dizzy'; tip(0,-50,Math.sin(t*7)*.28*k,draw); },
  chevalier:(b,t,k,draw)=>{ b.lean=.7*k; b.state='dizzy'; tip(0,-12,Math.sin(t*6)*.18*k,draw); }
});
Object.assign(DIZZY,{mender:leafAt,chevalier:crownAt,reel:starAt});
Object.assign(DIZZYC,{auger:'#ff9b37',mender:'#68edbe',chevalier:'#ff85d1',reel:'#ff655a'});
})();
