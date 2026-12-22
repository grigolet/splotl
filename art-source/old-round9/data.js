// Everything worth tuning lives here: weapons, marks, heroes, bosses, cores. Speeds are world units per second; the arena is 1760 x 640.
// every: each n-th shot is the charged one. ch: what changes on the charged shot. mark: what a hit leaves on the boss.
const WEAPONS=[
  {id:'world',name:'Worldender',kind:'DPS',col:'#6a35ff',lite:'#d8f6ff',best:'ilvara',fits:'It cashes in every mark the supports leave.',
    sum:'Slow, heavy plasma that bounces off walls.',shot:'Each bounce adds 60% damage. Drag Fire to aim and plan the angle.',big:['Supernova','Every 4th shot','Sets off all marks on the boss. This is a Burst. Two kinds of marks at once make it a Double Burst: 50% stronger.'],
    dmg:44,rate:1.6,n:1,speed:1150,spread:0,r:11,life:2.4,bounce:4,bounceMul:1.6,kick:120,every:4,ch:{dmg:1.4,r:16}},
  {id:'tide',name:'Tidepiercer',kind:'Support',col:'#1c9fb8',lite:'#c8fbff',best:'nyra',mark:'wound',fits:'The whole team hits harder while the wounds are open.',
    sum:'Fast, steady water spears.',shot:'Every fifth hit opens a wound.',big:['Tide Serpent','Every 14th shot','A water dragon that bites three times. Each bite opens a wound.'],
    dmg:7.5,rate:8,n:1,speed:1050,spread:.05,r:8,life:1.6,kick:36,every:14,ch:{dmg:3.2,r:26,thru:2,home:3,speed:.62,life:3}},
  {id:'lantern',name:'Wraith Lantern',kind:'Support',col:'#9a3df0',lite:'#ecc8ff',best:'lumi',mark:'haunt',fits:'You can keep dodging: the ghosts aim for themselves.',
    sum:'Ghosts that hunt the boss by themselves.',shot:'Each ghost flies through the boss, turns back once and lights a flame on it.',big:['Great Wraith','At 6 flames','A horned wraith sets off all the flames by itself, even without a damage hero.'],
    dmg:6.5,rate:2.6,n:2,speed:430,spread:.9,r:8,life:3.2,home:7,thru:1,kick:20,ch:{dmg:6,r:28,thru:0,n:1,speed:1.15}},
  {id:'prism',name:'Prism Halo',kind:'Support',col:'#e05fd0',lite:'#d9fbff',mark:'crystal',fits:'Best against bosses that hide their weak spot.',
    sum:'Crystal arrows, and a ring that comes back.',shot:'Straight, sharp arrows. Medium speed, medium damage.',big:['Halo','Every 5th shot','A ring that flies out and returns, hits twice and plants a crystal: a new weak point, even on armour.'],
    dmg:16,rate:2.7,n:1,speed:1000,spread:.02,r:10,life:1.6,kick:60,every:5,ch:{dmg:1.5,r:24,ret:.5,speed:.9}},
];
// Marks: small, visible states on the boss. No numbers to learn: more marks, bigger Burst.
const MARKS={
  wound:{name:'Wound',col:'#19c4d8',max:6,last:7,burst:18,each:.04,desc:'The boss takes 4% more damage per wound, up to 6 wounds.'},
  haunt:{name:'Haunt',col:'#b05cff',max:6,last:7,burst:21,burn:2.4,desc:'Up to 6 ghost flames burn the boss slowly.'},
  crystal:{name:'Crystal',col:'#ff7de0',max:1,last:4.5,burst:105,desc:'A weak point where you put it. Auto-aim goes for it.'} };
const SUPPORT_LAST=1.4, DOUBLE=1.5; // marks left by a support stay longer
const HEROES={
  ilvara:{name:'Ilvara',title:'Crimson Empress',role:'DPS',job:'Finisher',col:'#d8323c',hp:100,cd:12,voice:.95,sig:'world',
    line:'Waits for the marks, then blows them all up.',how:'Let the supports mark the boss first. Swap to her, use the skill and fire.',
    skill:["Crown's Verdict",'For 5 seconds she deals 50% more damage. Her next hit is a Burst.'],ult:['Final Decree','A giant golden sword falls on the boss and sets off every mark.'],
    talents:[['No Mercy','Her hits on weak spots and crystals deal 30% more.'],['Blood Tax','Every Burst fills 10% of her ultimate.'],['Last One Standing','She deals 20% more damage for each fallen teammate.']],
    pair:["Empress's Toll",'With Worldender, her Bursts are 25% stronger.']},
  nyra:{name:'Nyra',title:'Moon Oracle',role:'Support',job:'Guardian',col:'#4a63c8',hp:130,cd:12,voice:1.12,sig:'tide',
    line:'Keeps everyone alive and makes them hit harder.',how:'Use her skill just before a big attack lands, then swap: the damage boost stays.',
    skill:['Moon Veil','A shield blocks one hit for 3 seconds. The whole team deals 20% more damage for 7 seconds.'],ult:['Full Moon','Heals every hero by 50. The team deals 40% more damage for 8 seconds.'],
    talents:[['Moonlight','While she lives, the hero who fights heals slowly.'],['Broken Veil','When the shield ends it strikes the boss. Much harder if it blocked a hit.'],['Second Dawn','Once per fight, Full Moon brings a fallen hero back with 50 health.']],
    pair:['High Tide','With Tidepiercer, each Tide Serpent heals the whole team by 6.']},
  lumi:{name:'Lumi',title:'Dream Witch',role:'Support',job:'Hexer',col:'#7c4a9e',hp:90,cd:13,voice:1.4,sig:'lantern',
    line:'Slows the boss and stacks marks twice as fast.',how:'Use her skill, then cover the boss in marks while it is slow.',
    skill:['Dream Hour','The boss and its shots are slowed for 4 seconds.'],ult:['Endless Night','The boss sleeps for 4.5 seconds and takes 60% more damage.'],
    talents:[['Lullaby','While she lives, all skills come back 25% faster.'],['Nightmare','A slowed or sleeping boss gets twice as many marks.'],['Sweet Escape','Dash through an attack with her: her skill is ready again at once.']],
    pair:['Night Shift',"With Wraith Lantern, each Great Wraith fills everyone's ultimate by 8%."]} };
const CREW=Object.keys(HEROES);
const CORES=[
  {id:'echo',name:'Echo',desc:'Every 4th shot fires a second, stronger copy.'},
  {id:'over',name:'Overload',desc:'Hits fill a bar over the boss. Full: 110 extra damage.'},
  {id:'heavy',name:'Big Shot',desc:'Half as many shots, each hits 2.4 times as hard.'},
  {id:'close',name:'Close Call',desc:'Dash through an attack: 80% more damage for 4 seconds.'} ];
const BOSSES=[
  {id:'crab',name:'Sir Pinchalot',desc:'His claws block shots from the front. The sore spot is on the back of his shell.',medals:[9000,14500,21000]},
  {id:'gulp',name:'Baron Gulp',desc:'His back is armoured, his lantern is weak. Shoot him while he inhales and he chokes.',medals:[8000,12500,18000]},
  {id:'dummy',name:'Training Dummy',desc:'Does not fight back. Good for trying marks and Bursts.',medals:[10000,15500,22000]} ];
const FIRING=[['Hold to fire'],['Always firing']];
const OVER_DMG=110, WEAK=1.7, ARMOR=.5, CHOKE=230;
