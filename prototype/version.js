// The number of this version and what changed in each one. The newest stands first: add a row with every release. deploy.sh writes the build (the commit) into BUILD.
const BUILD='';
const CHANGES=[
 ['0.51','1 Jan 2027',['Expedition: stages are harder, and they get harder faster from stage to stage and from chapter to chapter.','Expedition: the first 3 cards are all from your partner. Later you can also get cards of the other partners. Who has cards in your deck flies with you, the button belongs to the partner you chose.','Expedition: New cards button, 3 times in the first chapter and 5 times in the others. After a defeat you can also give your last card back for a new choice.','Expedition: weapons and cores stay until the chapter ends, like team and partner.','A new hero arrives with a moving entrance after the light.','The winning pose is as large as the hero in the fight.','First lessons: no waiting after a flag, no invisible walls, no curtains at the sides.','Harbour: signs and frames are drawn in the pixels and colours of the harbour. New things get a red seal with an exclamation mark.']],
 ['0.50','1 Jan 2027',['Expedition: four new partners, Anselm, Odile, Tobias and Wren, with 28 new cards.','Expedition: you choose partner and team before the first card. They stay until the chapter ends or you reset it. Weapons and cores can still be changed between stages.','Harbour: a small Monolith floats over the Challenge arena.','Tour: Mara is whole again when her paper is at the top of the screen.']],
 ['0.49','31 Dec 2026',['Thin platforms: you jump through them, and shots pass through them, yours and those of the enemies.','Thick platforms and blocks: nobody gets through them, and they stop shots. You can hide behind them.','New Versus map with slopes, steps, blocks and a hill in the middle.','Expedition: flat arenas. At most two small platforms, always in the middle.','The bridge of Bases is a hill now. You can walk up on both sides.','The movement stick stays in its corner.','Options: version number, this list, and a way back to the start screen.','Rhea: her Pins are explained in simpler words.','The banner of a skill or an ultimate is drawn sharp, without pixels.']],
 ['0.48','31 Dec 2026',['Oren: the glass of his skill and the window of his ultimate can stand at the same time. A shot through both gets both bonuses.','Practice: the target stands on a platform. You can hit it from below or from the platform.']],
 ['0.47','31 Dec 2026',['Practice: only a fixed target, with a turret that you can switch on or off.','A picture to share after a finished Expedition chapter and after a won Challenge.']],
 ['0.46','31 Dec 2026',['New frames for the cores, and a Cores tab on the team page.','Practice: runs of 60 seconds with records.']],
 ['0.45','31 Dec 2026',['A new hero arrives with an animation of their own.']],
 ['0.44','31 Dec 2026',['Retry button in the pause.','New weapons and cores come out of a chained chest.','Calmer Challenge page.']],
 ['0.42','31 Dec 2026',['Film with music on the start screen.']],
 ['0.38','31 Dec 2026',['First film on the start screen.','All heroes have leaner arms and legs.']],
 ['0.37','31 Dec 2026',['The game is called Afterburst.','Painted frames, a guided first visit, simpler lessons in the Academy.']],
 ['0.36','30 Dec 2026',['Vesna, Rhea, Tali and Nyra: new looks and new skills.','Six cores for supports.','Play without internet.','Accounts: your progress on all your devices.']],
 ['0.35','30 Dec 2026',['Lumi, Casimir, Aurel and Oren: new looks and new skills.','The Academy teaches with goals.']],
 ['0.34','30 Dec 2026',['One difficulty for everybody, tested by a robot.','Two new weapons, day and night in the stages, enemies fall apart when beaten.']],
 ['0.33','29 Dec 2026',['Sia with her crown points.','Partners, cards with chance effects, outfits.']],
 ['0.30','27 Dec 2026',['Bases: a wider map with tunnels, healing and high platforms.','The Expedition grows with your cards.']] ];
const VERSION=CHANGES[0][0];
function changesPage(){ state='menu'; here('changes',changesPage); fill('changes',headOf('info','What is new',goBack,el('b','vernow',`Version ${VERSION}${BUILD?' · build '+BUILD:''}`)),el('div','verlist',...CHANGES.map(([v,day,L],i)=>el('article',i?'':'on',el('h2','','Version '+v,el('small','',day)),el('ul','',...L.map(s=>el('li','',s)))))));  }
// From the options back to the first page with the film
function startPage(){ hail=!PLANLESS; home(); }
const verBox=()=>el('div','volume verbox',el('h2','','Game'),el('div','row',...PLANLESS?[]:[btn('tostart','home','Start screen',startPage)],btn('verbtn','info',`Version ${VERSION}: what is new`,changesPage)),el('small','',BUILD?'Build '+BUILD:''));
