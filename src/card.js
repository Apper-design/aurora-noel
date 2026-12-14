const baseGift=JSON.parse($('gift').textContent);
async function invite(){
 let el=$('link');el.replaceChildren();
 let msg=document.createElement('p');el.append(msg);
 const local=location.protocol==='file:',loop=/^(localhost|127\.|\[::1\])/.test(location.hostname);
 let u=new URL(location.href);u.search='';u.hash='';
 if(local){msg.textContent='请先部署网页，再生成可访问的二维码。';return}
 if(loop){
  try{let r=await fetch('/mobile.json',{cache:'no-store'});let d=await r.json();if(!d.url)throw Error();u=new URL(d.url)}
  catch{msg.textContent='未找到局域网地址。请连接 Wi-Fi 后重新启动预览。';return}
 }
 let short={};
 for(let k of ['to','msg','heart','met','timeLine','skyLine','theme','tint'])if(config[k]!==baseGift[k])short[k]=config[k];
 let lan=/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(u.hostname);
 if(Object.keys(short).length){
  let payload=btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(short)))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  u.hash='v='+payload
 }
 const hint=lan?'同一 Wi-Fi 下预览，请保持电脑服务开启。':'';
 msg.textContent=hint+'链接和二维码只同步姓名、相遇日期、祝福与配色。自选照片和音乐请用「导出专属网页」。';
 const txt=document.createElement('textarea');txt.readOnly=true;txt.value=u.href;txt.onclick=()=>txt.select();
 const actions=document.createElement('div');actions.className='row';
 try{
  const qr=qrcode(0,'M');qr.addData(u.href);qr.make();
  const n=qr.getModuleCount(),unit=Math.floor(660/(n+8)),side=unit*(n+8);
  const paper=canvas(1000,1280),g=paper.getContext('2d');
  let grad=g.createLinearGradient(0,0,900,1280);
  ['#123753','#082035','#031023','#0c3542'].forEach((v,i)=>grad.addColorStop(i/3,v));
  g.fillStyle=grad;g.fillRect(0,0,1000,1280);
  const lakeH=art.lakes.height*.495;g.drawImage(art.lakes,art.lakes.width*.21,0,lakeH*1000/1280,lakeH,0,0,1000,1280);
  g.globalAlpha=.73;g.fillStyle=grad;g.fillRect(0,0,1000,1280);g.globalAlpha=1;
  const box=(x,y,w,h,r,c,line)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill();g.lineWidth=2;g.strokeStyle=line;g.stroke()};
  box(29,29,942,1222,55,'#b8faff09','#c1ffff75');
  box(40,40,920,1200,46,'#0000','#bbecff29');
  gem(g,0,500,157,174);
  for(const x of [144,856]){
   star(g,x,162,15,.93,'#efffff');g.strokeStyle='#ccffff88';g.beginPath();g.moveTo(x,162);g.lineTo(x<500?374:626,162);g.stroke()
  }
  box(129,271,742,742,52,'#b9faff1a','#bcfaffaa');
  box(143,285,714,714,42,'#ffffff','#fff');
  g.fillStyle='#05192a';
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(qr.isDark(i,j))g.fillRect(500-side/2+(j+4)*unit,642-side/2+(i+4)*unit,unit,unit);
  g.fillStyle='#e5fbff';g.textAlign='center';g.font='38px "Songti SC",serif';g.letterSpacing='7px';g.fillStyle='#a9d9e6';g.fillText('识别二维码',500,1098,850);
  g.font='49px "Songti SC",serif';g.letterSpacing='5px';g.fillStyle='#effaff';g.fillText('拆开属于你的圣诞礼物',500,1181,850);
  const img=new Image;img.src=paper.toDataURL();img.className='giftcard';img.alt='识别二维码，拆开属于你的圣诞礼物';el.append(img);
  const save=document.createElement('a');save.href=img.src;save.download='冬夜礼物.png';save.textContent='保存二维码贺卡';actions.append(save)
 }catch(e){msg.textContent+=' 文字较长，请复制链接。'}
 const copy=document.createElement('button');copy.textContent='复制预览链接';
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(u.href);copy.textContent='已复制'}catch{txt.hidden=false;txt.focus();txt.select();copy.textContent=document.execCommand('copy')?'已复制':'请长按复制'}};
 actions.append(copy);txt.hidden=true;el.append(actions,txt);
 requestAnimationFrame(()=>el.scrollIntoView({block:'nearest'}))
}
function readGift(){
 if(!location.hash.startsWith('#v='))return;
 try{
  let bytes=Uint8Array.from(atob(location.hash.slice(3).replaceAll('-','+').replaceAll('_','/')),x=>x.charCodeAt(0));
  const gift=JSON.parse(new TextDecoder().decode(bytes));
  for(let k of ['to','msg','heart','met','timeLine','skyLine'])if(typeof gift[k]==='string')config[k]=gift[k].slice(0,160);
  if([0,1,2].includes(gift.theme))config.theme=gift.theme;
  if(/^#[a-f0-9]{6}$/i.test(gift.tint))config.tint=gift.tint
 }catch{}
}
readGift();
