const paths=[
'M4 11V8a2 2 0 014 0v2-4a2 2 0 014 0v4-3a2 2 0 014 0v4-2a2 2 0 014 0v6q0 7-8 7-4 0-6-3l-4-6q0-3 3-2l4 3h5',
'M6 13V5a1.7 1.7 0 013.4 0v6-8a1.7 1.7 0 013.4 0v8-7a1.7 1.7 0 013.4 0v8-5a1.7 1.7 0 013.4 0v8q0 7-7 7-4 0-6-3l-5-7q0-3 3-1Z',
'M7 11Q4 9 3 12T6 17L9 20Q16 23 20 17L22 7Q22 4 19.5 5L17 11L18 3Q17 1 15 3L13.5 10L13 3Q12 1 10 3L10 12Q8 16 5 13Q4 10 7 9L8 8Q7 5 4 7L3 10',
'M7 13l8-10q2.5-1 2.5 1.5L13 12q2-2 3.5 0 3-1 3.5 2-1 8-7 8-4 0-6-3L3 13q0-3 3-2l4 3M9 9L6 5Q5 2 8 3l4 3',
'M7 13L4 4q.5-3 3.5-1L12 11l4-9q3-1 3 2l-3 8q4-1 4 3 0 7-7 7-4 0-6-3l-4-6q0-3 3-1l4 3h4M12 11l4 1'];
const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
let flashDone=false,guideTime=0,camera=false,videoStream,detector,busy=false,ready=false,cleanLock=false,timer,context,beat=0;
const exportHead=document.head.cloneNode(true),exportBody=document.body.cloneNode(true);
for(let item of [...exportHead.children])if(!item.matches('meta, title, style'))item.remove();
function exportTemplate(){return '<!doctype html><html lang="zh-CN"><head>'+exportHead.innerHTML+'</head><body>'+exportBody.innerHTML+'</body></html>'}
let qs=new URLSearchParams(location.search);
for(let k of ['to','msg','heart','met','timeLine','skyLine'])if(qs.has(k))config[k]=qs.get(k).slice(0,160);
$('met').max=dayKey();
if(!validDay(config.met))config.met=dayKey();
config.to=Array.from(config.to).slice(0,20).join('');
if(qs.has('theme')&&themes[+qs.get('theme')])config.theme=+qs.get('theme');
if(/^#[a-f0-9]{6}$/i.test(qs.get('tint')))config.tint=qs.get('tint');
function button(parent,id,name,html,fn){let b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name);b.id=id;b.innerHTML=html;b.onclick=fn;$(parent).append(b);return b}
const modes=['雪松','星海','相册','心愿','时光'],poses=['握拳','张掌','拇指食指捏合','比心','比耶'];
modes.forEach((n,i)=>button('modes','mode'+i,poses[i]+' · '+n,icon(paths[i])+n,()=>i===4&&mode===4?restartShow():change(i)));
const tool=(id,name,d,fn)=>button('tools',id,name,icon(d),fn);
tool('replay','重播开场 · R','M4 10a8.4 8.4 0 118 10M4 4v6h6',()=>play(0));
tool('mail','收起或显示祝福','M2 5h20v14H2zM2 6l10 8L22 6',()=>{letter=mode===0?!letter:true;if(mode!==0)change(0);wake()});
tool('settings','定制姓名、日期、照片和主题 · E','M3 6h4m4 0h10M3 12h11m4 0h3M3 18h5m4 0h9M7 4h4v4H7zM14 10h4v4h-4zM8 16h4v4H8z',edit);
tool('audio','播放或关闭音乐','M9 18V6l11-3v12M9 18c0 4-7 5-7 1s7-5 7-1M20 15c0 4-7 5-7 1s7-5 7-1',()=>{if(!config.music){$('song').click();return}config.audio=!config.audio;music();wake()});
tool('hide','纯净画面 · H','M2 12q10-15 20 0-10 15-20 0M15 12a3 3 0 11-6 0 3 3 0 016 0',()=>clean(true,true));
tool('full','全屏','M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('当前浏览器不支持全屏')}})
function toast(msg){$('toast').textContent=msg;$('toast').style.opacity=1;clearTimeout(timer);timer=setTimeout(()=>$('toast').style.opacity=0,3700)}
function sound(hz,len=.65,vol=.046){
 if(!config.audio||!context||document.hidden)return;
 let time=context.currentTime;
 for(let r of [1,2.01]){let o=context.createOscillator(),g=context.createGain();o.frequency.value=hz*r;g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(vol/(r*r*r),time+.018);g.gain.exponentialRampToValueAtTime(.0001,time+len*2);o.connect(g);g.connect(context.destination);o.start();o.stop(time+len*2+.05)}
}
function music(){
 $('audio').classList.toggle('on',config.audio&&!!config.music);
 let a=$('music');a.pause();
 if(!config.audio||document.hidden||!started)return;
 try{context??=new (window.AudioContext||window.webkitAudioContext)();context.resume()}catch{}
 if(config.music){if(a.getAttribute('src')!==config.music)a.src=config.music;a.volume=.45;a.play().catch(()=>toast('请点音乐按钮重试'))}
}
document.addEventListener('visibilitychange',music);
function clean(v,lock=false){document.body.classList.toggle('clean',v);cleanLock=v&&lock;hideAt=v?0:clock+12}
function wake(){if(!cleanLock)clean(false)}
function guide(){
 $('return').textContent=camera?'张掌 1 秒返回':'返回星海';
 $('pinchHelp').textContent=camera?'拇指食指松开再碰一下 · 其余三指伸展':'左右滑动或点击按钮翻页';
 $('guide').textContent=camera?['张开手掌，散开星海','移动手掌浏览 · 拇指食指碰一下看照片','松开再捏一下换照片 · 五指张开停稳 1 秒返回','比耶看时光 · 握拳回到雪松','握拳回到雪松'][mode]:(window.isSecureContext&&!matchMedia('(pointer:coarse)').matches?'开启手势后，照着下方手势试试 · 也可轻触':['轻触星海，展开回忆','拖动星海 · 轻触照片查看','左右轻扫，翻看回忆','轻触时光，点亮烟花','轻触雪松，回到圣诞树'][mode]);
 $('guide').style.opacity=1;guideTime=clock+7
}
function setWords(){
 if(ready)prepareName(giftName()).catch(()=>toast('姓名字体未加载，请检查网络后重试'));
 $('dear').textContent='TO：'+giftName();$('poem').textContent=config.msg;
 modes.forEach((n,i)=>$('mode'+i).classList.toggle('on',i===mode))
}
function play(skip=0,shoot=false){
 if(!ready)return;resetRecognition();
 $('edit').close();$('open').hidden=true;started=true;mode=0;letter=true;clock=performance.now()/1000;opening=clock-skip/introSpeed;sceneAt=clock-3;flashDone=skip>4.45;weights=from=[1,0,0,0]; $('focus').hidden=true;document.body.classList.remove('play');setWords();clean(shoot,shoot);hideAt=shoot?0:clock+18;music();sound(989)
}
$('open').onclick=()=>play();function showPhoto(dir=0){
 let p=config.photos[photo];$('photo').src=p.src;$('count').textContent='MEMORY '+String(photo+1).padStart(2,'0')+' / '+String(pics.length).padStart(2,'0');
 $('caption').textContent=p.caption;
 let at=hit.find(f=>f.i===photo);focusPoint=at||{x:X,y:Y};
 let offset=dir?'translateX('+dir*50+'px)':originFocus();
 $('card').animate([{transform:offset,opacity:.04,filter:'blur(6px)'},{transform:'none',opacity:1,filter:'blur(0px)'}],{duration:dir?390:740,easing:'cubic-bezier(.18,.73,.23,1)'});
}
function originFocus(){return 'translate('+(focusPoint.x-X)+'px,'+(focusPoint.y-Y)+'px) scale(.15)'}
function step(n){photo=(photo+n+pics.length)%pics.length;showPhoto(n);sound(698);wake()}

function change(next,idx){
 if(!started||!ready||$('edit').open)return;
 if(idx!=null)photo=idx;
 if(mode===next){if(mode===2&&idx!=null)showPhoto();return}
 if((clock-opening)*introSpeed<6)opening=clock-8.6/introSpeed;
 if(mode===2){
 let anim=$('card').animate([{transform:'none',opacity:1},{transform:originFocus(),opacity:0}],{duration:440,easing:'ease-in'});
 $('focus').animate([{opacity:1},{opacity:0}],440);
 anim.onfinish=()=>{if(mode!==2)$('focus').hidden=true}
 }
 if(next!==1&&next!==2)pinch.reset();
 oldMode=mode;mode=next;from=weights.slice();sceneAt=clock;
 if((mode===1&&oldMode===2)||(mode===2&&oldMode===1)){sceneAt=clock-2;from=[0,1,0,0]}
 if(mode===4)restartShow();
 if(mode===2){if(idx==null&&oldMode===1&&hit.length)photo=hit.reduce((p,c)=>abs(p.x-X)<abs(c.x-X)?p:c).i;
 $('focus').hidden=false;showPhoto()}
 if(mode===0)letter=true;
 setWords();sound([523,784,880,659,988][mode]);guide();wake()
}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('return').onclick=()=>change(1);
let startPt=null;
function down(e){if(!started||e.target.closest('button,dialog'))return;startPt=[e.clientX,e.clientY,targetPhase,targetTilt]}
function drag(e){if(!startPt||mode!==1)return;targetPhase=startPt[2]+(e.clientX-startPt[0])/W*4;targetTilt=clamp(startPt[3]+(e.clientY-startPt[1])/H*.41,-.13,.13)}
function up(e){
 if(!startPt)return;let dx=e.clientX-startPt[0],dy=e.clientY-startPt[1];startPt=null;
 if(mode===2&&abs(dx)>38){step(dx<0?1:-1);return}
 if(Math.hypot(dx,dy)>10)return;
 if(document.body.classList.contains('clean')){clean(false);return}
 if(mode===2&&e.target===$('focus')){change(1);return}
 if((mode<2||mode===3)&&(clock-opening)*introSpeed>5){
 let p=hit.slice().reverse().find(f=>Math.hypot(e.clientX-f.x,e.clientY-f.y)<Math.max(16,f.s/2));
 if(p){change(2,p.i);return}
 }
 wake()
}
addEventListener('pointerdown',down);addEventListener('pointermove',e=>{drag(e);if(e.pointerType==='mouse'&&started&&!cleanLock)wake()});addEventListener('pointerup',up);addEventListener('pointercancel',()=>startPt=null);
addEventListener('keydown',e=>{
 if(!started||$('edit').open)return;
 let k=e.key.toLowerCase();
 if(k==='h')clean(!document.body.classList.contains('clean'),true);
 if(k==='r')play(0,cleanLock);if(k==='e')edit();
 if(/^[1-5]$/.test(k)){if(k==='5'&&mode===4)restartShow();else change(+k-1)};
 if(k==='escape'){clean(false);if(mode===2)change(1)}
 if(mode===2&&['arrowright','arrowleft'].includes(k))step(k==='arrowright'?1:-1)
});
async function refresh(){
 let all=await Promise.all(config.photos.map(async p=>{let im=await load(p.src);return {im,orb:sphere(im)}}));
 pics=all;photo=Math.min(photo,pics.length-1);config.main=Math.min(config.main,pics.length-1);
 buildPoints();
 if(mode===2)showPhoto()
}
function edit(){if(!started)return;$('edit').scrollTop=0;$('link').replaceChildren();renderAlbum();$('edit').showModal()}
$('close').onclick=()=>{if($('met').reportValidity())$('edit').close()};$('edit').onclose=()=>{setWords();if(mode===4)restartShow();wake()};
for(let key of ['to','msg','met','timeLine','skyLine','heart']){$(key).value=config[key];$(key).oninput=()=>{if(key==='met'&&!validDay($(key).value))return;config[key]=$(key).value;setWords()}}
$('met').onchange=()=>{if(!validDay($('met').value)){$('met').value=config.met;toast('请选择不晚于今天的日期')}};
themes.forEach(([name],i)=>button('themes','theme'+i,name,name,()=>{config.theme=i;config.tint='';applyTheme()}));
$('tint').oninput=e=>{config.tint=e.target.value;applyTheme()};$('reset').onclick=()=>{config.tint='';applyTheme()};
function read(file){return new Promise((yes,no)=>{let r=new FileReader();r.onload=()=>yes(r.result);r.onerror=no;r.readAsDataURL(file)})}
async function compress(file){
 let im=await load(await read(file)),k=Math.min(1,1600/Math.max(im.width,im.height)),c=canvas(im.width*k,im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.88)
}
function upload(input,fn){
 input.onchange=async()=>{if(!input.files.length)return;
 $('status').textContent='正在处理…';$('save').disabled=true;
 try{await fn([...input.files]);await refresh();renderAlbum();$('status').textContent='已更新，请导出网页保留修改。'}
 catch{$('status').textContent='读取失败，请换一张浏览器支持的照片或音频。'}
 finally{input.value='';$('save').disabled=false}}
}
for(let k of ['append','replace'])upload($(k),async files=>{
 let list=[];for(let f of files)list.push({src:await compress(f),caption:f.name.replace(/\.[^.]+$/,'')});
 if(k==='replace'){config.photos=list;config.main=0}else config.photos.push(...list)
});
upload($('song'),async files=>{config.music=await read(files[0]);config.audio=true;$('track').textContent=config.track=files[0].name;music()});
$('track').textContent=config.track;
function renderAlbum(){
 $('album').replaceChildren();
 config.photos.forEach((p,i)=>{
 let el=document.createElement('div');el.className='item';
 el.innerHTML='<label style="margin:0"><img alt="替换照片"><input type="file" accept="image/*"></label><input maxlength="90" aria-label="照片文字"><button aria-label="删除此照片">×</button>';
 el.querySelector('img').src=p.src;upload(el.querySelector('input'),async files=>p.src=await compress(files[0]));
 let text=el.children[1];text.value=p.caption;text.oninput=()=>{p.caption=text.value;if(mode===2&&photo===i)$('caption').textContent=p.caption};

 el.lastChild.disabled=config.photos.length<2;
 el.lastChild.onclick=async()=>{config.photos.splice(i,1);if(config.main>i)config.main--;await refresh();renderAlbum()};
 $('album').append(el)
 })
}
let fontData;
async function embeddedFont(){
 const path='fonts/MaShanZheng-Regular.ttf';
 const res=await fetch(new URL(path,document.baseURI));
 if(!res.ok)throw Error('font');
 const buf=await res.arrayBuffer();
 if(new DataView(buf).getUint32(0)!==65536)throw Error('font');
 return read(new Blob([buf],{type:'font/ttf'}))
}
$('save').onclick=async()=>{
 $('save').disabled=true;
 try{
 const name=giftName();
 const snapshot={...config};
 delete snapshot.nameMask;
 if(name!=='豆糕'){
  $('status').textContent='正在保存姓名字形…';
  await prepareName(name);
  snapshot.nameMask={name,src:nameCanvas(name).toDataURL('image/png')}
 }
 let a=document.createElement('a'),data=JSON.stringify(snapshot).replaceAll('<','\\u003c');
 let output=exportTemplate().replace(/(<script id="gift"[^>]*>)[\s\S]*?(?=<\/script>)/,(_,tag)=>tag+data).replace('const localModels=true','const localModels=false');
 const fontURL='url('+'fonts/MaShanZheng-Regular.ttf'+')';
 if(output.includes(fontURL)){
  $('status').textContent='正在打包字体与照片…';
  fontData??=await embeddedFont();
  output=output.replace(fontURL,'url('+fontData+')')
 }
 let url=URL.createObjectURL(new Blob([output],{type:'text/html;charset=utf-8'}));a.href=url;a.download='致冬夜里最重要的你.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);$('status').textContent='已请求下载。文件包含当前照片和已选音乐。'
 }catch{ $('status').textContent='字体加载失败，请从已部署的网页或本地预览服务重试。' }finally{ $('save').disabled=false }
};
$('share').onclick=invite;
const pinch=new AlbumPinch();
let pose='none',since=0,latched='',camSerial=0,prevPalm=null,anchor=null;
function resetRecognition(){
 pinch.reset();pose='none';latched='';anchor=prevPalm=null
}
function recognize(res){
 if(!camera||$('edit').open||(clock-opening)*introSpeed<4.8)return;
 const hand=res.multiHandLandmarks,video=$('cam');
 let {gesture:g,palmX:x,palmY:y}=classifyHands(hand);
 if(mode===1||mode===2){
  const event=pinch.read(hand,clock,video.videoWidth/video.videoHeight||4/3);
  if(event){
   pose='pinch';since=clock;prevPalm=null;anchor=null;latched='';
   if(event==='tap'){
    if(mode===1)change(2);
    else {step(1);guide()}
   }
   return
  }
 }
 // A single raised index finger is transitional and never navigates.
 if(g==='point')g='neutral';
 if(g!==pose){pose=g;since=clock;prevPalm=null;anchor={x,y};return}
 if(g==='open'&&mode===2){
  let lm=hand[0];
  if(!anchor||Math.hypot(x-anchor.x,y-anchor.y)>.064||dist2D(lm[4],lm[8])<getFingerStates(lm).palm*.57){
   since=clock;anchor={x,y};return
  }
  if(clock-since<1)return;
  change(1);latched='open';return
 }
 if(clock-since<.205)return;
 if(g==='none'||g==='neutral'){latched='';return}
 if(latched!==g){
  latched=g;change({open:1,fist:0,heart:3,peace:4}[g])
 }
 if(g==='open'&&mode===1){
  if(prevPalm){let dx=x-prevPalm.x,dy=y-prevPalm.y;if(abs(dx)>.006)targetPhase+=clamp(dx*3.2,-.25,.25);if(abs(dy)>.008)targetTilt=clamp(targetTilt+dy*.58,-.13,.13)}
  prevPalm={x,y}
 }
}
function stopCam(){
 camera=false;camSerial++;videoStream?.getTracks().forEach(t=>t.stop());$('cam').srcObject=null;resetRecognition();
 $('camera').classList.remove('on');$('camera').lastChild.textContent='开启手势';guide()
}
const CDN='https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240/';
function scriptLoad(url){return new Promise((yes,no)=>{let s=document.createElement('script');s.src=url;s.crossOrigin='anonymous';s.onload=yes;s.onerror=no;document.head.append(s)})}
async function track(id){
 if(id!==camSerial||!camera)return;
 try{if(!document.hidden&&$('cam').readyState>=2)await detector.send({image:$('cam')})}
 catch{stopCam();detector=null;toast('识别中断，仍可触控或点击切换');return}
 if(id===camSerial)setTimeout(()=>track(id),36)
}
$('camera').onclick=async()=>{
 if(camera||busy){stopCam();busy=false;return}
 if(!navigator.mediaDevices?.getUserMedia){toast('请用本机地址或 HTTPS 打开以使用摄像头');return}
 let id=++camSerial;busy=true;$('camera').lastChild.textContent='连接中 · 取消';
 try{
 let stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
 if(id!==camSerial){stream.getTracks().forEach(t=>t.stop());return}
 videoStream=stream;$('cam').srcObject=stream;await $('cam').play();
 if(!detector){
 let base=localModels&&location.protocol!=='file:'?new URL('hands/',document.baseURI).href:CDN;
 if(!window.Hands){try{await scriptLoad(base+'hands.js')}catch{if(base===CDN)throw Error();base=CDN;await scriptLoad(base+'hands.js')}}
 let engine=new window.Hands({locateFile:f=>base+f});
 engine.setOptions({maxNumHands:2,modelComplexity:0,minDetectionConfidence:.65,minTrackingConfidence:.64});
 engine.onResults(recognize);await engine.initialize();detector=engine
 }
 if(id!==camSerial)return;camera=true;$('camera').classList.add('on');$('camera').lastChild.textContent='手势已开启';guide();track(id)
 }catch(e){if(id===camSerial){stopCam();toast(e.name==='NotAllowedError'?'未获摄像头权限，仍可点击下方手势':'摄像头或识别模型不可用，请检查设备和网络')}}
 finally{if(id===camSerial)busy=false}
};
addEventListener('pagehide',stopCam);addEventListener('resize',resize);
$('edit').addEventListener('input',e=>{if(!e.target.closest('#link'))$('link').replaceChildren()});
$('edit').addEventListener('click',e=>{if(e.target.closest('#themes,#reset'))$('link').replaceChildren()});
if(!document.fullscreenEnabled)$('full').hidden=true;
async function init(){
 if(config.nameMask?.src?.startsWith('data:image/png;base64,')){
  savedMask=await load(config.nameMask.src).catch(()=>null)
 }
 prepareName(giftName()).catch(()=>toast('姓名字体未加载，请检查网络后重试'));
 resize();try{gpu()}catch(e){console.warn(e);gl=null}

 await Promise.all(Object.entries(media).map(async([k,v])=>art[k]=await load(v)));letters();applyTheme();await refresh();setWords();
 $('loading').hidden=true;ready=true;requestAnimationFrame(frame)
}
init().catch(err=>{console.error(err);$('loading').hidden=false;$('loading').textContent='加载未完成，请刷新重试'});
