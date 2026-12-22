// Everything worth tuning lives here: weapons, marks, heroes, bosses, cores. Speeds are world units per second; the arena is 1760 x 640.
// every: each n-th shot is the charged one. hits: each n-th HIT does it instead. through: how many more enemies a shot goes on to after the first. aoe: radius of the blast, splash: its share of the damage. beam: reach of a beam. ch: what changes on the charged shot. mark: what a hit leaves on the boss.
const pc=v=>Math.round(v*100)+'%', r1=v=>Math.round(v*10)/10;
const WEAPONS=[
  {id:'world',name:'Worldender',kind:'DPS',type:'Plasma ball',col:'#6a35ff',lite:'#d8f6ff',best:'ilvara',fits:'It cashes in every mark the supports leave.',
    tech:w=>[`Blast hits within ${w.aoe} for ${pc(w.splash)} and wipes out enemy shots. Explodes at the end of its range.`,`Every ${w.every}th shot: ${r1(w.dmg*w.ch.dmg)} DMG, blast ${w.ch.aoe}, Burst of all marks.`],
    sum:'A giant, slow ball of plasma with a big blast.',shot:'The blast also wipes out enemy shots. It explodes on whatever it touches, or at the end of its flight.',big:['Supernova','Every 4th shot','A huge ball. Its blast sets off all marks on the boss: a Burst. Two kinds of marks at once: Double Burst, 50% stronger.'],
    dmg:58,rate:1.25,n:1,speed:640,spread:0,r:34,life:1.7,aoe:120,splash:.6,kick:170,every:4,ch:{dmg:1.5,r:54,aoe:230}},
  {id:'tide',name:'Tidepiercer',kind:'Support',type:'Rapid stream',col:'#1c9fb8',lite:'#c8fbff',best:'nyra',mark:'wound',fits:'The whole team hits harder while the wounds are open.',
    tech:w=>['Every 7th hit: 1 Wound.',`Every ${w.every}th shot: Riptide goes through the boss, 3 hits of ${r1(w.dmg*w.ch.dmg)} DMG, each opens 1 Wound.`],
    sum:'A stream of twisting water needles, very fast.',shot:'Hits one spot only, no blast. Every seventh hit opens a wound.',big:['Riptide','Every 20th shot','A drill of water that goes through the boss and hits three times. Each hit opens a wound.'],
    dmg:5,rate:12,n:1,speed:1180,spread:.035,r:8,life:1.6,kick:26,every:20,ch:{dmg:4.8,r:26,thru:2,home:3,speed:.6,life:3}},
  {id:'lantern',name:'Wraith Lantern',kind:'Support',type:'Homing flames',col:'#9a3df0',lite:'#ecc8ff',best:'lumi',mark:'haunt',fits:'You can keep dodging: the flames find the boss themselves.',
    tech:w=>['Every flame that hits: 1 Haunt. It passes through once, second hit 70% DMG.',`At 6 Haunt: Soul Vortex, ${r1(w.dmg*w.ch.dmg)} DMG and a Burst of the flames only.`],
    sum:'Soul flames that hunt the boss by themselves.',shot:'Each flame flies through the boss, turns back once and leaves a burning mark.',big:['Soul Vortex','At 6 flames','A dark vortex sets off all the flames by itself, even without a damage hero.'],
    dmg:6.5,rate:2.6,n:2,speed:430,spread:.9,r:9,life:3.2,home:7,thru:1,kick:20,ch:{dmg:6,r:28,thru:0,n:1,speed:1.15}},
  {id:'prism',name:'Prism Halo',kind:'Support',type:'Beam of light',col:'#e05fd0',lite:'#d9fbff',mark:'crystal',fits:'Best against bosses that hide their weak spot.',
    tech:w=>[`${w.rate} hits per second as long as you hold Fire. Reach ${w.beam}, goes through platforms.`,`Every ${w.every}th hit: Halo, 2 hits of ${r1(w.dmg*w.ch.dmg)} DMG. Plants 1 Crystal: a weak spot (x${WEAK}), even on armour.`],
    sum:'A steady beam: blinding in the middle, fading at the edge.',shot:'Hits at once, wherever you point. No blast.',big:['Halo','Every 2 seconds','A ring that flies out and returns, hits twice and plants a crystal: a new weak point, even on armour.'],
    dmg:4.4,rate:10,n:1,speed:1000,spread:0,r:10,life:1.6,beam:900,kick:9,every:20,ch:{dmg:5.4,r:28,ret:.5,speed:.95}},
  // the three weapons of the starters: one simple idea each
  {id:'day',name:'Daybreak',kind:'DPS',type:'Straight shots',col:'#e0a020',lite:'#fff0b8',best:'rhea',fits:'Easy to aim, and it sets off marks by itself.',
    tech:w=>['One target, no blast.',`Every ${w.every}th shot: ${r1(w.dmg*w.ch.dmg)} DMG and a Burst of all marks.`],
    sum:'A rifle with straight golden shots.',shot:'Fast and simple. Every shot hits one spot.',big:['Sun Round','Every 10th shot','A small sun. It hits hard and sets off all marks: a Burst.'],
    dmg:17,rate:6,n:1,speed:1300,spread:.012,r:8,life:1.5,kick:34,every:10,ch:{dmg:80/17,r:18}},
  {id:'facet',name:'Facet',kind:'Support',type:'Glass bolts',col:'#a878d8',lite:'#dff4ff',best:'oren',mark:'crystal',fits:'It makes a weak spot anywhere, even on armour.',
    tech:w=>['One target, no blast.',`Every ${w.hits}rd hit plants 1 Crystal: a weak spot (x${WEAK}), even on armour.`],
    sum:'A crossbow with bolts of glass.',shot:'Slow, but each bolt counts.',big:['Crystal','Every 3rd hit','The bolt stays in the target as a Crystal: a new weak spot for the whole team.'],
    dmg:42,rate:2.3,n:1,speed:1050,spread:0,r:11,life:1.7,kick:60,hits:3},
  {id:'reed',name:'Reed',kind:'Support',type:'Small rings',col:'#2f9e78',lite:'#d2ffe6',best:'tali',fits:'Good against groups. It has no charged shot to wait for.',
    tech:w=>[`Each shot goes through ${w.through} enemy and hits the next one too, both for ${w.dmg} DMG.`,'No charged shot, no marks.'],
    sum:'A quick carbine that shoots small rings.',shot:'A ring flies through the first enemy and hits the one behind.',big:['Steady','Always','No charged shot and nothing to count. Just hold Fire.'],
    dmg:12,rate:8,n:1,speed:1000,spread:.03,r:9,life:1.5,kick:16,through:1},
];
// Marks: visible states on the boss. burst: damage per mark when it is set off.
const MARKS={
  wound:{name:'Wound',col:'#19c4d8',max:6,last:7,burst:18,each:.04,does:'the boss takes more damage from everything'},
  haunt:{name:'Haunt',col:'#b05cff',max:6,last:7,burst:21,burn:2.4,does:'ghost flames burn the boss all the time'},
  crystal:{name:'Crystal',col:'#ff7de0',max:1,last:4.5,burst:105,does:'a weak point where you put it, auto-aim goes for it'} };
const SUPPORT_LAST=1.4, DOUBLE=1.5; // marks left by a support stay longer
const WEAK=1.7, ARMOR=.5, DIZZY=1.35, OVER_DMG=110, CHOKE=230, RAGE=.4;
// Every number of the skills. The rules (skills.js, marks.js) and the descriptions below both read them, so they always agree.
const N={ verdict:5,verdictDmg:.5,decree:560,mercy:.3,tax:10,lastOne:.2,toll:.25,
  shield:3,moon:7,moonDmg:.2,fullHeal:40,full:8,fullDmg:.4,regen:.8,veil:70,veilHit:180,dawn:50,tideHeal:6,
  dream:4,slow:.6,sleep:4.5,sleepDmg:.6,lull:.25,night:2,shift:8,
  // starters. The council's first numbers gave 30% of the advanced team's score and twice as many falls; these give about 75% (checks/balance.py)
  ray:200,rayW:30,rayL:1700,half:.15,dawnBurst:.2, longer:2,glass:.25,rose:8,roseRate:.4, noon:500,noonR:220,noonAt:.55, mend:50,relay:30,relayCd:6,sturdy:.5,haven:10,havenCut:.7 };
// Texts come in two versions: [name, simple words, exact numbers]
const HEROES={
  ilvara:{name:'Ilvara',title:'Crimson Empress',role:'DPS',job:'Finisher',col:'#d8323c',hp:100,cd:12,voice:.95,sig:'world',
    line:'Waits for the marks, then blows them all up.',how:'Let the supports mark the boss first. Swap to her, use the skill and fire.',
    skill:["Crown's Verdict",'She hits much harder for a moment. Her next hit is a Burst.',`Her DMG +${pc(N.verdictDmg)} for ${N.verdict}s. The next hit sets off all marks (Burst). CD 12s.`],
    ult:['Final Decree','A giant golden sword falls on the boss and sets off every mark.',`Burst of all marks, then ${N.decree} DMG. Needs 100 energy.`],
    talents:[['No Mercy','She hits weak spots and crystals harder.',`Her DMG on weak spots and crystals +${pc(N.mercy)}, on top of the weak spot bonus (x${WEAK}).`],['Blood Tax','Every Burst charges her ultimate a little.',`Each of her Bursts: +${N.tax} energy.`],['Last One Standing','She gets stronger for each fallen teammate.',`Her DMG +${pc(N.lastOne)} per fallen hero, up to +${pc(N.lastOne*2)}.`]],
    pair:["Empress's Toll",'With Worldender, her Bursts are stronger.',`With Worldender: Burst DMG +${pc(N.toll)}.`]},
  nyra:{name:'Nyra',title:'Moon Oracle',role:'Support',job:'Guardian',col:'#4a63c8',hp:130,cd:12,voice:1.12,sig:'tide',
    line:'Keeps everyone alive and makes them hit harder.',how:'Use her skill just before a big attack lands, then swap: the damage boost stays.',
    skill:['Moon Veil','A shield blocks one hit. The whole team hits harder for a while.',`Shield blocks 1 hit within ${N.shield}s. Team DMG +${pc(N.moonDmg)} for ${N.moon}s, also after a swap. CD 12s.`],
    ult:['Full Moon','Heals every hero. The team hits much harder for a while.',`All heroes +${N.fullHeal} HP. Team DMG +${pc(N.fullDmg)} for ${N.full}s. Multiplies with Moon Veil: x${((1+N.fullDmg)*(1+N.moonDmg)).toFixed(2)}.`],
    talents:[['Moonlight','While she lives, the hero who fights heals slowly.',`Active hero +${N.regen} HP per second.`],['Broken Veil','When the shield ends it strikes the boss. Much harder if it blocked a hit.',`Shield end: ${N.veil} DMG nearby. If it blocked a hit: ${N.veilHit} DMG, longer reach.`],['Second Dawn','Once per fight, Full Moon brings a fallen hero back.',`Full Moon revives 1 hero with ${N.dawn} HP, once per fight.`]],
    pair:['High Tide','With Tidepiercer, each Riptide heals the team.',`With Tidepiercer: each Riptide hit: all heroes +${N.tideHeal} HP.`]},
  lumi:{name:'Lumi',title:'Dream Witch',role:'Support',job:'Hexer',col:'#7c4a9e',hp:90,cd:13,voice:1.4,sig:'lantern',
    line:'Slows the boss and stacks marks twice as fast.',how:'Use her skill, then cover the boss in marks while it is slow.',
    skill:['Dream Hour','The boss and its shots are slowed.',`Boss and its shots ${pc(N.slow)} slower for ${N.dream}s. CD 13s.`],
    ult:['Endless Night','The boss falls asleep and takes much more damage.',`Boss asleep for ${N.sleep}s and takes +${pc(N.sleepDmg)} DMG from everyone.`],
    talents:[['Lullaby','While she lives, all skills come back faster.',`Skill cooldowns of the team run ${pc(N.lull)} faster.`],['Nightmare','A slowed or sleeping boss gets twice as many marks.',`During Dream Hour and Endless Night: every Wound or Haunt counts x${N.night}.`],['Sweet Escape','Dash through an attack with her: her skill is ready again at once.','A dodge while dashing resets the cooldown of Dream Hour.']],
    pair:['Night Shift',"With Wraith Lantern, each Soul Vortex charges everyone's ultimate.",`With Wraith Lantern: each Soul Vortex gives all heroes +${N.shift} energy.`]},
  /* The starters: one idea each. They have no bonus with a weapon (pair). */
  rhea:{name:'Rhea',title:'Dawn Cadet',role:'DPS',job:'Striker',col:'#d9952a',hp:105,cd:8,voice:1.05,sig:'day',
    line:'Shoots straight and sets off marks.',how:'Hold Fire. When there is a Crystal on the enemy, use her skill: that is a Burst.',
    skill:['Sunstroke','A line of light goes through everything in front of her and sets off all marks.',`Straight line, goes through all enemies and walls: Burst of all marks, then ${N.ray} DMG each. CD 8s.`],
    ult:['High Noon','A small sun opens on the enemy and burns everything around it.',`${N.noon} DMG to every enemy within ${N.noonR}. Needs 100 energy.`],
    talents:[['Long Shadow','She hits harder when an enemy is half beaten.',`Her DMG +${pc(N.half)} on enemies below half health. In a 60 second fight: in the last 30 seconds.`],['Sunburst','Her Bursts are stronger.',`Her Bursts: DMG +${pc(N.dawnBurst)}.`]]},
  oren:{name:'Oren',title:'Palace Glazier',role:'Support',job:'Spotter',col:'#8a4f96',hp:110,cd:8,voice:.72,sig:'facet',
    line:'Makes weak spots for the others.',how:'Use his skill, then swap to Rhea and set the Crystal off.',
    skill:['Cut Glass','Puts a Crystal on the enemy at once.',`Plants 1 Crystal on the target: a weak spot (x${WEAK}) for ${r1(MARKS.crystal.last*SUPPORT_LAST+N.longer)}s. CD 8s.`],
    ult:['Rose Window','The whole team shoots faster for a while.',`Team fires ${pc(N.roseRate)} faster for ${N.rose}s, also after a swap. Needs 100 energy.`],
    talents:[['Good Glass','His Crystals last longer.',`His Crystals last ${N.longer}s longer.`],['Clear View','The team hits Crystals harder while he lives.',`Team DMG on Crystals +${pc(N.glass)}, on top of the weak spot bonus (x${WEAK}).`]]},
  tali:{name:'Tali',title:'Shrine Keeper',role:'Support',job:'Healer',col:'#2f9e78',hp:120,cd:8,voice:1.25,sig:'reed',
    line:'Heals and protects the team.',how:'Swap to her when someone is hurt. The glowing portrait shows who will be healed.',
    skill:['Mend','Heals the weakest hero. Their portrait glows before you use it.',`The living hero with the lowest share of health: +${N.mend} HP. CD 8s.`],
    ult:['Sanctuary','The whole team takes much less damage for a while.',`Team takes ${pc(N.havenCut)} less DMG for ${N.haven}s, also after a swap. Needs 100 energy.`],
    talents:[['Warm Welcome','Whoever swaps in for her is healed a little.',`A hero who swaps in for her: +${N.relay} HP, every ${N.relayCd}s.`],['Sturdy','With her in the team everyone has more health.',`All heroes: health +${pc(N.sturdy)}.`]]} };
const STARTERS=['rhea','oren','tali'], ADVANCED=['ilvara','nyra','lumi'];
const CREW=[...STARTERS,...ADVANCED];
const CORES=[
  {id:'echo',name:'Echo',desc:'Every 4th shot fires a second, stronger copy.'},
  {id:'over',name:'Overload',desc:'Hits fill a bar over the boss. Full: 110 extra damage.'},
  {id:'heavy',name:'Big Shot',desc:'Half as many shots, each hits 2.4 times as hard.'},
  {id:'close',name:'Close Call',desc:'Dash through an attack: 80% more damage for 4 seconds.'} ];
const BOSSES=[
  {id:'bell',name:'The Ninth Bell',desc:'Low line: jump. High line: crouch. Red column: get out. After the hammer, hit the clapper.',medals:[11500,17500,24500]},
  {id:'monolith',name:'The Monolith',desc:'Its fists guard the core. Hit the core while they are away, or after the block storm.',medals:[9000,13500,19000]},
  {id:'crab',name:'Sir Pinchalot',desc:'His claws block shots from the front. The sore spot is on the back of his shell.',medals:[9000,14500,21000]},
  {id:'gulp',name:'Baron Gulp',desc:'His back is armoured, his lantern is weak. Shoot him while he inhales and he chokes.',medals:[8000,12500,18000]},
  {id:'dummy',name:'Training Dummy',desc:'Does not fight back. Good for trying marks and Bursts.',medals:[10000,15500,22000]} ];
const HARD=[{name:'Normal',hit:1,speed:0},{name:'Hard',hit:1.35,speed:.15},{name:'Brutal',hit:1.8,speed:.3}]; // boss strength: how hard and how fast
const FIRING=[['Hold to fire'],['Always firing']];
