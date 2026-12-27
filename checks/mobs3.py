"""Combat probes and a pixel contact sheet. Run with PORT set, optional output directory."""
import base64
import io
import os
import sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

OUT = Path(sys.argv[1] if len(sys.argv)>1 else '.')
URL = 'http://127.0.0.1:%s/index.html' % os.environ.get('PORT','8931')

# A flat stretch of quay. No chapter entries, no scripted waves, no automated dodges.
SETUP = """()=>{
  window.requestAnimationFrame=()=>0;
  initAudio(); touch.on=true; save.realm='free'; save.team=[...ADVANCED]; setLook('animepix'); state='pose'; show(null);
  LEVELS.probe3={...LEVELS.quay,id:'probe3',w:1760,boss:0,layout:[],heal:[],
    scenes:[{...LEVELS.quay.scenes[0],lo:0,hi:1760,way:[],props:[],layout:[],waves:[]}]};
  window.reset3=()=>{
    newStage('probe3'); g.ready=0; g.stage.phase='test'; g.stage.queue=[]; g.stage.cam.x=880-vw/2;
    Object.assign(g.p,{x:680,y:FLOOR,ground:true,inv:0});
    Object.assign(input,{x:0,aim:null,fire:false,jump:false,jumpHeld:true,dash:false,down:false});
  };
  window.put3=(id,d=300)=>{
    const b=enemy(id,{hp:BOSS[id].hp*5,x:g.p.x+d,f:-Math.sign(d)||-1});
    mobGo(b,'idle',.08); g.mobs.push(b); g.b=b; return b;
  };
  window.tick3=n=>{for(let i=0;i<n;i++){hitstop=0;update(DT);}};
}"""

RULES = """()=>{
  sim=true;
  const results=[],ids=['auger','reel','mender','chevalier'];
  function check(name,pass,details=''){results.push([name,!!pass,details]);}
  for(const id of ids){
    for(const how of ['L','R',.6]){
      reset3(); const b=callMob([id,how]);
      for(let j=0;j<600&&b.state==='enter';j++)tick3(1);
      check(id+' enters '+how,b.state==='idle'&&b.x>g.lo&&b.x<g.hi,[b.state,b.x]);
    }
    reset3(); const e=put3(id); tick3(40);
    check(id+' announces its attack',e.state==='tele');
    g.sleep=2; const t=e.t; tick3(60); g.sleep=0;
    check(id+' sleep',e.t===t);
    stunFoe(e); check(id+' stun cancels',e.stun>0&&e.state==='idle');
    e.hp=1; onto(e,()=>damage(20,e.x,e.y-50,'help',null,'ilvara'));
    tick3(210); check(id+' falls apart',e.gone&&e.gib.length>=4&&!g.mobs.length);
  }
  function test(id,avoid,dash=false){
    reset3(); const b=put3(id,id==='chevalier'?410:300);
    let loss=0,count=0,seen=new Set(),didDash=false;
    for(let i=0;i<(id==='reel'?480:id==='chevalier'?470:250);i++){
      const hp=me().hp;
      input.down=false; input.x=0;
      if(dash&&b.state==='tele'&&!didDash&&b.t<sec(.18)){ input.dash=true; input.x=1; didDash=true; }
      if(avoid){
        if(id==='auger'&&b.state==='tele')input.x=-1;
        if(id==='mender'&&b.state==='tele'&&b.t<sec(.15)&&g.p.ground)input.jump=true;
        if(id==='reel'&&['roll','recall'].includes(b.state)&&Math.abs(b.wx-g.p.x)<170&&g.p.ground)input.jump=true;
        if(id==='chevalier'){
          if(b.next==='thrust')input.down=true;
          if(b.next==='sweep'&&b.state==='tele'&&b.t<sec(.15)&&g.p.ground)input.jump=true;
        }
      }
      tick3(1); seen.add(b.state); const damage=hp-me().hp;
      if(damage>0){ count++; loss+=damage; } me().hp=me().max;
    }
    return [count,loss,...seen];
  }
  for(const id of ids){
    const hits=test(id,false),dodges=test(id,true);
    check(id+' hits if still',hits[0]===(id==='reel'?2:1),hits);
    check(id+' can avoid',dodges[1]===0,dodges);
  }
  const reply=test('chevalier',false,true),jump=test('chevalier',true,true);
  check('dash prompts low reply',reply.includes('sweep')&&reply[0]===1,reply);
  check('jump clears reply',jump.includes('sweep')&&!jump[0],jump);
  reset3(); const aug=put3('auger'); tick3(90);
  check('buried body out of reach',!parts(aug).length);
  tick3(130); check('drill emerges at lock and lies open',aug.x===aug.lock&&parts(aug)[0].k==='weak');
  for(const cut of ['walk','Burst','death']){
    reset3(); const h=put3('mender',180),s=put3('skid',450);
    mobGo(s,'rest',9); h.hp=h.max=20000; h.hp-=1000; s.hp-=100;
    tick3(160); const a=s.hp;
    check('heals both ends',a>s.max-100&&h.hp>h.max-1000&&h.state==='mend',[h.state,h.hp,s.hp]);
    if(cut==='walk'){input.x=1; tick3(85);}
    if(cut==='Burst')onto(h,()=>addMark('burst','ilvara',h.x,h.y-65,4));
    if(cut==='death')beaten(s);
    tick3(2); const hp=s.hp; tick3(25);
    check('thread cut by '+cut,h.state==='dizzy'&&s.hp===hp,[h.state,h.hp,s.hp]);
  }
  reset3(); const wave=ids.map((id,i)=>put3(id,140+i*135));
  let most=0,conflict=false;
  for(let i=0;i<1800;i++){
    g.p.inv=2; tick3(1); most=Math.max(most,wave.filter(e=>e.state==='tele').length);
    for(const a of g.plan||[])for(const b of g.plan||[])if(a.kind==='low'&&b.kind==='high'&&a.from<b.to+sec(1.25)&&b.from<a.to+sec(1.25))conflict=true;
  }
  check('mixed wave respects attack reservations',!conflict&&most===2,[most,conflict]);
  sim=false;
  LEVELS.probe3.scenes[0].waves=[[['reel','R'],['auger','L'],['mender',.8]],[['chevalier','R']]];
  const round=simStage({level:'probe3',care:1,fire:1,max:90});
  check('mixed waves beaten without drawing',round.done&&round.kills===4&&!round.outside,round);
  return results;
}"""

FILM = """([id,d,times])=>{
  reset3(); const b=put3(id,d),out=[];
  let last=0;
  function snap(label){
    g.shake=0; g.msg=null; g.p.inv=0; g.nums=[]; g.stage.cam.x=880-vw/2;
    draw(1000+last*1000);
    const c=document.createElement('canvas'),s=scale;
    c.width=Math.round(660*s); c.height=Math.round(424*s);
    c.getContext('2d').drawImage(cv,(485-cam)*s,(178+sky)*s,c.width,c.height,0,0,c.width,c.height);
    out.push([label,c.toDataURL().split(',')[1]]);
  }
  for(const time of times){
    if(id==='auger'){ input.x=time>.1&&time<1.4?-.24:0; input.aim=0; }
    g.p.inv=9; tick3(Math.round((time-last)*120)); last=time;
    snap(b.state);
  }
  stunFoe(b); tick3(52); g.words=[]; snap('stun');
  beaten(b); g.last=null; tick3(33); snap('gone');
  return out;
}"""

if __name__ == '__main__':
    OUT.mkdir(exist_ok=True,parents=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        page=browser.new_page(viewport={'width':844,'height':390},device_scale_factor=2)
        errors=[]
        page.on('pageerror',lambda e:errors.append(e.stack))
        page.goto(URL)
        page.wait_for_function('ART.ready')
        page.add_script_tag(path=str(Path(__file__).with_name('stagebot.js')))
        page.evaluate(SETUP)
        tests=page.evaluate(RULES)
        for name,ok,details in tests:
            print('ok' if ok else 'FAIL',name,details)
        frames=[]
        for id,d,times in [('auger',250,[.04,1.18,1.48]),('reel',270,[.04,.84,1.23]),
                           ('mender',215,[.04,.94,1.29]),('chevalier',330,[.04,.9,1.29])]:
            row=page.evaluate(FILM,[id,d,times])
            labels=[q[0] for q in row]
            print(id,labels)
            assert labels[:2]==['idle','tele'] and labels[2] in ['rise','roll','stitch','thrust'] and labels[3:]==['stun','gone']
            frames.extend(Image.open(io.BytesIO(base64.b64decode(raw))).convert('RGB') for _,raw in row)
        browser.close()
        w,h=frames[0].size
        sheet=Image.new('RGB',((w+6)*5-6,(h+6)*4-6),(20,17,29))
        for i,frame in enumerate(frames):
            sheet.paste(frame,((i%5)*(w+6),(i//5)*(h+6)))
        sheet.save(OUT/'enemies.png')
        assert not errors,errors
        assert all(ok for _,ok,_ in tests)
