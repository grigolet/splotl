import json
exec(open('wave3.py').read().split("st={")[0])
base=base.replace("Images 2 and 3 show the DRAWING STYLE to use","Images 2 and 3 show the DRAWING STYLE, face and hair to use, the same artist drew all of them")
st={
'b2-commander':"commander: crimson gown under a short fitted imperial jacket fully buttoned up to the golden collar, rich gold trim, large golden plates on one shoulder only, one wide sweeping sleeve, a long crimson cape with black lining flying behind. One gloved hand on her hip, the other arm stretched toward the viewer in command, chin up, proud look.",
'b4-emerald':"emerald green flowing gown with crimson wide sweeping sleeves and crimson lining, rich gold edges and gold bodice trim. Walking toward the viewer with one foot forward, long fabric trailing on both sides, one hand pushing her slightly crooked crown straight, sly amused smile."}
for k,s in st.items(): json.dump({'prompt':base+s,'images':['u2.png','b1-gown.png','b5-battle.png'],**g},open(k+'.json','w'))
