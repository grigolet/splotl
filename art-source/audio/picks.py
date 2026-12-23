# picks.py: measures the takes of the hero page lines (PICK in orders.py): what a speech recogniser hears, length, loudness, how high the voice goes, how bright it is
import os,re,glob,sys,difflib,numpy as np,soundfile as sf; from scipy.signal import resample_poly; from orders import PICK
from faster_whisper import WhisperModel
RAW=os.environ.get('RAW',os.path.dirname(os.path.abspath(__file__))+'/raw'); W=WhisperModel('base.en',device='cpu',compute_type='int8',cpu_threads=2); norm=lambda t:re.sub(r'[^a-z ]','',t.lower()).split()
for h,L in PICK.items():
    if sys.argv[1:] and h not in sys.argv[1:]: continue
    for j,t in enumerate(L):
        t=re.sub(r'\[.*?\] *','',t); print(h,j,t)
        for f in sorted(glob.glob(f'{RAW}/voice/{h}.pick{j}.n?.mp3')):
            d,r=sf.read(f); d=d.mean(1) if d.ndim>1 else d; x=resample_poly(d,160,441).astype('f'); S=list(W.transcribe(x,language='en',beam_size=2)[0]); g=' '.join(a.text.strip() for a in S)
            w=160; e=10*np.log10((x[:len(x)//w*w].reshape(-1,w)**2).mean(1)+1e-12); on=np.flatnonzero(e>e.max()-35); F=[]; 
            for i in range(0,len(x)-1024,512): # pitch by autocorrelation where it is loud
                y=x[i:i+1024]; 
                if 10*np.log10((y**2).mean()+1e-12)<e.max()-14: continue
                a=np.correlate(y,y,'full')[1023:]; k=20+int(a[20:200].argmax()); 
                if a[k]>.45*a[0]: F.append(16000/k)
            P=abs(np.fft.rfft(x))**2; q=np.fft.rfftfreq(len(x),1/16000); print('  ',f[-6:-4],'words %.2f'%difflib.SequenceMatcher(None,norm(t),norm(g)).ratio(),'%.2f s'%((on[-1]-on[0]+1)/100),'loud part %.0f%%'%((e>e.max()-10).mean()*100),'pitch %.0f..%.0f'%tuple(np.percentile(F or [0],[50,92])),'over 1500 Hz %.1f dB'%(10*np.log10(P[q>1500].sum()/P.sum())),'|',g,flush=True)
