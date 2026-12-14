from pathlib import Path
import base64,json,mimetypes
root=Path(__file__).resolve().parent
def uri(p):
 return 'data:'+(mimetypes.guess_type(str(p))[0] or 'application/octet-stream')+';base64,'+base64.b64encode(p.read_bytes()).decode()
data=json.loads((root/'defaults.json').read_text())
for photo in data['photos']:
 photo['src']=uri(root/photo['src'])
assets={p.stem:uri(p) for p in sorted(root.glob('*.webp'))}
def read(name):return (root/'src'/name).read_text()
s=read('page.html').replace('@FONT@','fonts/MaShanZheng-Regular.ttf').replace('@CSS@',read('style.css')).replace('@DATA@',json.dumps(data,ensure_ascii=False)).replace('@ART@',json.dumps(assets))
for name in ['qr','poses','ink','scene','love','card','app']:
 s=s.replace('@'+name+'@',read(name+'.js'))
(root/'index.html').write_text(s)
