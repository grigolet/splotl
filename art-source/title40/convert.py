"""convert.py <folder> <name> : a Kling draft (name.json of film.py) in full quality, name-hd.mp4"""
import sys; A=sys.argv; D0=A[1]; sys.argv=A[:2]
from film import *
sys.path.insert(0,'.'); d=json.loads((D/(A[2]+'.json')).read_text()); q=call('https://queue.fal.run/kling/v4.5-preview/draft-to-video',dict(draft_id=d['draft_id'])); t0=time.time(); print(q['request_id'],flush=True)
while call(q['status_url'])['status']!='COMPLETED': time.sleep(4)
r=call(q['response_url']); (D/(A[2]+'-hd.mp4')).write_bytes(R.urlopen(r['video']['url'],timeout=200).read()); open(os.path.expanduser('~/.local/share/splotl-tools/cost.log'),'a').write(f'{A[2]}-hd.mp4 kling/v4.5-preview/draft-to-video {12*.246:.2f}\n'); print('done',round(time.time()-t0))
