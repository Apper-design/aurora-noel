from pathlib import Path
import base64,json,mimetypes,hashlib,re,sys
root=Path(__file__).resolve().parent
def uri(p):
 return 'data:'+(mimetypes.guess_type(str(p))[0] or 'application/octet-stream')+';base64,'+base64.b64encode(p.read_bytes()).decode()
data=json.loads((root/'defaults.json').read_text())
# Reuse the soundtrack embedded in the published page. No standalone MP3 in Git.
def soundtrack():
 if len(sys.argv)>1:
  audio=Path(sys.argv[1]).read_bytes()
 else:
  page=root/'index.html'
  match=re.search(r'<script id="gift" type="application/json">(.*?)</script>',page.read_text(),re.S) if page.exists() else None
  if not match:
   raise SystemExit('请恢复仓库中的 index.html，或运行 python3 build.py /path/to/cozy.mp3')
  audio=base64.b64decode(json.loads(match[1])['music'].split(',')[-1],validate=True)
 if hashlib.sha256(audio).hexdigest()!='37407cdd193616d0792e60159268a947759f103b3ce56d1a96ad3e1922a8c778':
  raise SystemExit('默认配乐校验失败，请恢复仓库中的 index.html 或提供原版 Cozy Lofi Christmas。')
 return 'data:audio/mpeg;base64,'+base64.b64encode(audio).decode()
data['music']=soundtrack()
for photo in data['photos']:
 photo['src']=uri(root/photo['src'])
assets={p.stem:uri(p) for p in sorted(root.glob('*.webp'))}
def read(name):return (root/'src'/name).read_text()
s=read('page.html').replace('@FONT@','fonts/MaShanZheng-Regular.ttf').replace('@CSS@',read('style.css')).replace('@DATA@',json.dumps(data,ensure_ascii=False)).replace('@ART@',json.dumps(assets))
for name in ['qr','poses','ink','scene','love','card','app']:
 s=s.replace('@'+name+'@',read(name+'.js'))
(root/'index.html').write_text(s)
