# What was asked for: name -> [prompt, seconds, takes]. Voices: hero -> [preset voice, stability, {word: line}]. Music: name -> prompt.
# Entries that a later round replaced stay here as a record: build.py says which take is used.
S=', cinematic fantasy game sound effect, clean, isolated, no music'
FX={
 # weapons: shot, charged shot, impact
 'world':['Heavy sci-fi plasma cannon shot, deep sub-bass thump with a smooth electric energy bloom, one single shot',1.0,3],
 'big_world':['Huge supernova plasma cannon firing, short charging surge then a massive deep bass launch, one single shot',1.8,2],
 'boom':['Big soft plasma explosion, deep round low-frequency boom with a warm airy tail, one single explosion, no crackle',1.6,3],
 'boom_big':['Gigantic supernova explosion, enormous deep sub-bass blast wave, shimmering energy debris, long soft tail, one single explosion',2.8,2],
 'tide':['One tiny soft water dart, very short gentle liquid flick, delicate, close',.5,6],
 'big_tide':['Spinning water drill launching, powerful rushing twisting water jet, whoosh',1.6,1],
 'hit_tide':['One small soft water droplet splash on armour, very short, gentle',.5,3],
 'lantern':['Breathy ghost flame released, soft ethereal whoosh of spirit fire with a faint airy whisper, one shot',.9,4],
 'haunt':['Ghost flame touching its target, short soft fiery puff with a hollow spectral echo',.7,3],
 'big_lantern':['Dark soul vortex opening, swirling ghostly winds sucking inwards then a deep hollow burst',2.0,1],
 'beam_on':['Prismatic light beam weapon switching on, quick bright crystalline energy surge upwards',.7,1],
 'beam':['Steady continuous beam of light, smooth warm crystalline energy hum with gentle shimmer, constant level, no pulsing',5.0,2],
 'beam_off':['Prismatic light beam weapon switching off, short soft glassy energy fade downwards',.7,1],
 'big_prism':['Magic ring of light thrown like a spinning glass halo, bright singing crystal whoosh',1.3,1],
 'day':['Golden light rifle, one sharp crisp crack with a warm glowing tail, single shot',.7,4],
 'big_day':['Radiant sun shot, powerful warm golden energy blast with a bright brassy bloom, one single shot',1.4,1],
 'facet':['Crossbow release, taut string snap with a clear glass ping, one single shot',.8,4],
 'reed':['One soft short breathy bamboo flute pulse, gentle magical puff of air, single note',.5,4],
 'hit':['Short solid energy impact on metal armour, tight muted thud, one hit',.5,4],
 'weak':['Critical hit on a crystal weak point, short bright glassy crack with a punchy thump, one hit',.5,3],
 'clink':['Projectile deflected by hard stone shield, short dull metallic ricochet, one hit',.5,3],
 'pop':['Energy overload discharge, punchy electric burst with a deep thump',1.0,1],
 # marks
 'burst':['Magical detonation, tight deep impact with a burst of bright shattering energy, one single hit',1.6,2],
 'burst2':['Massive double magical detonation, two rapid deep impacts then a brilliant shattering crystal and thunder bloom',2.4,1],
 'chime':['Magic crystal planted and ringing, one clear glass chime with shimmer',1.2,1],
 # skills and ultimates
 'skill_ilvara':['Royal power awakening, blades drawn and circling with a regal low brass swell and golden energy',1.8,1],
 'skill_nyra':['Moonlight shield forming, soft shimmering silver barrier rising with airy glass harmonics',1.8,1],
 'skill_lumi':['Time slowing down, dreamy reversed clockwork ticks bending down in pitch with violet mist',2.0,1],
 'skill_rhea':['Line of blazing sunlight cutting through the air, fast searing golden energy slash',1.6,1],
 'skill_oren':['Glass being cut then a large crystal snapping into place, precise bright ring',1.5,1],
 'skill_tali':['Gentle healing magic, warm temple bell and soft rising breeze',1.8,1],
 'ult_ilvara':['Giant gate in the sky opens and a colossal golden sword is summoned, epic rising power with choir-like resonance and metal ring',2.6,1],
 'decree':['Colossal sword crashing into the ground, enormous metallic impact with deep earth-shaking boom and ringing steel',2.6,1],
 'ult_nyra':['Full moon rising, majestic warm swell of silver light with deep soft choir-like resonance and bells',3.4,1],
 'ult_lumi':['Endless night falls, everything sinks into deep darkness, huge soft low drop, dreamy music-box shimmer fading',3.4,1],
 'ult_rhea':['Blazing sun disc ignites overhead and strikes down, roaring solar fire and a massive radiant explosion',3.2,1],
 'ult_oren':['Great stained glass rose window assembling, many glass panes locking together, then a radiant resonant burst',3.2,1],
 'ult_tali':['Sacred sanctuary barrier opens, great temple gong with calm protective wind and warm resonance',3.4,1],
 'veil':['Magic shield bursting outwards, glassy shockwave with a soft deep thump',1.2,1],
 # movement and body
 'swap':['Fast teleport arrival, quick airy magic whoosh with a soft landing accent',.7,2],
 'dash':['Very quick air dash, short sharp cloth and wind whoosh',.5,3],
 'dodge':['Time slows after a narrow dodge, whoosh passing close then a deep soft slow-motion bass drop with shimmer',1.5,1],
 'jump':['Light agile jump, short soft cloth flutter and puff of air',.5,3],
 'land':['Light boots landing on stone, one short soft thud',.5,3],
 'hurt':['Character hit by a heavy blow, short punchy body impact with a dull energy crack',.6,2],
 'fall':['Hero defeated, heavy slow low impact and a sinking dark whoosh fading',2.0,1],
 # bosses
 'tele':['Danger warning before an attack, short tense low metallic swell rising, ominous',.8,2],
 'slam':['Giant creature smashing the stone ground, heavy deep impact with rubble',1.4,2],
 'rush':['Huge heavy creature charging past at high speed, deep rumbling whoosh',1.5,1],
 'spit':['Large creature spitting a cluster of heavy water bubbles, wet deep burst',.8,1],
 'lamp':['Glowing orb released, soft eerie deep water light pulse',.7,1],
 'inhale':['Gigantic sea monster inhaling a huge vortex of air and water, growing suction roar',2.5,1],
 'choke':['Giant sea monster choking and coughing, deep wet guttural gag, stunned',1.5,1],
 'rage':['Boss becomes furious, ominous deep war horn braam with trembling low drums',2.4,1],
 'fist':['Colossal stone fist slamming into the ground, heavy granite impact with deep sub boom and crumbling rock',1.6,2],
 'prismbeam':['Enormous sweeping crystal laser beam, roaring intense focused energy with deep hum',2.6,1],
 'stone':['Wall of heavy stone blocks grinding and launching fast through the air, deep rocky rumble whoosh',1.2,2],
 'gather':['Floating obsidian blocks breaking apart and gathering magnetic energy, low rising stone rumble',1.6,1],
 'shard':['Sharp crystal shard shot through the air, short icy glass whistle, one shot',.6,3],
 'crumble':['Stone colossus cracks open and stalls, rock splitting with a resonant power-down',2.0,1],
 'toll_low':['Huge ancient bronze bell struck once, very low dark toll, with a heavy shockwave rumble',3.0,1],
 'toll_high':['Large bronze bell struck once, high piercing ominous toll with a focused energy beam behind it',2.4,1],
 'toll_hammer':['Massive iron bell hammer crashing down on stone, brutal metallic strike with ringing bronze',2.4,1],
 'crack_open':['Huge bronze bell cracking open, splitting metal groan with a flash of released energy',1.8,1],
 # stage
 'mob_warn':['Small mechanical enemy about to attack, short tense bronze ratchet and rising tone',.7,2],
 'mob_shot':['Bronze pipe weapon firing a dart, short hollow pneumatic puff with metal ring',.6,2],
 'mob_slide':['Metal machine sliding quickly over stone, short scraping whoosh',.9,1],
 'mob_shove':['Heavy iron shield thrust forward, blunt metal shove impact',.8,1],
 'mob_strike':['Beam of violet energy striking straight down, quick electric thunder crack with bell overtone',1.0,1],
 'mob_die':['Small bronze machine breaking apart, short metal clatter and violet energy release',1.1,2],
 'gate':['Magical wall of light closing, low humming energy barrier swell with a soft lock',2.0,1],
 'bell':['One clear beautiful bronze harbour bell note, pure tone, struck once, long gentle decay',3.0,1],
 # menu and results
 'click':['Elegant menu button, one very short soft wooden and crystal tap',.5,2],
 'start':['Battle begins, short taiko drum hit with a rising metallic shimmer',1.4,1],
 'win':['Triumphant orchestral victory sting, short heroic brass and strings with taiko and bright bells, resolved ending',4.0,2],
 'lose':['Somber defeat sting, low strings and one distant bell, slowly fading',3.5,1],
}
STYLE={'win':1,'lose':1,'bell':1,'start':1} # these may be musical
def prompt(n): return FX[n][0]+(', cinematic fantasy game sound, clean' if n in STYLE else S)
# Voices: words of the game. The file of a line is <hero>.<word><number>.<take>. Lines of round 13 (enter, skill, ult, fall, hurt and the announcer) have takes n0, n1...; dodge and win are older.
# NAMED lists the lines that contain the name of a skill or an ultimate: drop them if a name changes (SKIPLINE in sound.js, no rebuild needed).
VOICE={
 'ilvara':['Alice',.3,{'enter':['[commanding, fast] Kneel!','[commanding, fast] My turn!','[commanding, fast] Bow down!','[commanding, fast] Stand aside!'],
   'skill':['[commanding shout, confident] Come BACK to me!','[confident, a proud smile, loud] Those are MINE!','[shouting a command] RETURN!'],
   'ult':['[screaming a furious battle cry] HYAAAAAAH!','[shouting at full force] HAAAH! FINAL DECREE!','[roaring with rage] FINAL DECREE!!','[screaming with rage] KNEEL, ALL OF YOU!'],
   'fall':['[screams in pain] AAAARGH!','[cries out in pain] NO! AAAH!','[cries out in agony] UAAAGH!'],'hurt':['[grunts in pain] Ugh!','[angry grunt] Tch!','[gasps in pain] Hah!'],
   'dodge':['[cold] Too slow.'],'win':['[proud] As I decreed.']}],
 'nyra':['Sarah',.5,{'enter':['[firm, fast] Right here!','[firm, fast] Stand back!','[firm, fast] Moonrise!','[firm, fast] I see you!'],
   'skill':['[shouting forcefully] MOON VEIL!','[shouting forcefully] SHIELDS UP!','[shouting forcefully] HAH! NOT TODAY!'],
   'ult':['[screaming a battle cry] HAAAAAAAH!','[shouting at full force] HAAAH! FULL MOON!','[screaming with power] FULL MOON!!','[screaming with power] RISE AND BURN!'],
   'fall':['[screams in pain] AAAAAH!','[cries out in pain] NO! AAAH!','[cries out in agony] UAAAH!'],'hurt':['[grunts in pain] Agh!','[grunts in pain] Ngh!','[gasps in pain] Hah!'],
   'dodge':['[calm] I saw that.'],'win':['[calm] As the stars foretold.']}],
 'lumi':['Lily',.4,{'enter':['[mischievous, fast] Boo!',"[mischievous, fast] Nap's over!",'[mischievous, fast] My turn!','[mischievous, fast] Wake up!'],
   'skill':['[shouting, gleeful and wicked] MINE NOW!','[shouting, gleeful and wicked] SHADOW, GO!','[shouting, gleeful and wicked] HAH! STOLEN!'],
   'ult':['[screaming a wild battle cry] YAAAAAAAH!','[shouting at full force] HAAAH! ENDLESS NIGHT!','[screaming madly] ENDLESS NIGHT!!','[screaming madly] LIGHTS OUT, ALL OF YOU!'],
   'fall':['[screams in pain] AAAAAH!','[cries out in pain] NO! AAAH!','[cries out in agony] KYAAAH!'],'hurt':['[yelps in pain] Ow!','[grunts in pain] Ugh!','[gasps in pain] Eek!'],
   'dodge':['[amused] Only a dream.'],'win':['[amused] Sleep well, monster.']}],
 'rhea':['Jessica',.3,{'enter':['[excited, fast] On it!','[excited, fast] My turn!',"[excited, fast] Let's go!",'[excited, fast] Rhea here!'],
   'skill':['[shouting aggressively] SUNSTROKE!','[shouting aggressively] TAKE THIS!','[shouting aggressively] HAH! BURN!'],
   'ult':['[screaming a furious battle cry] RAAAAAAAH!','[shouting at full force] HAAAH! HIGH NOON!','[screaming with fury] HIGH NOON!!','[screaming with fury] BURN IT ALL DOWN!'],
   'fall':['[screams in pain] AAAAAH!','[cries out in pain] NO! AAAH!','[cries out in agony] UAAAGH!'],'hurt':['[grunts in pain] Ugh!','[grunts in pain] Agh!','[gasps in pain] Hah!'],
   'dodge':['[excited] Missed me!'],'win':['[excited] Victory at dawn!']}],
 'oren':['George',.4,{'enter':['[gruff, fast] To work!','[gruff, fast] Step aside!','[gruff, fast] My turn!','[gruff, fast] Right, then!'],
   'skill':['[shouting forcefully] SHOOT THROUGH IT!','[shouting forcefully] GLASS UP!','[shouting forcefully] HAH! HOLD!'],
   'ult':['[roaring a battle cry] RAAAAAAAGH!','[shouting at full force] HAAAH! ROSE WINDOW!','[roaring with power] ROSE WINDOW!!','[roaring with power] GIVE THEM EVERYTHING!'],
   'fall':['[screams in pain] AAAARGH!','[cries out in pain] NO! AAAGH!','[cries out in agony] UAAAGH!'],'hurt':['[grunts in pain] Oof!','[grunts in pain] Argh!','[grunts in pain] Ngh!'],
   'dodge':['[dry] Not a scratch.'],'win':['[warm] Fine work, everyone.']}],
 'tali':['Matilda',.5,{'enter':['[firm, fast] Hold fast!','[firm, fast] Stand firm!','[firm, fast] With me!',"[firm, fast] I'm here!"],
   'skill':['[shouting forcefully] MEND!','[shouting forcefully] GET UP!','[shouting forcefully] HAH! FIGHT ON!'],
   'ult':['[screaming a battle cry] HAAAAAAAH!','[shouting at full force] HAAAH! SANCTUARY!','[screaming with power] SANCTUARY!!','[screaming with power] NO ONE FALLS!'],
   'fall':['[screams in pain] AAAAAH!','[cries out in pain] NO! AAAH!','[cries out in agony] UAAAH!'],'hurt':['[grunts in pain] Agh!','[grunts in pain] Ugh!','[gasps in pain] Hah!'],
   'dodge':['[calm] Like the wind.'],'win':['[warm] Rest well, friends.']}],
 'casimir':['Daniel',.4,{'enter':['[suave, amused, fast] Gentlemen!','[suave, amused, fast] Allow me!','[suave, amused, fast] My table!','[suave, amused, fast] Good evening!'],
   'skill':['[shouting, confident] PUT IT ON MY ACCOUNT!','[shouting, confident] ON CREDIT!','[shouting, confident] HAH! PAID IN FULL!'],
   'ult':['[roaring a battle cry] RAAAAAAAGH!','[shouting at full force] HAAAH! BANKRUPTCY!'],
   'fall':['[screams in pain] AAAARGH!','[cries out in pain] NO! AAAGH!','[cries out in agony] UAAAGH!'],'hurt':['[grunts in pain] Agh!','[grunts in pain] Ngh!','[angry grunt] Tch!'],
   'dodge':['[amused] Put it on the bill.'],'win':['[satisfied, amused] A pleasure doing business.']}],
 'aurel':['Liam',.35,{'enter':['[cheerful, fast] And one, two!','[cheerful, fast] Catch the beat!','[cheerful, fast] My solo!',"[cheerful, fast] Let's play!"],
   'skill':['[shouting, joyful] ON THE BEAT!','[shouting, joyful] KEEP TIME!','[shouting, joyful] HAH! LOUDER!'],
   'ult':['[screaming a joyful battle cry] YEAAAAAAH!','[shouting at full force] HAAAH! FINALE!'],
   'fall':['[screams in pain] AAAAAH!','[cries out in pain] NO! AAAH!','[cries out in agony] UAAAH!'],'hurt':['[grunts in pain] Ow!','[grunts in pain] Ugh!','[gasps in pain] Hah!'],
   'dodge':['[laughing] Off beat!'],'win':['[laughing, happy] Encore, anyone?']}],
}
NAMED=['skill0','ult1','ult2'] # the same for every hero
ROUND13=('enter','skill','ult','fall','hurt'); STAB={'ult':0.,'fall':0.,'skill':.2,'hurt':.2} # low: more feeling, less control
CALLER='Charlie'; A='[screaming like a ring announcer, fast] ' # five voices were compared (Brian, Bill, Callum, Charlotte, Charlie): this one shouts the highest and brightest, so a phone carries it
CALL={'three':A+'THREE!','two':A+'TWO!','one':A+'ONE!','go':A+'GO!!','victory':A+'VICTORY!','time':A+'TIME!','defeated':A+'DEFEATED!','clear':A+'STAGE CLEAR!','record':A+'NEW RECORD!'}
X=' Instrumental only: no vocals, no voice samples, no choir, no orchestra, no strings, no flute, no bells, no ethnic or folk instruments, no taiko. Modern, dry, loud and punchy studio mix that stays clear on a small phone speaker: strong mids, snappy snare, bass with audible growl. Starts immediately at full energy, no intro, no breakdown, no fade, no ending: constant energy from the first to the last second so it can be looped.'
MUSIC={
 'fight':'Aggressive drum and bass and breakbeat metal for a fast arena fight in a video game. Exactly 170 BPM, 4/4, strict steady tempo from start to finish, E minor. Relentless fast chopped breakbeat drums with hard snare on two and four, distorted palm-muted electric guitar riffs, snarling reese synth bass, short catchy synth lead stabs. Frenzied, adrenaline, urgent, cocky.'+X,
 'rage':'Final seconds of a fast arena fight in a video game: maximum intensity drum and bass metal. Exactly 170 BPM, 4/4, strict steady tempo from start to finish, E minor. Double-time breakbeat with pounding double kick drums and crash cymbals, wall of heavily distorted tremolo-picked electric guitars, screaming lead guitar, overdriven saw synth bass, alarm-like synth stabs on every bar. Furious, desperate, overwhelming, the densest and loudest part of the whole soundtrack.'+X,
 'rage2':'Extreme breakcore drum and bass mixed with thrash metal for the last twenty seconds of an arena fight in a video game. Exactly 172 BPM, 4/4, strict steady tempo from start to finish, E minor. Hyperactive sixteenth-note amen-style drum chops, blast beats and constant crash cymbals, two walls of screaming high-gain electric guitars with fast shredding lead in the high register, shrill distorted acid synth and siren stabs, clipped saw bass. Chaotic, white-hot, frantic, everything in the red, far more notes and more treble than a normal battle track.'+X,
 'menu':'Cool confident menu theme for a fighting video game: heavy groovy breakbeat and rock hybrid. Exactly 105 BPM, 4/4, strict steady tempo from start to finish, E minor. Fat head-nodding drums, gritty synth bass line, clean muted electric guitar licks with a few distorted power chords, dark analog synth pads low in the mix. Swagger, tension before a fight, relaxed but dangerous.'+X,
 'stage':'Running stage theme for an action video game: funky breakbeat rock. Exactly 145 BPM, 4/4, strict steady tempo from start to finish, E minor to G major. Tight funky breakbeat drums, slap and overdriven electric bass, choppy wah and crunch rhythm guitars, bright catchy synth lead hook, driving forward motion. Energetic, cheeky, unstoppable.'+X,
}
# Second round. The first wordings with "deep sub-bass" gave sounds that a phone cannot play (almost everything under 60 Hz) or that were nearly silent.
AGAIN={
 'world':['Plasma cannon shot in an anime game, punchy thump with crackling electric energy and a bright whoosh, loud, one single shot',1.0,2],
 'boom':['Fiery magic explosion, loud punchy blast with roaring airy tail, one single explosion',1.6,3],
 'boom_big':['Huge magic explosion, loud roaring blast wave with rumbling debris and glittering energy, one single explosion',2.8,2],
 'big_day':['Loud laser cannon blast with a bright ringing golden tail, one single shot',1.4,2],
 'day':['Loud sci-fi laser rifle shot, crisp crack with a warm ringing tail, one single shot',.7,3],
 'hit':['Loud punch impact with a small metal crunch, one hit',.5,3],
 'hit_tide':['Water splash, one small splat, close and loud',.5,3],
 'tide':['Water droplet plop with a quick swish, close and loud',.5,3],
 'clink':['Bullet ricochet off stone, loud metal ping, one hit',.5,2],
 'lamp':['Magic orb launch, bubbly soft energy pop, loud and close',.7,2],
 'mob_shove':['Metal shield bash, loud clang with a heavy thud, one hit',.8,2],
 'mob_shot':['Blowgun dart shot from a metal pipe, loud hollow thoop, one shot',.6,2],
 'land':['One footstep of a boot landing on stone, loud and close',.5,2],
 'burst':['Magic crystal bomb detonating, loud bright shatter with a punchy explosion, one single hit',1.6,3],
 'beam_off':['Energy beam powering down, quick falling glassy whoosh, loud',.7,2],
 'haunt':['Ghost flame hit, quick fiery whoosh with a spooky airy echo, loud',.7,2],
 'dodge':['Bullet passing by in slow motion, whoosh slowing down with a shimmering tail',1.4,1],
 'gate':['Force field barrier switching on, electric humming swell that locks, loud',2.0,1],
 'bell':['Church bell rung once, one single clear strike, loud',3.0,2],
 'chime':['Magic crystal chime, bright glassy ding with sparkling tail, loud',1.2,2],
}
AGAIN.update({
 'reed':['Short staccato bamboo flute note, soft and breathy, one single quick toot',.5,3],
 'veil':['Glass energy shield shattering outwards, bright burst with a soft thump, loud',1.2,2],
 'skill_nyra':['Magic barrier spell, shimmering silver sparkles swelling into a soft glassy shield, loud',1.8,2],
 'skill_tali':['Healing spell, warm rising sparkles with a small temple bell and a gentle breeze, loud',1.8,2],
 'ult_tali':['Holy protection spell, big temple gong strike with a warm swelling glow of light, loud',3.2,2],
 'ult_rhea':['Giant fireball falling from the sky and exploding, roaring fire whoosh then a bright blast, loud',3.0,1],
 'big_prism':['Spinning magic disc thrown, fast whirring crystalline whoosh with a ringing tail, loud',1.3,2],
 'start':['Two big taiko drum hits, cinematic, loud',1.4,2],
 'big_lantern':['Dark ghostly vortex spell, howling spirit wind swelling into a hollow magical burst, loud',2.0,1],
})
AGAIN.update({
 'fist':['Boulder smashing onto rock, loud crunching stone impact with flying debris, one hit',1.5,3],
 'gather':['Rocks scraping and floating up, gritty stone grinding with rising magical hum, loud',1.6,2],
 'rush':['Large armoured beast charging past, loud galloping rush of wind and stomps',1.5,2],
})
# Round 13: files .n0 and up. The starters fire real weapons, the end of a fight is modern rock and electronics, and there is a count.
_G=' Dry, close, very fast attack, no sci-fi, no laser, no music'
NEW={
 # round 34: the two new weapons
 'cinder':['Heavy double-barrel shotgun blast mixed with a burst of furnace fire, brutal short boom with crackling embers.'+_G,.8,4],
 'big_cinder':['Heavy iron cannon launching a lump of molten metal, huge punchy boom with a hot roaring tail.'+_G,1.3,3],
 'gale':['One tiny fast air dart fired from a steel pipe, very short sharp dry pfft with a hard metallic tick.'+_G,.5,5],
 'big_gale':['One fast slicing wind blade launched, sharp metallic whoosh cutting through the air.'+_G,.8,3],
 'day':['Single gunshot from an assault rifle, sharp loud supersonic crack with a punchy body and short tail.'+_G,.6,5],
 'reed':['Single shot from a small light carbine, dry snappy crack with the mechanical click of the bolt, very short.'+_G,.5,5],
 'facet':['Heavy crossbow fired, hard mechanical snap of the steel trigger and string, instantly followed by a short glass shard hit.'+_G,.6,5],
 'big_day':['Single shot from a heavy anti-materiel sniper rifle, massive bang with a hard crack and rolling echo.'+_G,1.6,4],
 'carbine':['Loud gunshot from a small semi-automatic pistol calibre carbine, one dry snappy bang, close microphone, almost no echo, real firearm recording',.5,5], # for reed: the takes above are only the click of the bolt
 'glass':['One small glass shard breaking on impact, short bright crisp glass hit, close, dry, real recording',.5,3], # lies under facet
 'gohit2':['Loud bright electric guitar power chord stab with snare and crash cymbal hit at the same moment, hard rock band accent, one single hit, ringing out',1.6,4],
 'count':['Countdown tick for a fighting game, one short hard electronic percussive blip with a metal click, single hit',.5,3],
 'gohit':['Fight start impact, one massive distorted electric guitar power chord stab together with a huge punchy drum and electronic bass hit, single hit',1.6,4],
 'start':['Quick electronic riser with a reversed cymbal ending in one hard punchy breakbeat drum hit, modern fighting game',1.4,3],
 'win':['Short victory jingle of a modern fighting game, triumphant distorted electric guitar power chords rising in E major, fast breakbeat drum fill, synth bass, ends on one big ringing final chord, rock band, instrumental',4.5,4],
 'lose':['Short defeat jingle of a modern fighting game, heavy distorted electric guitar chords falling step by step in E minor, slowing drums, detuned synth bass, ends on one dark low ringing chord, rock band, instrumental',4.2,4],
 'sting_clear':['Short stage clear jingle of a modern action game, funky electric guitar riff with slap bass and breakbeat drums, bright synth hook, ends on one tight happy final chord, instrumental',3.8,4],
}
STYLE.update({n:1 for n in('count','gohit','gohit2','start','win','lose','sting_clear')})
# Round 14: the prologue and the servants of stages 2 to 5. Files .n0 and up as well.
_M=' Loud, close, clear on a phone speaker'
STAGES={
 'mob_lid':['Heavy cast iron lid popping open on its hinge, one short bright metallic clank with a tiny puff of steam.'+_M,.6,4],
 'mob_burn':['Glowing hot coal thrown onto stone, one crunchy thud, instantly bursting into flames with a fiery hiss and crackle.'+_M,1.2,4],
 'mob_dive':['Mechanical iron bird diving down fast, rushing metal wing blades slicing the air, falling whistling whoosh.'+_M,1.0,4],
 'mob_banner':['Large heavy cloth banner snapping open in the wind, one sharp fabric flap followed at once by one small bright gong strike.'+_M,1.6,4],
 'mob_mortar':['Hollow metal tube mortar launching a shell, one short coughing metallic thoomp.'+_M,.7,4],
 'mob_shell':['Mortar shell landing and exploding on stone, one punchy compact blast with scattering gravel and metal bits.'+_M,1.2,4],
 'mob_gallop':['Clockwork iron horse galloping at full speed on stone, fast even rhythm of metal hooves with ticking gears, steady, constant loudness.'+_M,2.0,4],
 'mob_lance':['Armoured knight lance charge, fast rushing metal whoosh rising to a sharp piercing steel ring.'+_M,1.1,4],
 'mob_song':['Ghostly female soprano behind a porcelain mask holding one single threatening tone, eerie, hollow, cold, slowly swelling, solo voice, no words.'+_M,1.8,4],
 'mob_orb':['Magic glass orb bursting, one bright airy pop with glittering splinters.'+_M,.7,4],
 'unload':['An empty rifle magazine is pulled out, short dry metal click and slide, close microphone.'+_M,.6,4],
 'reload':['A fresh rifle magazine snaps in and the bolt closes, two quick crisp metal clicks, weapon ready, close microphone.'+_M,.7,4],
 'pistol':['Single gunshot from a small light training pistol, short dry snappy pop, close microphone, almost no echo, real firearm recording',.5,6],
 'pickup':['Picking up a rifle, quick metal and leather grab followed by one crisp weapon ready click.'+_M,.8,4],
 'learn':['Soft bright success chime, two quick rising glass bell notes with a gentle sparkle, warm and friendly, short',1.2,4],
 'toll':['One gigantic ancient bronze cathedral bell struck once, slow, majestic, rich bright overtones, very long ringing decay.'+_M,5.0,4],
 'chain_snap':['Huge iron chain snapping under tension, violent metal crack, links whipping and rattling, then a bronze bell tearing loose with a groaning clang.'+_M,2.2,4],
}
NEW.update(STAGES); STYLE.update({n:1 for n in('mob_song','learn','toll')})
# Prologue: spoken, by the same voices. id: [hero, stability, line]. Files raw/line/<id>.n0.mp3 and up. They lie in their own file, lines.mp3, which is loaded only for the prologue.
LINES={
 'rhea_1':['rhea',.3,"[quietly, stunned] The ninth bell... it's walking away."],
 'rhea_2':['rhea',.2,'[shouting after someone, outraged] That is our bell. Hey! Come back here!'],
 'rhea_3':['rhea',.3,'[confident, grinning] Daybreak. Now we are talking.'],
 'oren_1':['oren',.4,'[warm, gruff] You break things, I fix things. Call me in.'],
 'oren_2':['oren',.4,'[warm, gruff] The glass stays. Back to you!'],
 'tali_1':['tali',.5,'[caring, calm] You are hurt. Let me take over for a moment.'],
 'tali_2':['tali',.5,'[encouraging, calm] Now all three of us, one after the other.'],
 'rhea_5':['rhea',.3,'[determined, energetic] There it is. All together!'],
 'rhea_6':['rhea',.3,'[relieved, then serious] One bell down. The others are still ringing.'],
}
# Music of the prologue and of stages 2 to 5: the same drums and guitars, each with its own colour. .n0 and up.
_C=' Instrumental only: no singing, no lyrics, no spoken words, no rap. Modern, dry, loud and punchy studio mix that stays clear on a small phone speaker: strong mids, snappy snare, bass with audible growl. Starts immediately at full energy, no intro, no breakdown, no fade, no ending: constant energy from the first to the last second so it can be looped.'
MUSIC.update({
 'causeway':'Running stage theme for an action video game, a lantern market on a high bridge at sunset: drum and bass with metal guitars and medieval market colour. Exactly 150 BPM, 4/4, strict steady tempo from start to finish, A harmonic minor. Fast tight breakbeat with snare on two and four, layered with driving hand percussion (darbuka, frame drum, finger cymbals), palm-muted distorted guitars, growling electric bass. A nimble plucked oud riff and a buzzing hurdy-gurdy melody trade the catchy lead hook. Warm, driving, daring, on the run.'+_C,
 'foundry':'Hard stage theme for an action video game, a royal iron foundry with roaring furnaces: heavy industrial drum and bass metal. Exactly 166 BPM, 4/4, strict steady tempo from start to finish, D minor. Pounding breakbeat with hard snare on two and four, rhythmic anvil strikes and clanking metal percussion as part of the beat, very low down-tuned chugging distorted guitars, grinding distorted synth bass, dark low male choir humming long wordless notes and low brass far behind. Brutal, hot, merciless, machine-like.'+_C,
 'ramparts':'Stage theme for an action video game, castle walls on a moonlit night under fire: tense orchestral drum and bass metal. Exactly 160 BPM, 4/4, strict steady tempo from start to finish, B minor. Fast rolling breakbeat with snare on two and four, relentless sixteenth-note staccato strings ostinato, bold french horn melody, tight palm-muted distorted electric guitars, growling bass, short bright harpsichord accents. Cold, urgent, heroic, breathless.'+_C,
 'prologue':'Opening theme of an action video game, the first morning in a harbour town: hopeful light breakbeat rock with bells. Exactly 118 BPM, 4/4, strict steady tempo from start to finish, G major. The first eight bars are sparse: only soft tubular bells and a plucked lute melody over a quiet hand drum. Then light crisp breakbeat drums, warm electric bass, clean and slightly crunchy electric guitars and gentle strings join and stay with even energy to the end. Bright, curious, brave, hopeful. Instrumental only: no singing, no lyrics, no choir. Dry clear studio mix that stays clear on a small phone speaker. No breakdown, no fade, no ending, so the later part can be looped.',
 'gate':'Stage theme for an action video game, an ancient sea gate below a castle on a violet night just before the final boss: dark ominous half-time drum and bass metal. Exactly 140 BPM, 4/4, strict steady tempo from start to finish, C sharp minor. Heavy half-time breakbeat with big snare on beat three, deep growling reese bass, slow crushing distorted guitar riffs, uneasy tremolo strings, distant dark bell strokes on the first beat of a phrase, cold glassy synth arpeggio. Brooding, huge, threatening, marching forward.'+_C,
})
MUSIC['foundry2']='Heavy industrial metal and drum and bass stage theme for an action video game: a giant iron forge full of fire. Exactly 164 BPM, 4/4, strict steady tempo from start to finish, D minor. In the foreground all the time: loud ringing blacksmith anvil hits on every second beat and clanking chains and hammers as percussion. Pounding breakbeat with double kick, down-tuned chugging distorted guitars, grinding distorted synth bass, deep monastic male choir holding dark wordless chords, low brass stabs. Brutal, hot, merciless, slow riffs over fast drums.'+_C # the first wording gave neither anvils nor choir
NEW.update({'whistle':['Steam tugboat whistle, two short cheerful toots, bright and loud',.9,3]})
NEW.update({ # second wordings
 'mob_banner':['Flag snapping loudly in a gust of wind, crisp cloth flap and flutter, then one small bright brass gong hit, close, no rumble.',1.4,8],
 'mob_lance':['Sword and armour rushing past at high speed, sharp metallic whoosh ending in a bright ringing blade scrape.'+_M,1.0,8],
 'pistol':['One loud bang from a toy-sized cap pistol, sharp crisp crack, bright, very short, close microphone, outdoor',.5,10],
 'mob_orb':['Glass ball shattering with a magical pop and sparkling splinters, loud, bright, one burst.'+_M,.7,8],
 'monks':['Low male monastic choir singing one single long unison note on oh, dark, steady, powerful basses and baritones, no melody, no words, stone hall',9.0,5], # so does this, tuned to the key
 'anvil':['Blacksmith hammer striking a large anvil once, loud bright ringing metal clang, dry, close',1.0,4], # laid over the music of the foundry
})
STYLE['monks']=1
STAGES.update({n:NEW[n] for n in('monks','mob_banner','mob_lance','pistol','mob_orb','anvil')})

# Round 15: what a hero says on the hero page, over the film of the entrance. Two lines each, longer and fiercer than the shouts of the fight. Files voice/<hero>.pick<i>.n<take>.mp3
PICK={
 'ilvara':['[slow, cold, menacing] Kneel... [screaming with rage] BEFORE YOUR EMPRESS!','[cold] I have never lost. [shouting furiously] AND I NEVER WILL!'],
 'nyra':['[dark, powerful] The moon has judged you. [shouting at full force] NOW FALL!','[shouting with power] THE TIDE... ANSWERS TO ME!'],
 'lumi':['[whispering wickedly] Sweet dreams... [screaming madly] YOU WILL NEVER WAKE UP!','[wicked laugh] Haha! [shouting madly] TIME IS MINE!'],
 'rhea':['[bitter, low] They burned my home. [screaming with fury] NOW IT IS MY TURN!','[screaming a battle cry] FOR VERIDIA! HAAAAAAH!'],
 'oren':['[growling, low] I have broken bigger things... [roaring] THAN YOU!','[roaring with rage] EVERYTHING SHATTERS!'],
 'tali':['[low, dangerous] No one falls... [shouting at full force] WHILE I STAND!','[shouting with power] THE RIVER DOES NOT YIELD! HAAAH!'],
}

# Round 16. The shouts at the end of the lines of the hero page sounded acted: the hero page now speaks calmly, and a cry of rage is a sound of its own, only in the fight.
# Files voice/<hero>.calm<i>.n<take>.mp3
CALM={
 'ilvara':['[calm, cold, quiet] Kneel. It will hurt less.','[calm, proud, low] The throne was never empty.'],
 'nyra':['[soft, dark, calm] The tide always comes back.','[calm, cold] Look up. The moon already knows.'],
 'lumi':['[whispering, amused] Your time is up, little ones.','[bored, playful, quiet] Wake me when it gets interesting.'],
 'rhea':['[low, determined, quiet] I walked through that fire. I can do it again.','[low, tired, determined] One more sunrise. That is all I need.'],
 'oren':['[low, gravelly, calm] Everything breaks. I just choose where.','[warm, low, calm] Measure twice. Strike once.'],
 'tali':['[calm, warm, firm] No one falls while I stand.','[quiet, calm] Still water runs deepest.'],
}
# Cries of rage from the model for sound effects, not from the speaking voices. Files fx/rage_<hero>.b<take>.mp3
CRY={'ilvara':'deep adult woman, proud warrior queen','nyra':'adult woman with a clear strong voice','lumi':'young adult woman, mad and shrill, half laughing','rhea':'adult woman, hoarse, tired and furious soldier','oren':'big adult man with a deep gravelly voice','tali':'adult woman with a warm strong voice'}
CRYTEXT='Real {}, furious battle roar with full force from the chest and torn throat, one single long attack shout, rough, breaking with rage, close microphone, dry, loud, no music, no words'
RUSH_X=' Instrumental only: no vocals, no voice samples, no choir, no orchestra. Modern, dry, loud and punchy studio mix that stays clear on a small phone speaker: strong mids, snappy snare, bass with audible growl. Starts immediately at full energy, no intro, no breakdown, no fade, no ending: constant energy from the first to the last second so it can be looped.'
MUSIC['blitz']='Time attack theme for a frantic run and gun action video game: explosive hardcore punk rock and rave breakbeat hybrid. Exactly 176 BPM, 4/4, strict steady tempo from start to finish, F sharp minor. Galloping live drums with constant driving ride and snare rolls, fast down-picked distorted guitar riff, a very catchy shrill synth lead melody that keeps climbing, pumping overdriven bass, short siren stabs. Euphoric, reckless, pure adrenaline, a race against the clock.'+RUSH_X
MUSIC['blitz2']='Adrenaline chase music for an arcade action video game: hard techno and big beat with metal guitars. Exactly 160 BPM, 4/4, strict steady tempo from start to finish, D minor. Pounding distorted four-on-the-floor kick, rolling acid bass line, sixteenth-note hi-hats, chugging syncopated electric guitar hook, bright rave synth stabs answering the guitar, big snare fills every eight bars. Unstoppable, sweaty, heart racing, triumphant.'+RUSH_X

# Round 17. The cries sounded like fear. Now the ultimate is announced by its name, shouted with confidence, as a fighter calls a move. Files voice/<hero>.name<i>.n<take>.mp3
NAMES={
 'ilvara':['[shouting a command, triumphant] FINAL DECREE!','[fierce, powerful, commanding yell] Final... DECREE!','[confident battle shout] FINAL DECREE!!'],
 'nyra':['[shouting a command, triumphant] FULL MOON!','[fierce, powerful, commanding yell] Full... MOON!','[confident battle shout] FULL MOON!!'],
 'lumi':['[shouting, gleeful and wicked] ENDLESS NIGHT!','[fierce, powerful, wicked yell] Endless... NIGHT!','[confident battle shout, grinning] ENDLESS NIGHT!!'],
 'rhea':['[shouting a command, triumphant] HIGH NOON!','[fierce, powerful, determined yell] High... NOON!','[confident battle shout] HIGH NOON!!'],
 'oren':['[shouting a command, booming] ROSE WINDOW!','[fierce, powerful, deep yell] Rose... WINDOW!','[confident battle shout, deep] ROSE WINDOW!!'],
 'tali':['[shouting a command, triumphant] SANCTUARY!','[fierce, powerful, protective yell] Sanc-tu-ARY!','[confident battle shout] SANCTUARY!!'],
}
# Round 34: the end of a stage is rock, not an orchestra. The Challenge has a caller of its own
NEW.update({
 'rock_clear':['Short heavy metal electric guitar power chord stab with one hard snare and crash cymbal hit, triumphant, tight, stops dead',1.6,4],
 'rock_win':['Triumphant heavy metal victory riff: distorted electric guitars, fast double kick drums, crash cymbals, rising lead guitar lick, ends on one huge ringing power chord',4.5,4],
 'rock_chal':['Epic thrash metal finale: furious double kick drum roll, wall of distorted electric guitars, screaming pinch harmonic lead, final massive power chord with crash cymbals ringing out',6.0,4],
 'rock_lose':['Heavy distorted electric guitar chord sliding down in pitch and dying in feedback, one slow heavy drum hit, defeat',2.6,3],
})
STYLE.update({'rock_clear':1,'rock_win':1,'rock_chal':1,'rock_lose':1})
BOLD='[deep, roaring, epic movie trailer voice, shouting] '
CALL2={v:{'challenge':BOLD+'CHALLENGE... COMPLETE!','record2':BOLD+'NEW... RECORD!!'} for v in('Brian','Callum','Bill','George')}

# Round 35: Casimir and Aurel, the new skills of Lumi and Oren, two weapons, and the end of a stage, which had been cut to 0.7 s
CALM.update({'casimir':['[calm, low, amused] Everybody pays in the end. I simply keep the list.','[suave, low, quiet] I owe nobody anything. Not any more.'],'aurel':['[relaxed, warm, smiling] Listen. The rain is already playing our song.','[quiet, smiling] One, two... and the sky comes in on three.']})
NAMES.update({'casimir':['[shouting a command, triumphant] BANKRUPTCY!','[fierce, powerful, commanding yell] Bankrupt-CY!','[confident battle shout] BANKRUPTCY!!'],'aurel':['[shouting, joyful and triumphant] FINALE!','[fierce, powerful, joyful yell] Fi-NA-LE!','[confident battle shout, laughing] FINALE!!']})
CRY.pop('casimir',None)
NEW.update({
 'rock_clear':['Triumphant heavy metal ending: short fast snare and tom fill, then two huge distorted electric guitar power chords with crash cymbals, the last chord rings out long and fades naturally',3.6,5],
 'pane':['Large pane of stained glass rising out of the ground and locking into a metal frame, bright resonant glass ring, one single event',1.3,3],
 'pane_break':['Big stained glass window shattering outwards, powerful bright crash with many falling shards, one single event',1.5,3],
 'ult_oren_up':['Gigantic cathedral rose window rising with deep stone rumble and radiant glass harmonics, then a loud resonant lock',2.4,2],
 'coin':['Small gold coin flipped with a thumb, one short bright metallic ping spinning in the air',.7,3],
 'coin_win':['Lucky gold coin lands, bright sparkling jackpot chime, two quick rising notes, short',.9,3],
 'shade':['Dark shadow spirit darting out, fast hollow whoosh with a ghostly inverted whisper and a soft punch, one shot',1.0,3],
 'debt':['Rubber stamp slammed on paper with a small burst of flame, dry punchy thud, very short',.6,3],
 'settle':['Violent fire explosion of a hundred burning papers, sharp blast with a hot roaring rush of flames, one single explosion',1.7,3],
 'beat':['One deep soft hand drum hit on a cajon box, warm low thump, dry, single hit',.5,3],
 'beat_hit':['Punchy tom drum hit fused with a crisp electric spark, single bright powerful hit',.7,3],
 'bolt':['One sharp lightning bolt strike close by, dry electric crack with a short bass punch',.9,4],
 'thunder':['Huge thunder strike directly overhead, explosive crack and deep rolling boom',2.4,2],
 'sew':['Steel thread pulled fast through cloth with a tight zip and a small metallic ting, very short',.5,3],
 'rip':['Heavy sail cloth ripped apart violently with a burst of released energy, one short strong tear',1.0,3],
 'incense':['Clay pot opening and thick smoke billowing out, soft deep airy whoosh with small embers',1.4,2],
 'loom':['Tight harp string plucked and shot like a needle, short bright metallic pluck, single shot',.5,4],
 'smoke':['Mortar tube launching a clay pot, hollow deep thoomp, single shot',.7,4],
 'big_smoke':['Clay pot smashing on metal with a fiery puff and scattering shards, short',1.0,3],
 'skill_casimir':['Fast flourish of papers catching fire in the air, whoosh of flames with a rich low bell-like accent, confident',1.3,2],
 'ult_casimir':['Enormous bank vault bursting open in a roaring fire explosion with a shower of falling gold coins',2.8,2],
 'skill_aurel':['Wooden drumstick counts in with two quick clicks then a drum hit that releases an electric shock wave',1.3,2],
 'ult_aurel':['Epic drum roll on huge drums rising fast into a gigantic lightning strike with thunder, triumphant',3.0,2],
 'skill_lumi2':['Mischievous shadow leaping out of the ground, dark magical swoosh with a sly glittering music box twinkle',1.3,3],
 'skill_oren2':['Glass blower strikes his pipe on stone, solid metallic knock then a glowing pane of glass rings up brightly',1.2,2],
})

# Round 36: Vesna and her falcons, the pins of Rhea, the moon of Nyra, the bowl of Tali, two sets of cores
VOICE['vesna']=['Aria',.35,{'enter':['[cool, firm, fast] Falcons up!','[cool, firm, fast] I see it.','[cool, firm, fast] My hunt!','[cool, firm, fast] Hold still.'],
   'skill':['[shouting a command, sharp] HOLD IT!','[shouting a command, sharp] TALONS!','[shouting a command, sharp] HAH! DIVE!'],
   'ult':['[shouting a battle cry] HAAAAAH!','[shouting at full force] HAAAH! THE GREAT HUNT!'],
   'fall':['[screams in pain] AAAAAH!','[cries out in pain] NO! AAAH!','[cries out in agony] UAAAH!'],'hurt':['[grunts in pain] Ugh!','[grunts in pain] Agh!','[angry grunt] Tch!'],
   'dodge':['[cool, amused] Too slow.'],'win':['[cool, satisfied] The hunt is over.']}]
CALM['vesna']=['[calm, cool, quiet] They always come back. People do not.','[calm, dry, low] Stand still. She does not like strangers.']
NAMES['vesna']=['[shouting a command, triumphant] THE GREAT HUNT!','[fierce, powerful, commanding yell] The great HUNT!','[confident battle shout] THE GREAT HUNT!!']
NEW.update({
 'pin':['Brass compass needle thrown into wood, tight bright metallic ting with a very short ring, single hit',.5,3],
 'sunray':['Blazing beam of concentrated sunlight firing, hot bright sizzling blast with a rising edge, one shot',1.1,3],
 'moongrow':['Soft silver bell swell, a small magical moon growing brighter, one gentle rising shimmer',.9,3],
 'moonbeam':['Cold beam of moonlight striking down, airy crystalline zap with a soft low hit, one single short shot',.8,3],
 'bowlfull':['Bronze singing bowl struck once while water drops into it, warm clear tone',1.0,3],
 'flood':['Golden bowl tipped over and a powerful river wave rushing out, strong surging water roar, one wave',1.8,3],
 'riverbreak':['Big wave crashing on stones and collapsing in spray, heavy splash, one single event',1.5,3],
 'hawkgrip':['Metal talons snapping shut on armour, hard mechanical clamp with a wing beat, one single hit',.7,3],
 'hawkdive':['Falcon diving at high speed, sharp whistling rush of air ending in a hard metallic strike',.9,4],
 'peck':['Small mechanical beak pecking metal, one short dry sharp tick',.5,3],
 'hawkcall':['One proud falcon cry high in cold mountain air, short and piercing',1.1,3],
 'duet':['Two bright tones answering each other a third apart, plucked, short and magical',.7,3],
 'sand':['Hourglass turned over, quick swish of fine sand with a small glass tick',.8,3],
 'skill_vesna':['Falconer whistles sharply with two fingers, then a rush of metal wings taking off',1.3,3],
 'ult_vesna':['Hunting horn call and a whole flock of giant metal falcons sweeping past at high speed, epic wind, rising power',3.0,3],
})

# Round 37: the end of a stage rings 1.7 s longer and fades, so that the win is felt before the word comes
STYLE.update({'rock_clear2':1}); NEW.update({'rock_clear2':['Triumphant heavy metal ending: short fast snare and tom fill, two huge distorted electric guitar power chords with crash cymbals, then the last chord keeps ringing with a soaring sustained lead guitar note and slowly fades out to silence',5.5,5]})

# Round 52: the strike of a Mythic weapon, the moment a weapon becomes Mythic, and the letters of STAGE CLEAR
NEW.update({
 'myth':['Magical energy strike charging very briefly and bursting, bright crystalline impact with a punchy low hit and a short shimmering tail, one single event',1.1,4],
 'mythup':['Magical weapon transformation: rising powerful energy swell with humming light and quickening crystal chimes for three seconds, then one huge triumphant bright explosion with a golden shimmering choir tail',5.5,3],
 'letter':['One short punchy heavy metal plate slam with a bright golden ring, tight arcade title letter hitting the screen, single hit',.5,4],
})
