"""Round 52: the Mythic form of every weapon. make.py <id> ... Needs FAL_KEY_FILE. One transparent picture per weapon, drawn from its Legendary one."""
import sys,os
from pathlib import Path
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
D=Path(__file__).parent; T=D.parents[1]; sys.path.insert(0,str(T/'art-source/partners50')); import make as M; M.D=D
BOX=dict(tide=('arsenal',(44,46,508,268)),lantern=('arsenal',(548,46,1024,268)),world=('arsenal',(42,340,512,556)),prism=('arsenal',(548,306,1024,514)),
 cinder=('arsenal3',(8,2,470,312)),gale=('arsenal3',(516,18,988,294)),day=('arsenal3',(4,372,480,562)),facet=('arsenal3',(518,328,988,624)),reed=('arsenal3',(4,676,474,908)),loom=('arsenal3',(4,962,490,1164)),smoke=('arsenal3',(516,962,962,1250)))
LOOK=dict(
 day="a sun rifle at the moment of sunrise: white enamel and rose gold, the sun disc now a double rotating corona of coral-red and pink light, long white wing feathers of light along the barrel, small floating golden sun rays around the muzzle. Glow colours: coral red, rose, white",
 world="a star that is being born: black obsidian and bright gold, the plasma core now burning magenta and hot pink with white lightning, broken golden rings that float around the core, tiny stars in the plasma stream. Glow colours: magenta, hot pink, white",
 tide="the king of the deep sea: dark sapphire and pearl, tall crowned waves of glowing electric blue, a golden trident muzzle with white light, floating water drops and pearls. Glow colours: electric blue, white, gold",
 lantern="a procession of spirits: black silver, the flames now burning spectral green and mint, small ghostly wisps rising from every lamp, a crown-like floating halo wheel at the muzzle. Glow colours: spectral green, mint, white",
 prism="white light itself: diamond-clear crystals with rainbow edges in gold, cyan, rose and lime, longer floating shards, golden orbit rings. Glow colours: white gold with rainbow edges",
 cinder="a noble blue star furnace: dark polished steel and silver with fine scale engraving, the round furnace window and the wide muzzle now glow in bright blue and white light, soft blue light ribbons rise from the three pipes, elegant curved silver ornaments. Glow colours: azure blue, white, a little violet",
 gale="a living thunderstorm: dark violet steel and white gold, the turbine full of violet wind with bright yellow lightning, three pairs of long white wing blades, yellow sparks at the pipes. Glow colours: violet, lightning yellow, white",
 facet="a ruby rose window: white silver, the stained glass now ruby red, crimson and rose with golden lines, a large glowing ruby bolt, small glass splinters floating around the bow. Glow colours: ruby red, rose, white",
 reed="a treasure of a river shrine: polished turquoise jade pipes with golden rings and golden wave ornaments, a tall golden crest shaped like clouds and waves on top, the orb is a glowing golden pearl, a long golden tassel, small floating jade leaves. Glow colours: turquoise, gold, white",
 loom="the loom of the night sky: midnight indigo and bright gold, the thread on the spool and the strings now glowing GOLDEN, a fine constellation of golden stars along the sails, golden light on the needle tip. Glow colours: gold, indigo, white",
 smoke="a temple of the lotus: white porcelain with fine gold, pink lotus petals open around the burner, the fire inside is now pink and saffron, the pots are small porcelain lotus buds, thin pink incense smoke. Glow colours: lotus pink, saffron, white")
P="2D anime game art: clean bold black ink outlines, flat colours, hard black shadows, few shades, no 3D look. Redraw this fantasy weapon as its final MYTHIC evolution: clearly the SAME weapon, same exact side view pointing to the RIGHT, the same two black hand grips in the same places with the same size and angle, the same length and the same muzzle position, but fancier, more sophisticated and more precious, with more ornament, sharper silhouette, floating parts and strong inner light. It becomes: {}. One single weapon, centred, complete with a margin, nothing cut off, on a fully transparent background. No hands, no person, no text, no frame, no background light."
def ref(n):
    s,b=BOX[n]; i=Image.open(T/f'prototype/img/anime-{s}.webp').crop(b); o=Image.new('RGBA',(int(i.width*1.16),int(i.height*1.3))); o.paste(i,((o.width-i.width)//2,(o.height-i.height)//2)); o=o.resize((o.width*2,o.height*2),3); f=D/(n+'-ref.png'); o.save(f); return f
if __name__=='__main__':
    with ThreadPoolExecutor(6) as X: list(X.map(lambda n:M.one(n,P.format(LOOK[n]),[ref(n)],(1536,1024),'transparent'),sys.argv[1:] or list(LOOK)))
