# ear.py words|match|music [name...]: helps to choose between takes without hearing them. Needs faster-whisper (with onnxruntime, tokenizers), scipy, soundfile; both models run on this machine.
#   words: what a speech recogniser understands of the prologue lines, with length and loudness.   match: how well each effect fits its description (CLAP), its length, attack, brightness, what a phone keeps.
#   music: fit to a few descriptions, and whether somebody sings words in it.
import sys,os,re,glob,json,difflib,numpy as np,soundfile as sf; from math import gcd; from scipy.signal import resample_poly
from orders import LINES,STAGES,MUSIC
RAW=os.environ['RAW']; HUB=os.path.expanduser('~/.cache/huggingface/hub/'); kind,*names=sys.argv[1:]
def load(f,q): d,r=sf.read(f,dtype='float32'); d=d.mean(1) if d.ndim>1 else d; k=gcd(q,r); return resample_poly(d,q//k,r//k).astype('f')
def takes(d,n): return sorted(glob.glob(f'{RAW}/{d}/{n}.n?.mp3'))
def shape(x,q): # length of what is heard, start, loudest 200 ms, centre, share over 250 Hz
    w=q//100; e=10*np.log10((x[:len(x)//w*w].reshape(-1,w)**2).mean(1)+1e-12); on=np.flatnonzero(e>e.max()-35); P=abs(np.fft.rfft(x))**2; f=np.fft.rfftfreq(len(x),1/q); p=np.convolve(10**(e/10),np.ones(20)/20).max()
    return f"{(on[-1]-on[0]+1)/100:5.2f} s from {on[0]/100:.2f}, peak at {(e.argmax()-on[0])/100:.2f}, loud {10*np.log10(p):6.1f}, centre {(P*f).sum()/P.sum():5.0f} Hz, over 250 Hz {10*np.log10(P[f>250].sum()/P.sum()):5.1f} dB"
def clap():
    import onnxruntime as O; from tokenizers import Tokenizer; D=glob.glob(HUB+'models--Xenova--larger_clap_general/snapshots/*/')[0]; so=O.SessionOptions(); so.intra_op_num_threads=1; A,T=[O.InferenceSession(D+f'onnx/{k}_model_quantized.onnx',so) for k in('audio','text')]; tok=Tokenizer.from_file(D+'tokenizer.json'); tok.no_padding()
    N,H,Q=1024,480,48000; hz=lambda m:np.where(m<15,m*200/3,1000*np.exp((m-15)*np.log(6.4)/27)); ml=lambda f:15+np.log(f/1000)/np.log(6.4)*27 if f>=1000 else f*3/200
    p=hz(np.linspace(ml(50),ml(14000),66)); f=np.fft.rfftfreq(N,1/Q); B=np.stack([np.maximum(0,np.minimum((f-p[i])/(p[i+1]-p[i]),(p[i+2]-f)/(p[i+2]-p[i+1])))*2/(p[i+2]-p[i]) for i in range(64)],1); win=np.hanning(N+1)[:-1]
    unit=lambda v:v/np.linalg.norm(v,axis=-1,keepdims=True)
    def audio(x): n=10*Q; x=np.tile(x,n//len(x)) if len(x)<n else x[:n]; x=np.pad(np.pad(x,(0,n-len(x))),N//2,mode='reflect'); F=np.lib.stride_tricks.sliding_window_view(x,N)[::H]*win; m=10*np.log10(np.maximum(1e-10,(abs(np.fft.rfft(F))**2)@B)).astype('f'); return unit(A.run(None,{A.get_inputs()[0].name:m[None,None]})[0][0])
    def text(t): e=tok.encode(t); v={'input_ids':[e.ids],'attention_mask':[e.attention_mask]}; return unit(T.run(None,{i.name:np.array(v[i.name],'int64') for i in T.get_inputs()})[0][0])
    return audio,text
if kind=='words':
    from faster_whisper import WhisperModel; W=WhisperModel('base.en',device='cpu',compute_type='int8',cpu_threads=1); norm=lambda t:re.sub(r'[^a-z ]','',t.lower()).split()
    for n,(h,s,t) in LINES.items():
        if names and n not in names: continue
        t=re.sub(r'\[.*?\] *','',t); print(n,t)
        for f in takes('line',n): x=load(f,16000); S=list(W.transcribe(x,language='en',beam_size=3)[0]); g=' '.join(a.text.strip() for a in S); print('  ',f[-6:-4],'%.2f'%difflib.SequenceMatcher(None,norm(t),norm(g)).ratio(),'sure %.2f'%np.exp(np.mean([a.avg_logprob for a in S] or [-9])),shape(x,16000),'|',g,flush=True)
if kind=='match':
    au,tx=clap(); al=[n for n in STAGES]; short=lambda n:re.split(r'\. ?Loud|, close',STAGES[n][0])[0]; E=np.stack([tx(short(n)) for n in al])
    for n in al:
        if names and n not in names: continue
        print(n)
        for f in takes('fx',n): x=load(f,48000); s=E@au(x); print('  ',f[-6:-4],'fit %.2f, rank %d of %d, '%(s[al.index(n)],(s>s[al.index(n)]).sum()+1,len(al)),shape(x,48000),flush=True)
if kind=='music':
    au,tx=clap(); ask={'dnb metal':'drum and bass with distorted metal guitars','hurdy-gurdy, oud':'middle eastern oud and hurdy-gurdy melody with hand percussion','anvil':'industrial metal with anvil strikes','choir':'dark low male choir','strings':'fast staccato orchestral strings','horns':'french horns melody','bells':'bells','light':'hopeful bright light music','singer':'song with a singer, vocals with lyrics','quiet':'sparse quiet acoustic intro'}; E=np.stack([tx(t) for t in ask.values()])
    for n in names or ['stage','fight','causeway','foundry','ramparts','prologue','gate']:
        for f in takes('music',n): x=load(f,48000); s=np.stack([E@au(x[a:a+480000]) for a in range(0,len(x)-480000,240000*4)]); print(os.path.basename(f),'%.0f s'%(len(x)/48000),*[f'{k} {v:.2f}' for k,v in zip(ask,s.mean(0))],flush=True)
