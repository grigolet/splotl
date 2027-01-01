# build.py [fx] [voice] [lines] [music] [track...] [loops]: turns the bought takes into prototype/audio (fx.mp3, voice.mp3, lines.mp3, one file per music track, index.json).
# Without names it builds everything; with names only these parts, the other files stay as they are. "music foundry" builds one track. "loops" cuts the loops out of the takes again.
import sys,os,json,subprocess,numpy as np,soundfile as sf,imageio_ffmpeg; from scipy.signal import butter,sosfilt,sosfiltfilt,resample_poly
from scipy.ndimage import minimum_filter1d,uniform_filter1d
from fal import T; from orders import VOICE,ROUND13,LINES,PICK; import music
RAW=os.environ.get('RAW',T+'audio-raw'); OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../prototype/audio'); Q=44100; os.makedirs(OUT,exist_ok=True)
FF=imageio_ffmpeg.get_ffmpeg_exe()
# name: takes to use, loudness (loudest 200 ms, dB, K weighted), longest length in seconds, o: other settings
#   cut: how far under the peak the start is cut (dB): shots must speak at once. hp: lowest frequency
USE={
 'world':('b0 b1',-19,.8), 'big_world':('1 0',-16.5,1.5), 'boom':('b0 b1 b2',-17.5,1.3), 'boom_big':('b0 b1',-14,2.4),
 'tide':('1 4 5 b0',-30,.17), 'big_tide':('0',-20,1.1), 'hit_tide':('b0 b2',-33,.16),
 'lantern':('1 2 3',-25,.6), 'haunt':('1 2 b0',-28,.45), 'big_lantern':('b0 0',-18.5,1.6),
 'cinder':('n3 n1 n2',-17.5,.6), 'big_cinder':('n2 n1',-14.5,1.1), 'gale':('n2 n4 n1',-28.5,.11), 'big_gale':('n2 n0',-22,.45),
 'beam_on':('0',-24,.6), 'beam_off':('b0',-27,.45), 'big_prism':('0 b0',-21,1.0),
 'day':('n0 n2 n1',-21.5,.3), 'big_day':('n0 n1',-14,1.3), 'facet':('n0&glass.n0 n2&glass.n1 0&glass.n2',-20.5,.4), 'reed':('R0 R1 R2 R3',-25,.15), 'count':('n0',-19,.25), 'gohit':('G',-13,1.4), 'rock_clear':('F:rock_clear2.n4 F:rock_clear2.n2',-13,5.0), 'rock_win':('n1',-12.5,4.4), 'rock_chal':('n3',-12,5.4),
 'hit':('b2 b1 0',-32,.2), 'weak':('1 2',-27,.28), 'clink':('b1 0',-29,.22), 'pop':('0',-19,.8),
 'burst':('b2 b1',-16,1.2), 'burst2':('0',-13.5,2.0), 'chime':('b1',-22,.9),
 'skill_ilvara':('0',-18,1.4), 'skill_nyra':('b0',-19,1.6), 'skill_lumi':('F:skill_lumi2.n0 F:skill_lumi2.n1',-19,.9), 'skill_rhea':('0',-18,1.2), 'skill_oren':('F:skill_oren2.n1 F:skill_oren2.n0',-19,1.0), 'skill_tali':('b0',-19,1.5),
 'ult_ilvara':('0',-15,2.2), 'decree':('0',-13,2.2), 'ult_nyra':('0',-15.5,3.0), 'ult_lumi':('0',-15.5,3.0), 'ult_rhea':('b0',-14,2.6), 'ult_oren':('0',-15.5,2.8), 'ult_tali':('b0',-15.5,2.8), 'veil':('b1 b0',-18,1.0),
 'swap':('1 0',-22,.5), 'dash':('0 1',-24,.35), 'dodge':('b0',-20,1.0), 'jump':('1 2',-30,.25), 'land':('1 b1 b0',-31,.22), 'hurt':('0 1',-18.5,.45), 'fall':('0',-16.5,1.7),
 'tele':('0 1',-23,.7), 'slam':('0 1',-16,1.1), 'rush':('b0',-19,1.3), 'spit':('0',-20,.6), 'lamp':('b0 b1',-25,.3), 'inhale':('0',-20,2.3), 'choke':('0',-18,1.2), 'rage':('0',-15,2.2),
 'fist':('b1&0 b2&1 b0&0',-15,1.2), 'prismbeam':('0',-19,2.3), 'stone':('0 1',-20,1.0), 'gather':('b0',-20,1.5), 'shard':('0 1 2',-25,.4), 'crumble':('0',-17,1.8),
 'toll_low':('0',-15,2.7), 'toll_high':('0',-16,2.0), 'toll_hammer':('0',-14.5,2.2), 'crack_open':('0',-17,1.6),
 'mob_warn':('0 1',-24,.6), 'mob_shot':('b0 b1',-25,.3), 'mob_slide':('0',-24,.7), 'mob_shove':('b0',-22,.6), 'mob_strike':('0',-20,.8), 'mob_die':('0 1',-22,.8), 'gate':('b0',-20,1.6), 'bell':('b1',-19,2.4),
 'click':('0',-29,.12), 'start':('n1',-18,1.3), 'win':('n2',-14,4.6), 'rock_lose':('n0',-14.5,2.5), 'beam':('0',-29,9),
 # round 14: servants of stages 2 to 5, prologue
 'mob_lid':('n1 n0',-23,.4), 'mob_burn':('n1 n2',-20.5,1.0), 'mob_dive':('n2 n3',-20.5,.75), 'mob_banner':('n4 n3',-19.5,1.1), 'mob_mortar':('n3 n1',-21,.45), 'mob_shell':('n2 n1',-18.5,.9), 'mob_gallop':('n0',-24.5,9), 'mob_lance':('n5 n0',-19,.85), 'mob_song':('n2',-18.5,1.75), 'mob_orb':('n6 n7',-22,.5),
 # round 35
 'pane':('n1 n2',-20,1.2), 'pane_break':('n1 n2',-17,1.1), 'ult_oren_up':('n0',-16,2.1), 'coin':('n1 n2',-24,.45), 'coin_win':('n0 n1',-20,.65), 'shade':('n1 n2',-23,.55), 'debt':('n0 n1',-25,.2), 'settle':('n1 n0',-15.5,1.4),
 'beat':('n1',-23,.4), 'beat_hit':('n1 n2',-19,.4), 'bolt':('n3 n1 n0',-19,.6), 'thunder':('n0 n1',-14,1.9), 'sew':('n0 n1',-25,.4), 'rip':('n0 n2',-21,.55), 'incense':('n0 n1',-24,.8),
 'loom':('n0 n1 n3',-24,.25), 'smoke':('n1 n3 n0',-23,.28), 'big_smoke':('n1 n2',-19,.5), 'skill_casimir':('n1',-19,.8), 'ult_casimir':('n0',-15,2.0), 'skill_aurel':('n0',-20,.9), 'ult_aurel':('n0',-15,2.3),
 # round 36
 'pin':('n1 n0',-23,.3), 'sunray':('n1 n0',-17,.8), 'moongrow':('n0 n2',-24,.6), 'moonbeam':('n2',-23,.45), 'bowlfull':('n0 n2',-22,.7), 'flood':('n1 n2',-16,1.6), 'riverbreak':('n1 n0',-17,1.1), 'hawkgrip':('n2 n1',-21,.3), 'hawkdive':('n1 n0',-19,.65), 'peck':('n1 n0',-27,.3), 'hawkcall':('n1 n2',-20,.75), 'duet':('n1 n0',-23,.5), 'sand':('n1 n2',-23,.6), 'skill_vesna':('n0 n1',-19,1.1), 'ult_vesna':('n0',-15,2.6),
 # round 52
 'myth':('n0 n3 n2',-20,.8), 'mythup':('n0',-14.5,4.6), 'letter':('n3 n0',-19,.4),
 'unload':('n0 n1',-26,.25), 'reload':('n2 n1',-23,.55),
 'pistol':('n6 n7 n9',-23.5,.22), 'pickup':('n0',-21,.6), 'whistle':('n2',-19,.9), 'learn':('n3',-21,1.1), 'toll':('n2',-14.5,4.5), 'chain_snap':('n3',-15,2.0),
}
LASTS={'rock_clear':2.0} # how long the end fades, where .35 s is not enough
FAST='letter pin peck hawkgrip moonbeam duet loom smoke big_smoke beat beat_hit coin coin_win debt pane_break skill_oren cinder big_cinder gale big_gale pistol mob_orb big_day count gohit world tide lantern day facet reed hit hit_tide weak clink jump land dash shard click lamp mob_shot haunt'.split() # these speak at once
def kfilter(x): # K weighting (ITU BS.1770) for 44.1 kHz
    from scipy.signal import lfilter
    y=lfilter([1.53084123,-2.65097999,1.16907559],[1,-1.66363794,.71259543],x); return lfilter([1,-2,1],[1,-1.98916967,.98919160],y)
def loud(x,win=.2):
    y=kfilter(np.concatenate([np.zeros(200),x]))**2; w=int(win*Q); c=np.concatenate([[0],np.cumsum(np.concatenate([y,np.zeros(max(0,w-len(y)))]))]); return -.691+10*np.log10((c[w:]-c[:-w]).max()/w+1e-12)
def avg(x,w): return uniform_filter1d(np.asarray(x,float),w,mode='constant') # moving average (np.convolve takes 50 times as long)
def level(x): e=np.sqrt(np.maximum(0,avg(x**2,Q//200))); return 20*np.log10(e+1e-7)
def limit(x,top=.84): # soft limiter with 3 ms to look ahead
    g=np.minimum(1,top/np.maximum(abs(x),1e-9)); w=260
    return x*uniform_filter1d(minimum_filter1d(g,w*2),w)
def small(x): # a phone speaker plays nothing under about 200 Hz: turn the lows down until enough is left above, and cut what nobody hears
    x=sosfilt(butter(2,42,'hp',fs=Q,output='sos'),x); lows=sosfiltfilt(butter(2,170,'lp',fs=Q,output='sos'),x); rest=x-lows
    a,b=(lows**2).sum(),(rest**2).sum(); k=min(1,np.sqrt(1.6*b/(a+1e-12))); body=np.tanh(lows/(abs(lows).max()+1e-9)*2.4)*abs(lows).max()*.5; body=sosfiltfilt(butter(2,190,'hp',fs=Q,output='sos'),body) # overtones that let the ear hear the missing lows
    up=lambda y:(lambda P,f:10*np.log10(P[f>250].sum()/P.sum()+1e-9))(abs(np.fft.rfft(y))**2,np.fft.rfftfreq(len(y),1/Q)); lo,bo=max(k,.18),(1-k)
    y=rest+lows*lo+body*bo
    while up(y)<-8 and lo>.004: lo*=.75; bo*=1.12; y=rest+lows*lo+body*bo
    return y
def read(f): d,q=sf.read(f); d=d.mean(1) if d.ndim>1 else d; assert q==Q; return d
def shape(x,target,long,cut=-34,end=-46,pre=.002,fade=.35):
    db=level(x); pk=db.max(); a=int(np.argmax(db>pk+cut)); a=max(0,a-int(pre*Q)); b=len(x)-int(np.argmax((db>pk+end)[::-1])); b=min(b,a+int(long*Q)); y=x[a:b].copy(); i=min(len(y)//4,int(.0015*Q)); o=min(len(y)//2,int(max(.03,min(fade,len(y)/Q*.35))*Q)); y[:i]*=np.linspace(0,1,i); y[-o:]*=np.cos(np.linspace(0,np.pi/2,o))**2
    for _ in range(3): y=limit(y*10**((target-loud(y))/20))
    return y
# ---------- voices ----------
SECOND=set("""vesna.enter0 vesna.hurt0 vesna.skill1 aurel.enter0 aurel.skill1 aurel.skill2 casimir.enter1 casimir.hurt0 casimir.hurt2 ilvara.enter1 ilvara.enter2 ilvara.enter3 ilvara.fall0 ilvara.fall1 ilvara.fall2 ilvara.hurt1 ilvara.hurt2 ilvara.ult1 ilvara.ult3 lumi.enter0 lumi.enter2 lumi.fall0 lumi.fall2 lumi.hurt2 lumi.skill0 lumi.ult1 lumi.ult2 nyra.enter0 nyra.enter1 nyra.enter2 nyra.enter3 nyra.fall0 nyra.fall1 nyra.hurt0 nyra.skill1 nyra.skill2 nyra.ult0 nyra.ult2 nyra.ult3 oren.enter2 oren.hurt0 oren.hurt1 oren.skill2 oren.ult0 oren.ult2 oren.ult3 rhea.enter1 rhea.enter3 rhea.fall0 rhea.fall1 rhea.fall2 rhea.hurt0 rhea.hurt2 rhea.skill0 rhea.skill1 rhea.skill2 rhea.ult1 rhea.ult2 rhea.ult3 tali.enter0 tali.enter2 tali.enter3 tali.fall0 tali.fall1 tali.fall2 tali.hurt2 tali.skill1 tali.skill2 tali.ult1""".split()) # lines whose second take has more force (pitch, brightness, loudness, not too long); the others use the first
CALLS={'three':'1','two':'1','one':'0','go':'2','victory':'2 0','time':'2','defeated':'0','clear':'0'} # the announcer
BOLD2={'challenge':'Callum.challenge.n2','record':'Callum.record2.n1'} # round 34: a deeper caller for the Challenge, chosen by a listening model out of four voices
PICKED={'ilvara':'0 1','nyra':'2 1','lumi':'1 2','rhea':'1 2','oren':'0 1','tali':'0 1','casimir':'0 2','aurel':'0 0','vesna':'0 0'} # hero page: the take of each calm line. All were understood word for word; the ones with the shortest pause
NAMED={'ilvara':'0.n2 2.n2','nyra':'0.n1 2.n0','lumi':'2.n1 0.n3','rhea':'2.n0 0.n0','oren':'0.n0 0.n2','tali':'0.n0 2.n1','casimir':'0.n3 2.n2','aurel':'0.n1 2.n0','vesna':'0.n0 2.n0'} # the name of the ultimate, shouted (round 17): understood word for word, and heard by a listener model as a command, not as fear or pain. The cries of round 16 sounded like fear and are gone
DROP={'ult':(0,1,2,3)} # lines of a fight that are not used any more
#    word: loudness, longest length, how much edge (0 to 1), fastest speeding up
SAY={'pick':(-22,4.4,0,1),'enter':(-14,.78,.45,1.3),'skill':(-13.5,1.3,.5,1.15),'ult':(-12,1.75,.45,1.2),'fall':(-13,1.22,.4,1.15),'hurt':(-16.5,.48,.3,1),'dodge':(-18,3.2,0,1),'win':(-17,3.2,.1,1),'call.three':(-12,.8,.6,1.25),'call.two':(-12,.8,.6,1.25),'call.one':(-12,.8,.6,1.25),'call.challenge':(-11,2.7,.85,1.12),'call.record':(-11,2.4,.85,1.12)}
def squeeze(x,db=-32,keep=.05): # shorten the pauses inside a line to 50 ms
    lv=level(x); q=lv<lv.max()+db; on=np.where(~q)[0]; a,b=on[0],on[-1]; out=[]; i=a; k=int(keep*Q)
    e=np.flatnonzero(np.diff(np.concatenate([[0],q[a:b+1].astype(int),[0]]))).reshape(-1,2)+a
    for s,t in e:
        if t-s>k*2: out.append((i,s+k//2)); i=t-k//2
    out.append((i,b+1)); f=int(.006*Q); y=x[max(0,out[0][0]-300):out[0][1]].copy()
    for s,t in out[1:]: z=x[s:t].copy(); u=np.linspace(0,1,f); y[-f:]=y[-f:]*(1-u)+z[:f]*u; y=np.concatenate([y,z[f:]])
    return y
def faster(x,k): # same pitch
    tmp=f'{RAW}/tempo.wav'; sf.write(tmp,x,Q,subtype='FLOAT'); r=subprocess.run([FF,'-v','error','-i',tmp,'-af',f'atempo={k:.4f}','-f','f32le','-ac','1','-ar',str(Q),'-'],check=True,capture_output=True).stdout; os.remove(tmp); return np.frombuffer(r,'<f4').astype(float)
def voice(x,w):
    target,long,edge,quick=SAY.get(w,(-12,2.0,.6,1.15)); x=sosfilt(butter(2,110,'hp',fs=Q,output='sos'),np.concatenate([np.zeros(600),x,np.zeros(600)])); x=x/abs(x).max()
    if w=='hurt': # the first cry only, not the breath after it
        lv=level(x); lv=avg(lv+140,882)-140; p=int(np.argmax(lv>lv.max()-10)); low=np.flatnonzero(lv[p:]<lv.max()-26); x=x[:p+int(low[0])+800] if len(low) else x
    x=squeeze(x,-34,.3) if w=='pick' else squeeze(x) if w not in('dodge','win') else x
    k=min(quick,max(1,len(x)/Q/long)); x=faster(x,k) if k>1.02 else x
    if edge: p=sosfiltfilt(butter(2,[1500,5500],'bp',fs=Q,output='sos'),x); x=x+edge*.9*p; e=np.sqrt(np.maximum(0,avg(x**2,882))); g=(e/(e.max()+1e-9)+.03)**(-.35*edge); x=x*g; x=x/abs(x).max(); x=np.tanh(x*(1+1.6*edge))/np.tanh(1+1.6*edge) # forward, dense, a bit rough
    if w.startswith('call.') or w=='pick': # the hall of an arena; the hero page gets a bigger one
        n=int((.9 if w=='pick' else .42)*Q); rng=np.random.default_rng(3); h=rng.normal(size=n)*np.exp(-np.arange(n)/Q/(.22 if w=='pick' else .11)); h=sosfilt(butter(1,[400,4200],'bp',fs=Q,output='sos'),h); h/=np.sqrt((h**2).sum()); h[:int(.012*Q)]=0; z=np.concatenate([x,np.zeros(n)]); r=np.fft.irfft(np.fft.rfft(z,2*len(z))*np.fft.rfft(h,2*len(z)))[:len(z)]; x=z+(.16 if w=='pick' else .3)*r; long+=.3
    return shape(x,target,long+.02,-30,-38 if w!='pick' and not w.startswith('call.') else -34,.01)
# ---------- weapons that are put together ----------
def fast(x,k): i=np.arange(0,len(x)-1,k); return np.interp(i,np.arange(len(x)),x)
def carbine(j): # a light automatic carbine: the crack of a shot, higher and shorter than Rhea's rifle, with the click of the bolt
    a,k=(('day.n0',1.24),('carbine.n1',1.12),('day.n0',1.32),('day.n1',1.2))[j]; x=read(f'{RAW}/fx/{a}.mp3'); x=x[int(np.argmax(level(x)>level(x).max()-14)):]; x=fast(x,k); x=sosfilt(butter(2,230,'hp',fs=Q,output='sos'),x)[:int(.2*Q)]; b=read(f'{RAW}/fx/reed.n{j%2}.mp3')[:len(x)-1300]; x=x/abs(x).max(); x[1300:1300+len(b)]+=.3*b/abs(b).max(); return x*np.exp(-np.arange(len(x))/Q/.06)
def start_hit(): a=read(f'{RAW}/fx/gohit2.n1.mp3'); b=read(f'{RAW}/fx/gohit.n1.mp3'); at=lambda x:x[max(0,int(np.argmax(level(x)>level(x).max()-12))-60):]; a,b=at(a),at(b); n=min(len(a),len(b)); return a[:n]/abs(a).max()+.7*b[:n]/abs(b).max()
def stride(x): # the clockwork horse: the piece whose end sounds most like its beginning, with 60 ms more that fade out under the next one. Started again after its length (index.loops), it gallops on evenly
    e=np.log(np.sqrt(avg(x**2,Q//100))[::441]+1e-4); e=e-e.mean(); best=max((np.corrcoef(e[a:a+30],e[a+l:a+l+30])[0,1],-a,l) for a in range(12,40) for l in range(80,len(e)-a-30)); a,l=-best[1]*441,best[2]*441; p=int(.06*Q); y=x[a:a+l+p].copy(); u=np.linspace(0,1,p); y[:p]*=np.sin(u*np.pi/2); y[-p:]*=np.cos(u*np.pi/2); print('gallop: %.2f s, match %.2f'%(l/Q,best[0])); return y,l/Q
SAID={'rhea_1':'n1','rhea_2':'n1','rhea_3':'n2','oren_1':'n3','oren_2':'n0','tali_1':'n0','tali_2':'n3','rhea_5':'n1','rhea_6':'n2'} # prologue lines: the take. All were understood word for word; chosen by clearness, brightness and pace
def spoken(x,target): # like voice(), but nobody shouts here: pauses stay (at most .28 s), no edge
    x=sosfilt(butter(2,110,'hp',fs=Q,output='sos'),np.concatenate([np.zeros(600),x,np.zeros(600)])); x=x/abs(x).max(); x=squeeze(x,-34,.28); x=x+.35*sosfiltfilt(butter(1,[1500,5500],'bp',fs=Q,output='sos'),x); e=np.sqrt(np.maximum(0,avg(x**2,1764))); x*=(e/(e.max()+1e-9)+.05)**-.25; return shape(x,target,4.5,-32,-38,.01)
def mp3(x,name,rate,ch):
    tmp=f'{RAW}/{name}.wav'; sf.write(tmp,x,Q,subtype='FLOAT'); subprocess.run([FF,'-v','error','-y','-i',tmp,'-ac',str(ch),'-c:a','libmp3lame','-b:a',f'{rate}k','-map_metadata','-1',f'{OUT}/{name}.mp3'],check=True); os.remove(tmp)
MARK=.1 # every sprite starts with a click at .1 s. Browsers shift mp3 files by different amounts; sound.js finds the click and corrects it
def sprite(clips,name,rate):
    c=np.zeros(int(.3*Q)); c[int(MARK*Q):int(MARK*Q)+44]=.8; L=[c]; at=.3; ix={}
    for k,x in clips: ix.setdefault(k,[]).append([round(at,4),round(len(x)/Q,4)]); n=int(np.ceil((len(x)/Q+.06)*100)/100*Q); L.append(np.concatenate([x,np.zeros(n-len(x))])); at+=n/Q
    mp3(np.concatenate(L),name,rate,1); print(name,'%.1f s'%at,len(clips),'clips'); return ix
def main():
    parts=[p for p in('fx','voice','lines','music') if p in sys.argv] or ['fx','voice','lines','music']; only=[n for n in music.CUT if n in sys.argv]; f=OUT+'/index.json'; index=json.load(open(f)) if os.path.exists(f) else {}; index['mark']=MARK
    if 'fx' in parts: effects(index)
    if 'voice' in parts: voices(index)
    if 'lines' in parts: index['lines']={k:c[0] for k,c in sprite([(n,spoken(read(f'{RAW}/line/{n}.{t}.mp3'),-13.5 if n=='rhea_2' else -14.5 if n=='rhea_5' else -15.5)) for n,t in SAID.items()],'lines',80).items()}
    if 'music' in parts: [track(index,n) for n in only or music.CUT]
    json.dump(index,open(f,'w'),separators=(',',':')); print('total %.2f MB'%(sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT))/1e6))
def effects(index):
    clips=[]
    for n,(takes,target,long) in USE.items():
        for t in takes.split():
            t,*under=t.split('&'); x=carbine(int(t[1])) if t[0]=='R' else start_hit() if t=='G' else read(f'{RAW}/fx/{t[2:]}.mp3') if t[:2]=='F:' else read(f'{RAW}/fx/{n}.{t}.mp3') # 'F:name.n0': a take of another order. 'b1&0': take 0 lies softly under take b1
            for u in under: y=read(f'{RAW}/fx/{u if "." in u else n+"."+u}.mp3'); i=int(np.argmax(level(x)>level(x).max()-6)) if '.' in u else 0; y=y[int(np.argmax(level(y)>level(y).max()-20)):] if i else y; k=min(len(x)-i,len(y)); x=x/abs(x).max(); x[i:i+k]+=.5*y[:k]/abs(y).max()
            if n=='toll': x=fast(x,.68) # bigger, deeper and longer
            x=small(x)
            if n=='mob_gallop': x,l=stride(x); index['loops']={n:round(l,4)}; clips.append((n,x*10**((target-loud(x))/20))); continue
            if n=='beam': # a loop of 4 s with a bit of itself before and after, so any cut of that length fits
                s,l,f=int(.75*Q),int(3.6*Q),int(.7*Q); y=x[s:s+l].copy(); u=np.linspace(0,1,f); y[-f:]=y[-f:]*np.cos(u*np.pi/2)+x[s-f+0 if s>=f else 0:][:f]*np.sin(u*np.pi/2) if s>=f else y[-f:]
                if s<f: raise SystemExit('beam: start too early')
                e=np.sqrt(avg(np.tile(y**2,3),Q//4))[l:2*l]; y*=np.clip(np.median(e)/e,.5,2); y*=10**((target-loud(y))/20); p=int(.15*Q); clips.append((n,np.concatenate([y[-p:],y,y[:p]]))); index['beam']=[.15,l/Q]; continue
            clips.append((n,shape(x,target,long,-16 if n in FAST else -34,fade=LASTS.get(n,.35))))
    index['fx']=sprite(clips,'fx',96)
def voices(index):
    v=[]
    for h,(_,_,W) in VOICE.items():
        for w,L in W.items():
            for j,line in enumerate(L):
                if j in DROP.get(w,()): continue
                n=f'{h}.{w}{j}'; old=w not in ROUND13; x=read(f"{RAW}/voice/{n}.{(0 if old else 'n1' if n in SECOND else 'n0')}.mp3"); v.append((h+'.'+w,voice(x,w)))
    for h,t in PICKED.items():
        for j,k in enumerate(t.split()): v.append((h+'.pick',voice(read(f'{RAW}/voice/{h}.calm{j}.n{k}.mp3'),'pick')))
    for h,t in NAMED.items():
        for k in t.split(): v.append((h+'.ult',voice(read(f'{RAW}/voice/{h}.name{k}.mp3'),'ult')))
    for w,T_ in CALLS.items():
        for t in T_.split(): v.append(('call.'+w,voice(read(f'{RAW}/voice/call.{w}.n{t}.mp3'),'call.'+w)))
    for w,f in BOLD2.items(): v.append(('call.'+w,voice(read(f'{RAW}/voice/call2.{f}.mp3'),'call.'+w)))
    index['voice']=sprite(v,'voice',80)
def track(index,n):
    if 'loops' in sys.argv or not os.path.exists(f'{RAW}/loops/{n}.npy'): music.cut(n)
    y=np.load(f'{RAW}/loops/{n}.npy').astype(float); bars=music.CUT[n][2]; y=music.harder(y,bars*4) if n=='rage' else music.forge(y,bars*4) if n=='foundry' else y; first=np.load(f'{RAW}/loops/{n}.intro.npy').astype(float) if n in music.INTRO else np.zeros((0,2))
    if n in music.SLOW: k=music.SLOW[n]; N=int(round(len(y)/k)); z=np.concatenate([y,y[:9]]); y=np.stack([np.interp(np.arange(N)*len(y)/N,np.arange(len(z)),z[:,c]) for c in(0,1)],1)
    if len(first): first=music.phone(np.concatenate([first,y]),LOWS[n])[:len(first)]
    y=music.phone(y,LOWS[n]); rms=-.691+10*np.log10((kfilter(y[:,0])**2).mean()+(kfilter(y[:,1])**2).mean()); g=10**((MUS[n]-rms)/20); lim=lambda y:np.stack([limit(y[:,0],.8),limit(y[:,1],.8)],1); y=lim(y*g); first=lim(first*g) if len(first) else first; p=int(.25*Q)
    mp3(np.concatenate([np.zeros((p,2)) if len(first) else y[-p:],first,y,y[:p]]),n,112,2); index['music'][n]={'pre':.25,'len':len(y)/Q,'beat':len(y)/Q/bars/4 if n in ROUND14 else 60/music.CUT[n][1]}
    if len(first): index['music'][n]['intro']=len(first)/Q
ROUND14='blitz blitz2 causeway foundry ramparts prologue gate'.split(); LOWS={'menu':.5,'fight':.7,'rage':.75,'stage':.6,'causeway':.6,'foundry':.7,'ramparts':.65,'prologue':.6,'gate':.65,'blitz':.65,'blitz2':.7}; MUS={'menu':-18,'fight':-15.5,'rage':-13.8,'stage':-16.5,'causeway':-16.5,'foundry':-15.8,'ramparts':-16.2,'prologue':-17.5,'gate':-16.2,'blitz':-15.2,'blitz2':-15.2}
main()
