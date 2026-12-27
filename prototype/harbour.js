// The atlas uses foot anchors. Draw in the 1600 x 800 coordinate system of the quay.
function harbourFigs(){
  const atlas=loadPic(mapPics,'harbour-life','img/harbour.webp',()=>{
    if(mapNow?.name==='harbour')mapNow.at=0; // also paint once in reduced motion
  });
  const scene=(x,y,draw)=>[x/1600,y/800,0,t=>{ if(atlas.ok)draw(t); },true];
  const oval=(x,y,w,h,colour)=>{
    G.fillStyle=colour; G.beginPath(); G.ellipse(x,y,w,h,0,0,TAU); G.fill();
  };
  const shade=(x,y,w)=>oval(x,y,w,w*.23,'#38203852');
  const person=(n,x,y,w=64)=>{
    G.drawImage(atlas.i,n%8*128,(n>>3)*128,128,128,x-w/2,y-w*124/128,w,w);
  };
  const cycle=(t,fps,frames)=>frames[Math.floor(t*fps)%frames.length];
  const gesture=(row,t,x,y,w)=>{
    const f=cycle(t,3,[0,0,0,1,2,3,3,3,2,1,0,0]);
    G.drawImage(atlas.i,416+128*f,816+128*row,128,128,x-w/2,y-w*124/128,w,w);
  };
  const ship=scene(370,344,t=>{
    shade(0,30,91);
    G.translate(0,Math.sin(t*1.35)*8);
    G.drawImage(atlas.i,0,816,400,284,-139,-197,278,197);
    for(const x of [-61,78]){
      G.save(); G.translate(x,-39); G.scale(.65,1);
      G.rotate(Math.floor(t*16)%8*Math.PI/12);
      for(let j=0;j<3;j++){
        G.rotate(TAU/3);
        oval(0,-10,3.8,11,'#543422'); oval(0,-10,2.4,10,'#ffc450');
      }
      oval(0,0,4,4,'#fff1ad'); G.restore();
      for(let j=0;j<3;j++){
        const a=(t*.76+j/3+x*.01+1)%1;
        G.globalAlpha=.88*(1-a);
        oval(x-10*a,-16+44*a,4+6*a,3+3*a,'#ecffff');
      }
      G.globalAlpha=1;
    }
  });
  const tower=scene(1220,340,t=>{
    // Hold the wings closed between sweeps. The still map uses the raised pose.
    const beat=t%5;
    const f=still?2:beat<2?cycle(beat,8,[0,1,2,2,2,3,4,5,5,5,4,3,2,2,1,0]):0;
    shade(0,-5,74);
    G.drawImage(atlas.i,f%3*320,392+208*Math.floor(f/3),320,208,-120,-148.5,240,156);
    // Keep the visor luminous even when the map is sampled down to phone size.
    G.beginPath(); G.moveTo(-8,-75); G.lineTo(0,-71); G.lineTo(8,-75);
    G.globalAlpha=.54+.22*Math.cos(t*2.5);
    G.strokeStyle='#00deff'; G.lineWidth=7; G.stroke();
    G.globalAlpha=1;
    G.strokeStyle='#ceffff'; G.lineWidth=3; G.stroke();
  });
  const market=scene(618,625,t=>{
    gesture(0,t,-8,-27,52);
    // Fruit and counter in front of the merchant.
    const base=mapImg('harbour');
    if(base.ok)G.drawImage(base.i,585,581,51,30,-33,-44,51,30);
    shade(-33,4,15); shade(31,1,14);
    person(1,-33,4,59); person(2,31,1,57);
    G.translate(62,-74); G.rotate(.2*Math.sin(t*2.7));
    G.fillStyle='#56301f'; G.fillRect(-1,0,2,12);
    oval(0,16,7,10,'#813622'); oval(0,16,5.5,8,'#ffb639'); oval(-1,15,3,5,'#fff9ac');
  });
  const bridge=scene(811,321,t=>{
    for(const [id,x,y,w] of [[4,-22,0,56],[5,6,1,44],[7,29,2,46],[6,-49,3,42]]){
      shade(x,y,11);
      if(id===4)gesture(1,t+.7,x,y,w);
      else person(id,x,y,w);
    }
    // A little magic above the teller's palm.
    for(let i=0;i<3;i++){
      const a=((t+.7)*3%12-5-i*.45)/3;
      if(a<0||a>1)continue;
      oval(-6+Math.sin(a*7)*4,-40-a*18,2,2,'#fff4a8');
    }
  });
  const guild=scene(344,636,t=>{
    shade(-39,0,19); shade(44,-5,16);
    person(12+cycle(t,5,[0,0,1,2,3,3,3,2,1,0,0,0]),-39,0,70);
    person(3,44,-5,60);
  });
  const arena=scene(915,567,t=>{
    for(let j=0;j<8;j++)person([1,4,2,0][j%4],j*20-70,-43+Math.abs(j-3.5)*2,33);
    // Alternate volleys. The rear pair fires between the front pair's shots.
    for(let j=0;j<4;j++){
      const dir=j%2?-1:1, x=-dir*(j<2?42:77), y=j<2?17:-6;
      const a=(t+j*1.1)%4.4;
      const jump=a<.64?Math.sin(a*Math.PI/.64)*25:0;
      const f=jump>1?1:a>=.64&&a<.91?2:a>2&&a<2.38?3:0;
      shade(x,y,13); person((dir===1?16:20)+f,x,y-jump,48);
      if(a>=.7&&a<.98){
        const d=(a-.7)/.28;
        oval(x+dir*(21+d*88),y-27+(j<2?-20:20)*d,7,2.5,dir===1?'#ff592c':'#2789ff');
      }
    }
  });
  const range=scene(1170,596,t=>{
    const a=t%3.6;
    shade(0,0,15);
    person(8+(a<.8?0:a<1.2?1:a<2?2:a<2.5?3:0),0,0,62);
    if(a>=2){
      const d=Math.min(1,(a-2)*3.6);
      G.translate(26+d*86,-36-d*6);
      G.fillStyle='#522d20'; G.fillRect(-27,-1,27,2);
      G.fillStyle='#eb381e'; G.fillRect(-28,-2,7,4);
    }
  });
  return [ship,tower,market,bridge,guild,arena,range,
    [t=>(t*.019+.36)%1.2-.1,t=>.19+.03*Math.sin(t*.8),32,figGull(0),true],
    [t=>1.1-(t*.014+.49)%1.2,t=>.21+.02*Math.sin(t*.66),23,figGull(2),true]];
}
