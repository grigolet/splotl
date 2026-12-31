"""Round 39. The heroes strike the Monolith one after another, in fast cuts. Each film is one or two requests of up to 15 s with a list of shots (Seedance 2.0, reference to video). See make.py."""
WHO=dict(
rhea=("Rhea","the woman with short brown hair, yellow headband, torn yellow cape and dark torn skirt"),
oren=("Oren","the broad dark-skinned smith with short beard, wine-red shirt and leather apron"),
tali=("Tali","the water dancer with brown pinned-up hair, golden lotus flowers and a jade and white dress"),
ilvara=("Sia","the empress with very long wavy red hair, golden crown and crimson coat with golden edges"),
nyra=("Nyra","the dark-skinned moon mage with a long silver braid, dark blue dress and silver boots"),
lumi=("Lumi","the witch with a big patched plum-coloured hat, violet curls and ragged plum dress"),
vesna=("Vesna","the huntress with pale blond hair, white fur coat and heavy boots, with a white ice falcon"),
aurel=("Aurel","the young man with white hair, brown cap, open blue shirt and a conductor's baton"),
casimir=("Casimir","the man with black hair with one white streak and a black and crimson long coat with golden shoulders, with a blade of fire"))
BOSS="the MONOLITH: a towering floating giant of black stone blocks with golden bands, a glowing turquoise crystal core in its chest and two huge separate stone fists"
STYLE="Hand-drawn 2D anime battle, like the climax of a big-budget action anime: strong black ink lines, flat cel colours, hard-edged shadows, impact frames, speed lines, smears. EXTREMELY FAST: every shot lasts only about one and a half seconds and starts in the middle of the movement, nobody stands still, nobody poses or hovers, the hero is already running, leaping or striking in the first frame of a shot, hard cuts on motion. The heroes rush at the enemy at full speed and every attack visibly hits the stone giant, which is thrown back, cracks and loses pieces. The heroes are shown as whole figures. The sky, the light and the place stay the same in every shot. Faces, hair and clothes stay exactly as in the reference images. No text, no letters, no logo, no slow motion, no talking. "
FILMS=dict(
relay=("colossus-6",["ilvara","rhea","casimir","tali","oren","nyra","lumi"],"A ruined citadel above the clouds at blazing red sunset. The heroes attack one after another like a relay, each hit leads straight into the next one.",[
 "Wide low angle: the Monolith slams its fist into the ground, stones fly, and through the dust Rhea already sprints straight at it, cape streaming, camera racing backwards in front of her.",
 "Side tracking shot at top speed: Rhea leaps off a falling block, spins in the air and hurls a burning spear of sunlight; it explodes on the giant's shoulder in gold.",
 "Out of the golden flash Casimir dashes up the giant's stone arm, a trail of fire behind him, and cuts one long burning slash across its chest.",
 "Tali races over the ground on a wave of jade water, whirls once, and the wave whips up like a giant blade and knocks the stone fist aside.",
 "The second fist comes down at the camera. Oren jumps in front of it and slams up a wall of glowing violet stained glass; the fist crashes into it, the glass holds, a shock wave blows the dust away.",
 "He pushes, the glass bursts forward as a storm of shards into the giant. The camera follows the shards up into the sky.",
 "Nyra dives out of the sky like a comet, silver beams shoot from her hands and drill into the turquoise core, cracks spread.",
 "Lumi flips over the giant's head laughing, snaps her fingers, violet ghosts pour out of her hat into the cracks and explode from inside.",
 "Low angle from behind: Sia strides forward, hair and coat blown wide, throws her arm out, and hundreds of golden swords appear in the sky above her.",
 "The swords rain down on the Monolith all at once; the core shatters, the giant bursts in an enormous explosion of gold and turquoise that fills the whole picture."]),
sea=("run-7",["tali","rhea","vesna","oren","casimir","aurel","ilvara"],"Golden sunrise over the open sea with broken stone arches and a stone causeway. The Monolith stands in the sea; the heroes race towards it over the water and strike it one after another.",[
 "Low over the water at top speed: Tali sprints over the surface of the sea straight towards the distant Monolith, a high wake of spray behind her, the camera flies beside her.",
 "The Monolith hurls stone blocks; they crash into the sea left and right, Tali zigzags between the splashes and leaps through a curtain of water.",
 "She whirls and a huge jade wave shoots ahead and hits the giant's chest; it staggers back.",
 "Vesna slides over the sea on a sheet of ice that freezes in front of her boots, her falcon shoots ahead, and one stone fist freezes to blue ice.",
 "Casimir jumps off the ice, spins, and his blade of fire splits the frozen fist in two; ice and fire burst.",
 "The Monolith fires a thick turquoise beam from its core. Oren lands on the causeway in front of the others, slams up a wall of glowing violet stained glass, and the beam is thrown back in all directions.",
 "Aurel runs along the edge of the glass wall, swings his baton, glowing blue lines of music wrap round the giant and pull it down.",
 "Rhea runs up the leaning stone arm at full speed, jumps high into the sun and hurls a burning spear into the core.",
 "Sia appears in the sky above the Monolith, red coat spread like wings, raises her arm, and one gigantic golden sword forms above her.",
 "She swings her arm down; the gigantic sword splits the giant from top to bottom, the sea bursts apart on both sides and golden light fills the picture."]),
storm=("storm-4",["ilvara","nyra","oren","lumi","vesna","casimir","rhea"],"Night, a violent thunderstorm above the clouds, violet and white lightning, rain, the wet deck of a flying wooden ship. The Monolith rises out of the black clouds beside the ship. Every hero fires the most powerful magic they have.",[
 "Lightning flash: the Monolith bursts up out of the clouds beside the ship and swings its fist at the deck, planks fly.",
 "Oren dashes across the deck and slams a dome of glowing violet stained glass over the ship; the fist crashes onto it, sparks and rain burst away.",
 "Nyra shoots up through the rain in a spiral, a giant silver moon lights up behind her, and a broad beam of moonlight smashes the giant backwards.",
 "Casimir sprints along the ship's rail, leaps across the abyss and draws a huge burning arc through the giant's shoulder.",
 "Vesna slides on one knee over the wet deck and throws both arms forward; all the rain freezes into thousands of ice spears that shoot into the giant.",
 "Lumi dives off the mast, a swarm of violet ghosts as big as houses rushes past her and tears stone blocks off the giant.",
 "Rhea runs up the mast, catches a bolt of lightning on her burning arrow and shoots it into the core; the core cracks.",
 "Sia steps onto the golden figurehead of the ship at full speed of flight, hair and coat whipping, eyes glowing gold.",
 "She flings her arm forward: a circle of hundreds of golden swords spins up behind her and shoots at the Monolith like a storm.",
 "The Monolith is pierced everywhere and explodes in gold and turquoise, the clouds are blown open and the ship races through the fire towards the camera."]),
ink=("ink-7",["rhea","casimir","tali","oren","nyra","vesna","ilvara"],"Radical graphic poster style: the background of every shot is one completely flat strong colour with black ink splashes and halftone dots, and this colour changes with every hero. The Monolith is always the enemy, black with glowing turquoise cracks.",[
 "Flat sun yellow: Rhea bursts into the picture in a sprint, slides under the giant's fist and kicks upward, the fist flies up in splashes of ink.",
 "Same movement continues, flat orange: Casimir spins through the air and cuts across the whole picture with one huge brush stroke of fire, the giant's arm falls apart.",
 "Flat jade green: Tali runs over the crest of a wave drawn like an old woodblock print, the wave turns into a blade and hits the giant.",
 "Flat violet: the giant's fist comes at the camera, Oren jumps in between and stops it with a wall of stained glass, black cracks run over the picture.",
 "The glass bursts towards the camera, the shards wipe the picture to flat midnight blue: Nyra falls head first out of a huge white moon disc and shoots silver beams.",
 "Flat ice blue: Vesna skids past on ice, her falcon dives through the giant's chest, white splinters everywhere.",
 "Three very quick flashes of the giant being hit from left, right and above, white, red, black.",
 "Flat crimson: Sia spins with her coat spread like a flower, golden swords shoot out in a circle all round her.",
 "Flat white with a golden starburst: all swords hit at once, the Monolith bursts into black ink and stones.",
 "The black ink sweeps over the camera and all the heroes charge out of it straight at the viewer."]))

def prompt(f):
    still,hs,place,shots=FILMS[f]; n=len(hs)
    return "Define "+BOSS+" in Image 1 as Monolith. "+" ".join(f"Define {WHO[h][1]} in Image {i} as {WHO[h][0]}." for i,h in enumerate(hs,2))+f" Take the drawing style, colours and place from Image {n+2}. Use only the figures of Images 1 to {n+1}, never their dark background. Image {n+2} is only a sample of the drawing style and the place: it is never shown itself, no shot copies it.\n"+STYLE+place+"\n"+"\n".join(f"Shot {i}: {s}" for i,s in enumerate(shots,1))+"\nThe film ends in the middle of the last explosion or charge, at full speed."
