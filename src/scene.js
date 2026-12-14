const $=id=>document.getElementById(id), config=JSON.parse($('gift').textContent), media=JSON.parse($('assets').textContent);
const themes=[['翡翠极光','#b8efff','#62f8e0'],['冬日暖光','#ffe3ab','#ffbd59'],['雪夜落地窗','#ff8987','#ff454f']];
let art={},pics=[],W,H,D,S,mobile,X,Y,T,B,R,started=false,opening=0,mode=0,photo=0,sceneAt=0,oldMode=0,phase=0,targetPhase=0,tilt=0,targetTilt=0,letter=true,clock=0,hideAt=0;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,p)=>a+(b-a)*p, smooth=x=>(x=clamp(x),x*x*(3-2*x)),tau=2*Math.PI,{sin,cos,pow,abs,sqrt}=Math;
let seed=38231;function rand(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
const noise=()=>rand()+rand()+rand()-1.5;
function load(src){return new Promise((yes,no)=>{const im=new Image;im.onload=()=>yes(im);im.onerror=no;im.src=src})}
function canvas(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function crop(ctx,im,x,y,w,h){let l=Math.min(im.width/w,im.height/h);ctx.drawImage(im,(im.width-w*l)/2,(im.height-h*l)/2,w*l,h*l,x,y,w,h)}
const sky=$('sky').getContext('2d'),fx=$('fx').getContext('2d'),tc=$('title').getContext('2d');
let ice,gold,tint,titleMap,branch,portraitMap;
function resize(){
 W=innerWidth;H=innerHeight;S=Math.min(W,H);D=Math.min(devicePixelRatio||1,2,Math.max(1,Math.sqrt(3400000/(W*H))));
 mobile=W/H<=1.2;X=W/2;Y=H*(mobile?.4:.423);R=Math.min(W*.43,H*.30);T=mobile?H*.157:H*.125;B=mobile?Math.min(H*.593,T+W*1.14):H*.864;
 for(let c of [sky,fx]){
  const scale=c===sky&&mobile?Math.max(D,Math.min(devicePixelRatio||1,3,Math.sqrt(3000000/(W*H)))):D;
  c.canvas.width=Math.round(W*scale);c.canvas.height=Math.round(H*scale);
  c.setTransform(c.canvas.width/W,0,0,c.canvas.height/H,0,0)
 }
 $('dust').width=W*D;$('dust').height=H*D;
 if(gl)gl.viewport(0,0,W*D,H*D);
}
function applyTheme(){
 let [name,c,a]=themes[config.theme];ice=config.tint||c;gold=a;tint=ice.match(/\w\w/g).map(x=>parseInt(x,16)/255);
 document.body.style.setProperty('--ice',ice);document.body.style.setProperty('--gold',gold);
 document.body.dataset.scene=config.theme;$('tint').value=ice;
 Array.from($('themes').children).forEach((b,i)=>b.classList.toggle('on',i===config.theme));
 if(!art.script)return;
 colorLetters();frostedFir();
}
function glow(ctx,x,y,r,color,a){
 if(a<.003||r<=0)return;
 const grad=ctx.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color);grad.addColorStop(.3,color+'55');grad.addColorStop(1,color+'00');
 ctx.save();ctx.globalAlpha*=clamp(a);ctx.globalCompositeOperation='lighter';ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()
}
function star(g,x,y,r,a,c='#fff4d4'){
 if(r<.3||a<.01)return;g.save();g.globalAlpha*=clamp(a);glow(g,x,y,r*1.65,c,.5);
 g.translate(x,y);g.fillStyle='#ffffff';g.beginPath();
 for(let i=0;i<8;i++){let k=i%2?r*.084:r;g.lineTo(cos(i*Math.PI/4)*k,sin(i*Math.PI/4)*k*1.15)}g.closePath();g.fill();g.restore()
}
function gem(g,id,x,y,w,rot=0){
 const s=art.gems.width/2;g.save();g.translate(x,y);g.rotate(rot);
 g.drawImage(art.gems,id%2*s,Math.floor(id/2)*s,s,s,-w*.5,-w*.5,w,w);g.restore()
}
function sphere(im){
 const c=canvas(320),g=c.getContext('2d');g.beginPath();g.arc(160,160,157,0,tau);g.clip();
 crop(g,im,0,0,320,320);
 let l=g.createRadialGradient(150,148,14,160,160,158);
 for(let [v,k] of [[0,'#ffd99700'],[.64,'#fedca400'],[.85,'#0d16267d'],[.94,'#c4e9ff66'],[.974,'#ffdda880'],[1,'#fffbea']])l.addColorStop(v,k);
 g.fillStyle=l;g.fillRect(0,0,320,320);
 g.beginPath();g.ellipse(92,62,52,20,-.58,0,tau);l=g.createLinearGradient(75,38,98,93);l.addColorStop(0,'#ffffffce');l.addColorStop(1,'#ffffff00');g.fillStyle=l;g.fill();
 g.beginPath();g.arc(160,160,152,.25,1.2);g.strokeStyle='#fff1ccad';g.lineWidth=3;g.stroke();star(g,62,48,20,1);
 return c
}
const flakes=Array.from({length:400},()=>[rand(),rand(),rand()]),twinkles=Array.from({length:130},()=>[rand(),rand(),rand()]);
const quietScene=matchMedia('(prefers-reduced-motion: reduce)');
const roomLights=[[5,191],[56,187],[92,203],[136,197],[193,179],[241,202],[267,225],[310,236],[347,276],[398,271],[440,274],[481,766],[440,795],[404,814],[883,828],[928,793]];
function roomMotion(t,warm,img,left,dw,dh){
 if(quietScene.matches)return;
 sky.save();sky.translate(left,0);sky.scale(dw/img.width,dh/img.height);
 if(!warm){
  sky.beginPath();
  for(const [a,b] of [[0,37],[58,327],[347,495],[516,753],[774,884],[907,1048]]){
   sky.moveTo(a,Math.max(0,a*.17-55));sky.lineTo(b,Math.max(0,b*.17-55));sky.lineTo(b,b<328?540:635);sky.lineTo(a,a<328?540:635);sky.closePath()
  }
  sky.clip();sky.fillStyle='#e4f5ff';
  for(const [q,v,z] of flakes){
   const y=(v*690+t*(24+64*z*z))%690-10,x=q*1110-28+sin(t*.62+v*81)*17+11*cos(y*.009+q*35);
   sky.globalAlpha=.18+.6*z;sky.beginPath();sky.ellipse(x,y,.68+z*z*2.5,1+z*z*3.15,.16,0,tau);sky.fill()
  }
 }else{
  // Light only. Never resample or move the masonry and log pixels.
  sky.save();sky.globalCompositeOperation='lighter';
  for(const [x,y,h,w] of [[218,621,56,6],[243,600,81,9],[267,603,79,7],[285,622,41,5],[245,519,18,3]]){
   const phase=t*5.1+x,tip=-h*(.93+.13*sin(phase)+.08*sin(phase*1.73));
   const bend=w*(.8*sin(phase*.73)+.55*cos(phase*1.32));
   sky.save();sky.translate(x,y);
   const g=sky.createLinearGradient(0,0,0,tip);
   g.addColorStop(0,'#ffae3200');g.addColorStop(.48,'#ffab3640');g.addColorStop(.83,'#ff731c80');g.addColorStop(1,'#ff5a0800');
   sky.fillStyle=g;sky.beginPath();sky.moveTo(-w,0);
   sky.bezierCurveTo(-w+bend,tip*.45,-w-bend,tip*.72,bend,tip);
   sky.bezierCurveTo(-bend,tip*.69,w+bend,tip*.48,w,0);sky.fill();sky.restore()
  }
  sky.restore();
  const heat=.5+.24*sin(6*t)+.15*sin(11.2*t)+.1*cos(17*t);
  glow(sky,250,607,196,'#ff7d21',.12+.26*heat);
  sky.save();sky.translate(251,843);sky.scale(.52,1);glow(sky,0,0,134,'#ff922a',.08+.25*heat);sky.restore();
  for(let j=0;j<13;j++){
   const a=(t*.41+j*.381966)%1;
   glow(sky,251+31*sin(j*31+a*2),609-145*a,2.8+j%3,'#ffb54d',sin(a*Math.PI)*.88)
  }
  for(const [x,y] of [[349,87],[398,49],[438,145]]){
   const k=sin(5*t+x)+.48*sin(9*t+y);
   glow(sky,x+1.65*k,y-3+1.25*k,12,'#ffcf67',.56+.17*k);
   glow(sky,x,y,62,'#ffa03c',.32+.14*k)
  }
  for(const [x,y] of roomLights)glow(sky,x,y,24,'#ffc663',.34+.27*sin(t*(1.4+x%5*.3)+x))
 }
 sky.restore()
}
function polarCurtain(t,left,ww,baseY){
 if(quietScene.matches)return;
 sky.save();sky.translate(left,0);sky.scale(ww/1000,baseY/360);sky.globalCompositeOperation='lighter';
 // Overlapping soft pools follow the two existing arcs without strip boundaries.
 for(let b=0;b<2;b++)for(let i=0;i<10;i++){
  const u=(i+.5)/10,q=t*.48+u*9+b*2;
  const x=(b?395:179)+u*(b?360:210)+8*sin(q);
  const y=(b?196:149)-u*174+12*sin(q*.81);
  sky.save();sky.translate(x,y);sky.rotate(-.54);sky.scale(b?79:58,33+6*cos(q));
  const g=sky.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'#35f5c9');g.addColorStop(.45,'#19cfa990');g.addColorStop(1,'#00a78f00');
  sky.fillStyle=g;sky.globalAlpha=sin(Math.PI*u)*(.074+.057*sin(q));sky.fillRect(-1,-1,2,2);sky.restore()
 }
 sky.restore()
}
function night(t,illum){
 if(config.theme && started && Number.isFinite(water)){
  const warm=config.theme===1,img=warm?art.hearth:art.window;
  const dh=water/(warm?.846:.817),dw=mobile?Math.max(W*1.18,dh*1.39):W,dx=treeX-dw*(warm?.438:.46);
  sky.save();sky.fillStyle='#100912';sky.fillRect(0,0,W,H);
  sky.drawImage(img,Math.min(0,dx),0,dw,dh);if(dx<0&&dw+dx<W)sky.drawImage(img,img.width-4,0,4,img.height,dw+dx-1,0,W-dw-dx+1,dh);
  roomMotion(t,warm,img,Math.min(0,dx),dw,dh);
  const darkness=1-weights[0];
  sky.fillStyle='rgba(5,3,13,'+clamp(.035+.4*(1-illum)+darkness*(warm?.62:.72))+')';sky.fillRect(0,0,W,H);
  if(mobile){
   const shade=sky.createLinearGradient(0,dh*.82,0,dh);
   shade.addColorStop(0,'#10091200');shade.addColorStop(.55,'#10091244');shade.addColorStop(1,'#100912');
   sky.fillStyle=shade;sky.fillRect(0,dh*.82,W,.19*dh)
  }else if(!warm){let g=sky.createLinearGradient(.6*W,0,.75*W,0);g.addColorStop(0,'#14000700');g.addColorStop(1,'#14000787');sky.fillStyle=g;sky.fillRect(.6*W,0,.4*W,H)}
  sky.translate(treeX,water);sky.scale(widthFir*.13,H*.012);
  let shadow=sky.createRadialGradient(0,0,0,0,0,1);shadow.addColorStop(0,'#1a0800df');shadow.addColorStop(1,'#1a080000');
  sky.globalAlpha=weights[0];sky.fillStyle=shadow;sky.fillRect(-1,-1,2,2);sky.restore();return
 }
 let i=0,h=art.lakes.height/2,w=art.lakes.width/2,ww=mobile?Math.max(W,H*1.14):W;
 let horizon=[.705,.71,.56,.56][i],baseY=mobile?B-.034*H:H*.747;
 let x=(i%2)*w+4,y=(i>>1)*h+4,left=(W-ww)*[.18,.44,.22,.27][i],depth=H-baseY;
 if(mobile){
  // Fit the sky uniformly. Keep the moon clear of the edge and the controls.
  ww=Math.max(W,(baseY+1)*(w-8)/((h-8)*horizon));
  left=clamp(.15*W-.14*ww,W-ww,0);
 }
 const skyH=mobile?ww*(h-8)*horizon/(w-8):baseY+1;
 sky.drawImage(art.lakes,x,y,w-8,(h-8)*horizon,left,baseY+1-skyH,ww,skyH);
 polarCurtain(t,left,ww,baseY);
 const bands=mobile?52:86;
 for(let j=0;j<bands;j++){
 let r=j/bands,d=quietScene.matches?0:(sin(t*1.55-j*.77)*3.6+cos(t*1.13+j*2.28)*1.9)*(.18+.82*r);
 sky.drawImage(art.lakes,x,y+(h-8)*(horizon+r*(1-horizon)),w-8,(h-8)*(1-horizon)/bands,left-6+d,baseY+depth*r,ww+12,depth/bands+1)
 }
 sky.fillStyle='rgba(1,6,16,'+(.8-.75*illum)+')';sky.fillRect(0,0,W,H);
 if(config.tint){sky.save();sky.globalCompositeOperation='soft-light';sky.fillStyle=ice+'99';sky.fillRect(0,0,W,H);sky.restore()}
 let shade=sky.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#00061322');shade.addColorStop(.78,'#03101b04');shade.addColorStop(1,'#00061572');sky.fillStyle=shade;sky.fillRect(0,0,W,H);
 if(!mobile){glow(sky,W*.74,H*.14,S*.27,ice,.038+.016*sin(t));sky.fillStyle='#02091625';sky.fillRect(0,0,W,H);let vignette=sky.createRadialGradient(W*.85,H*.52,0,W*.85,H*.52,W*.218);vignette.addColorStop(0,'#020a1b92');vignette.addColorStop(1,'#020a1b00');sky.fillStyle=vignette;sky.fillRect(0,0,W,H)}
 for(let [x,y,f] of twinkles){sky.globalAlpha=(.48+.46*sin(t*1.7+51*f))*illum;sky.fillStyle='#ffffff';sky.fillRect(x*W,y*.69*H,1+f,1+f)}
 sky.globalAlpha=1
}
function snow(g,t,amount){
 g.save();g.fillStyle='#e0f3ff';for(let [x,y,z] of flakes){
 let a=x*W+sin(t*.45+y*37)*24,b=((y+t*(.012+z*z*.034))%1)*H;
 g.globalAlpha=amount*(.18+.68*z)*(.8+.2*sin(x*40+2*t));
 if(z>.983)gem(g,0,a,b,11+z*4,t*.2+x);else{g.beginPath();g.arc(a,b,.3+z*z*1.32,0,tau);g.fill()}
 }g.restore()
}
let mobileArt;
function letters(){
 const pieces=[[586,15,511,47],[589,67,510,460],[355,527,956,116],[490,652,696,47]];
 mobileArt=pieces.map(([x,y,w,h])=>{
 let c=canvas(w,h),ctx=c.getContext('2d');
 ctx.drawImage(art.invitation,x,y,w,h,0,0,w,h);
 let im=ctx.getImageData(0,0,w,h),a=im.data;
 for(let i=0;i<a.length;i+=4){
 let k=(a[i]*.4+a[i+1]*.4+a[i+2]*.2);
 a[i+3]=255*smooth((k-29)/50)
 }
 ctx.putImageData(im,0,0);return c
 })
}
function welcome(t){
 const c=sky,im=art.invitation;
 if(!mobile){
 let w=H*im.width/im.height,h=H;
 if(W>w){
 c.drawImage(im,0,0,155,im.height,0,0,(W-w)/2+155*w/im.width,H);
 c.drawImage(im,im.width-155,0,155,im.height,W/2+w/2-155*w/im.width,0,(W-w)/2+155*w/im.width,H);
 c.drawImage(im,155,0,im.width-310,im.height,(W-w)/2+155*w/im.width,0,(im.width-310)*w/im.width,H)
 }else c.drawImage(im,(W-w)/2,0,w,h);
 star(fx,X,H*.317,12+6*sin(t*1.4),.87,gold)
 }else{
 c.save();c.imageSmoothingQuality='high';
 const plate=art.winterSky,scale=Math.max(W/plate.width,H/plate.height);
 const dw=scale*plate.width,dh=scale*plate.height;
 if(dh<=H+1)c.drawImage(plate,(W-dw)/2,0,dw,dh);
 else{
  // Crop excess sky between the two landscape edges, keeping both horizons intact.
  const top=H*.32,bottom=H*.70;
  c.drawImage(plate,0,0,plate.width,top/scale,0,0,W,top);
  c.drawImage(plate,0,top/scale,plate.width,plate.height-(H-bottom+top)/scale,0,top,W,bottom-top);
  c.drawImage(plate,0,plate.height-(H-bottom)/scale,plate.width,(H-bottom)/scale,0,bottom,W,H-bottom)
 }
 const cut=(i,cy,sw)=>{const src=mobileArt[i],sh=sw*src.height/src.width;c.drawImage(src,X-sw/2,H*cy-sh/2,sw,sh)};
 const size=Math.min(W*.72,H*.385);
 cut(0,.144,Math.min(W*.56,H*.33));
 cut(1,.38,size);
 cut(2,.616,Math.min(W*.89,H*.63));
 cut(3,.705,Math.min(W*.73,H*.48));
 c.restore();star(fx,X,H*.38,10+3*sin(t*2),.84,'#ffdcaa')
 }
 snow(fx,t,mobile?.22:.48);
 for(let i=0;i<6;i++){let a=i*tau/6-Math.PI/2,r=mobile?Math.min(W*.72,H*.385)*.425:H*.2;star(fx,X+cos(a)*r,H*(mobile?.38:.317)+sin(a)*r,7,pow(Math.max(0,sin(t*1.5+i*1.1)),6))}
}
// The tree, its droplet field and its reflection use the same waterline.
function frostedFir(){
 let w=art.fir.width,h=art.fir.height;
 branch=canvas(w,h);
 let ctx=branch.getContext('2d');ctx.drawImage(art.fir,0,0);
 let im=ctx.getImageData(0,0,w,h),d=im.data;
 for(let i=0;i<d.length;i+=4){
  if(!d[i+3])continue;
  let l=.23*d[i]+.63*d[i+1]+.14*d[i+2], frost=smooth((l-50)/135),warm=smooth((d[i]-d[i+2])/37);
  let hue=config.tint?tint:[[.29,.86,1],[1,.65,.18],[1,.065,.13]][config.theme];
  let amount=.94*smooth((l-16)/102)*(1-.64*warm);
  for(let k=0;k<3;k++){
   let value=mix(d[i+k],hue[k]*l*1.32+Math.max(0,l-218)*3.3,amount);
   d[i+k]=value*(.81+.23*frost+.07*warm)
  }
 }
 ctx.putImageData(im,0,0);
 
}
let treeX,widthFir,water;
function layoutFir(age){
 B=mobile?Math.min(H*.593,T+W*1.14):H*.864;
 const bias=mobile?0:Math.min(W*.06,H*.108);
 treeX=X-bias;
 widthFir=Math.min((B-T)*.798,W*.407+(mobile?W*.54:0));
 if(config.theme)B-=H*(mobile?.029:.044);water=T+.979*(B-T);

}
function ripple(t,v){if(config.theme)return;
 let y=water,w=Math.min(W*.38,H*.45),x=treeX,h=B-T;
 sky.save();sky.translate(x,y);
 const alpha=v*weights[0];
 if(alpha>.002){
  // Reflect adjacent rows continuously downwards, with depth-dependent waves.
  const len=Math.min(H-y,h*.32),px=branch.height;
  for(let n=0;n<96;n++){
   const u=n/96, row=len*u,line=len/96;
   const off=(sin(n*.93+t*2.7)+.7*sin(n*2.71-t*1.7))*(.35+u*widthFir*.031);
   const k=(.979-u*.405+.014*u*sin(n*45+t))*px;
   sky.globalAlpha=alpha*(.69-.42*u)*(1-u)*(.76+.19*cos(n*15+t*2));
   sky.drawImage(branch,0,k-6,branch.width,7,-widthFir/2+off,row,widthFir,line+.55)
  }
  sky.save();sky.scale(1,.1);
  let rg=sky.createRadialGradient(0,0,0,0,0,widthFir*.21);rg.addColorStop(0,'#000616ea');rg.addColorStop(1,'#02091a00');
  sky.fillStyle=rg;sky.globalAlpha=alpha;sky.fillRect(-widthFir*.22,-widthFir*.22,widthFir*.44,widthFir*.44);sky.restore()
  // A broken frost line hides the straight cut at the base of the trunk.
  for(let j=0;j<215;j++){
   let a=sin(j*123.5),dx=widthFir*.146*a*(.4+.6*abs(cos(j*57))),dy=widthFir*(.008*sin(j*51)+.005*cos(j*24))*(1-.58*abs(a));
   sky.globalAlpha=alpha*(.22+.55*pow(cos(j*88),4))*(1-abs(dx)/(.148*widthFir));
   sky.fillStyle=j%5===1?gold:j%3?ice:'#415978';
   sky.fillRect(dx,dy,widthFir*(.002+.02*pow(sin(j*9),4)),.4+1.2*pow(cos(j*18),4))
  }
  sky.globalCompositeOperation='lighter';
  for(let j=0;j<158;j++){
   let k=j/158,b=sin(j*43+t*1.7),xx=b*widthFir*(.015+.05*k),yy=k*h*.19;
   sky.fillStyle=j%3?gold:ice;sky.globalAlpha=alpha*(1-k)*(.06+.37*pow(cos(j*48+t*2.3),8));
   sky.fillRect(xx-widthFir*.01,yy,widthFir*(.004+.045*pow(sin(j*61+t*.8),4)),.5+1.2*b*b)
  }
 }
 sky.globalCompositeOperation='lighter';
 for(let n=0;n<5;n++){
  let u=(t*.112+n/5)%1,r=w*u;
  if(r<1)continue;
  for(let j=0;j<64;j++){
   let a=j*tau/64;
   if(sin(a)<0&&abs(cos(a)*r)<widthFir*.062)continue;
   let k=.47+.36*sin(7*a+t+n)+.17*sin(j*37+t);
   sky.globalAlpha=v*(.25+.75*weights[0])*sin(u*Math.PI)*Math.max(0,k)*.68;
   sky.lineWidth=.55+.57*pow(sin(a*3+t),4);sky.strokeStyle=(j+n)%4?ice:gold;
   sky.beginPath();sky.ellipse(0,.57*sin(j*6+t),r,.088*r,0,a,a+.089+.009*sin(j*6));sky.stroke()
  }
 }sky.restore()
}
function fire(t){
 if(t<0)return;
 sky.save();sky.globalCompositeOperation='lighter';
 for(let n=0;n<3;n++){
 let a=(t-[0,.8,3.8][n])%8.4;if(a<0||a>1.62)continue;
 let x=mode===3?W*(n===1?.83:.17):W*(n===0?.158:n===1?.256:.113),y=H*(n===0?.25:n===1?.408:.32),r=Math.min(H*.142,W*.114)*(n===1?.62:1);
 glow(sky,x,y,r*.8,gold,Math.exp(-a*6)*.7);
 for(let j=0;j<64;j++){
 let an=j*2.4,k=(.49+.51*abs(sin(j*143)))*r;
 sky.strokeStyle=j%6?gold:ice;sky.lineWidth=j%4?.82:1.2;
 function pt(b){let d=(1-Math.exp(-b*2.75))*k;return [x+d*cos(an)+b*b*1.4,y+sin(an)*d*.83+b*b*r*.079]}
 for(let i=0;i<11;i++){let b=a-i*.036;if(b<0)break;sky.globalAlpha=clamp((1.57-a-.23*sin(j*57))*.62)*(1-i/11)*(.46+.5*abs(sin(j*8+t*5)));if(a<.89){sky.beginPath();sky.moveTo(...pt(b));sky.lineTo(...pt(Math.max(0,b-.034)));sky.stroke()}
 else{let [x0,y0]=pt(b);sky.fillStyle=j%4?gold:ice;sky.fillRect(x0,y0,1.25,1.25)}}
 } }sky.restore()
}
// Spatial point field. Four target positions share one persistent point identity.
let gl=$('dust').getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true}),program,field,attrs={},N=innerWidth<700?36000:86000;
function shader(kind,src){let s=gl.createShader(kind);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)}
function gpu(){
 if(!gl)return;program=gl.createProgram();
 shader(gl.VERTEX_SHADER,`
 precision highp float;
 attribute vec3 fir,orbit,heart,wreath,rgb;
 attribute vec2 meta;
 uniform vec4 weights,geo;
 uniform vec3 tint;
 uniform vec2 screen,pan,base;
 uniform float time,pixel,front,blast,appear;
 varying vec4 col;
 void main(){
 float f=meta.x,g=meta.y,s=time;
 float a=orbit.x+pan.x+.115*s,rad=orbit.y;
 float z=sin(a)*rad;
 vec3 gal=vec3(cos(a)*rad*screen.x*.485,(.28*z+orbit.z+cos(a)*rad*.105+pan.y-.025)*screen.y,z);
 float y=fir.y;
 float limit=front-.078*abs(fir.x)+.018*sin(fir.x*25.+front*11.)+.009*sin(fir.x*60.-front*16.)+.04*(g-.5);
 float lit=smoothstep(-.016,.035,limit-y);
 float rim=exp(-abs(y-limit)*46.)*appear*step(y,.926);
 vec3 tree=vec3(fir.x*base.y+base.x,geo.y+y*(geo.z-geo.y)-screen.y*.5,0.);
 tree.x+=sin(f*64.+s)*rim*1.8;
 tree.y-=rim*g*g*6.;
 float beat=1.+.009*sin(s*2.7);
 vec2 strand=heart.xy*beat;
 strand+=.012*vec2(sin(s+heart.z*2.),cos(s*1.5+heart.z*3.));
 vec3 ht=vec3(strand*geo.x+vec2(0.,geo.w-screen.y*.5),heart.z*.3);
 vec3 wr=vec3(wreath.xy*geo.x+vec2(0.,geo.w-screen.y*.5),wreath.z);
 vec3 p=tree*weights.x+gal*weights.y+ht*weights.z+wr*weights.w;
 p.xy+=blast*screen.y*vec2(cos(f*628.),sin(f*628.))*(.018+.31*g*g);
 p.xy*=1.+.035*p.z*(1.-weights.w);
 float flick=.5+.5*sin(610.*f+s*(1.+g*3.));
 float shine=pow(flick,10.);
 vec3 light=mix(tint,vec3(1.,.74,.43),step(.7,f));
 vec3 color=mix(light,mix(tint,tint.g<.6?vec3(1.,.13,.18):vec3(1.,.76,.48),step(.5,heart.z)*step(heart.z,1.5)),weights.z);
 float face=weights.w*step(.5,wreath.z);
 color=mix(color,mix(tint,vec3(1.),.44*shine)*rgb*(1.18+shine*.8),face);
 float treeOp=(.063+.072*g+.4*shine)*lit+.32*rim;
 float op=mix(.18+.31*g+.37*shine,treeOp,weights.x);
 op*=1.-.19*weights.y;
 op=mix(op,(.12+.56*shine)*(1.-blast),face);
 op*=1.-.65*weights.z;op*=1.-smoothstep(.45,1.,weights.w);
 col=vec4(color*(.86+.6*shine*(1.-face)),op);
 float size=mix(.5+1.09*g*g+shine*1.35+weights.w*.78,.4+.59*g+shine*1.22+rim*.4,weights.x);
 size=mix(size,.54+.56*g*g+.94*shine,face);gl_PointSize=max(1.,pixel*size*(1.+.09*p.z));
 gl_Position=vec4(p.xy/screen*vec2(2.,-2.),0.,1.);
 }`);
 shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec4 col;void main(){vec2 d=2.*gl_PointCoord-1.;float a=col.a*(1.-smoothstep(.03,1.,dot(d,d)));gl_FragColor=vec4(col.rgb*a,a);}`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 for(let n of 'weights geo tint screen pan base time pixel front blast appear'.split(' '))attrs[n]=gl.getUniformLocation(program,n);
 field=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,field);
 let off=0;for(let k of ['fir','orbit','heart','wreath','rgb','meta']){let l=gl.getAttribLocation(program,k),sz=k==='meta'?2:3;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,sz,gl.FLOAT,false,68,off);off+=sz*4}
}
function buildPoints(){
 seed=342524;let c=canvas(500,620),g=c.getContext('2d');g.drawImage(art.fir,0,0,500,620);
 let src=g.getImageData(0,0,500,620).data,points=[];
 for(let i=0;i<src.length;i+=4)if(src[i+3]>132&&src[i]+src[i+1]+src[i+2]>350&&i/4<500*574)points.push(i/4);
 makeNeedles(points);
 const sample=clockDust,ar=new Float32Array(N*17);
 for(let i=0;i<N;i++){
 let px=points[Math.floor(rand()*points.length)],u=rand(),f=rand(),a=rand()*tau,q=rand()*tau;
 let y=(Math.floor(px/500)+rand())/620,x=(px%500+rand())/500-.5;
 let radius=[.42,.69,.92][i%3]+noise()*(i%5?.026:.13);
 let lane=i%3,offset=noise()*(i%9===0?.168:.076);
 
 let [hx,hy]=valentine(q,lane,offset);
 
 let [wx,wy,k,red,green,blue]=sample(i);
 ar.set([x+noise()*.002,y+noise()*.002,.24*rand(),a,radius,noise()*(i%5?.009:.06),hx,hy,lane,wx,wy,k,red,green,blue,f,u],i*17)
 }
 if(gl){gl.bindBuffer(gl.ARRAY_BUFFER,field);gl.bufferData(gl.ARRAY_BUFFER,ar,gl.STATIC_DRAW)}else fallback=ar
}
const introSpeed=1.4;
let fallback;
function particles(t,w,front,blast,appear){
 if(w[3]>.9999){if(gl)gl.clear(gl.COLOR_BUFFER_BIT);return}
 if(!gl){
 for(let i=0;i<N;i+=4){let j=i*17,f=fallback,ang=f[j+3]+phase+t*.06,x=X+(treeX-X+f[j]*widthFir)*w[0]+cos(ang)*f[j+4]*W*.52*w[1]+R*(w[2]*f[j+6]+w[3]*f[j+9]),y=mix(H/2,Y,w[2]+w[3])+w[0]*(T+f[j+1]*(B-T)-H/2)+w[1]*(.28*sin(ang)*f[j+4]+f[j+5]+tilt)*H+R*(w[2]*f[j+7]+w[3]*f[j+10]);
 fx.fillStyle=f[j+15]>.7?gold:ice;fx.globalAlpha=(.44-.37*w[0]-.405*w[2])*(1-w[0]*(f[j+1]>front?1:0))*(1-w[3]*(f[j+11]>.5?.93:0));fx.fillRect(x,y,1.2,1.2)}
 fx.globalAlpha=1;return
 }
 gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform4fv(attrs.weights,w);gl.uniform4f(attrs.geo,R,T,B,Y);gl.uniform2f(attrs.screen,W,H);
 gl.uniform2f(attrs.base,treeX-X,widthFir);gl.uniform2f(attrs.pan,phase,tilt);gl.uniform3fv(attrs.tint,tint);
 for(let [n,v] of Object.entries({pixel:D*Math.min(1.16,S/850+.32),time:t,front,blast,appear}))gl.uniform1f(attrs[n],v);
 gl.drawArrays(gl.POINTS,0,N)
}
function tree(t,vis,front,appear){
 if(vis<.003)return;
 let h=B-T,w=widthFir,dx=treeX-w/2;
 sky.save();sky.globalAlpha=vis*appear;
 if(front<1.08){

  sky.beginPath();sky.moveTo(dx,T);
  for(let i=0;i<=128;i++){
   let x=i/128-.5;
   sky.lineTo(treeX+x*w,T+h*(front-.078*abs(x)+.018*sin(x*25+front*11)+.009*sin(x*60-front*16)))
  }
  sky.lineTo(dx+w,T);sky.closePath();sky.clip()
 }
 sky.drawImage(branch,dx,T,w,h);sky.restore();
 if(front>0&&front<.995){
  fx.save();fx.globalCompositeOperation='lighter';
  // Each wisp curves towards a sampled needle. There are no free-falling
  // trajectories below the skirt or across the trunk and water.
  const j0=Math.max(0,Math.floor((front-.068)*620)),j1=Math.min(574,Math.ceil((front+.166)*620));
  for(let j=j0;j<=j1;j++){
   let y=j/620, list=needles[j];
   for(let n=0;n<list.length;n+=4){
    let x=list[n],id=list[n+1],z=list[n+2],k=list[n+3];
    let p=front-y-.078*abs(x)+.018*sin(x*25+front*11)+.009*sin(x*60-front*16)+.048*(id-.5);
    if(p<-.124||p>.04)continue;
    let fall=clamp(1+p/.124),s=(1-fall),slip=(.035+.072*z)*s;
    let xx=treeX+w*(x+slip*(sin(k*22+t*3)*.11-.58*x)),yy=T+h*(y-slip);
    fx.globalAlpha=vis*smooth(fall*2.5)*smooth((.04-p)*19)*(.19+.64*k);
    fx.strokeStyle=id<.24?gold:ice;fx.lineWidth=.42+.73*pow(k,4);
    fx.beginPath();fx.moveTo(xx,yy);
    let tail=h*.012*z*s;
    fx.lineTo(xx-tail*(x*.66+.14*sin(k*22+t*3)),yy-tail-.62);fx.stroke()
   }
  }fx.restore()
 }
}
const needles=Array.from({length:620},()=>[]);
function makeNeedles(points){
 for(let line of needles)line.length=0;
 let val=2718,rng=()=>((val=Math.imul(val,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<23200;i++){
  let px=points[Math.floor(rng()*points.length)],j=Math.floor(px/500);
  if(j>574)continue;
  needles[j].push((px%500+rng())/500-.5,rng(),rng(),rng())
 }
}
function frostLine(t,opacity){if(config.theme)return;
 if(opacity<.002)return;
 let w=widthFir;
 fx.save();fx.translate(treeX,water);
 for(let j=0;j<132;j++){
  let x=sin(j*52.8)*.095,y=.006*sin(j*73)+.003;
  fx.globalAlpha=opacity*(.26+.5*cos(j*23)**2)*(1-abs(x)*8);
  fx.fillStyle=j%5===0?gold:j%3?ice:'#435779';
  fx.fillRect(x*w,y*w,w*(.005+.021*sin(j*59)**4),.5+.99*cos(j*7)**2)
 }
 fx.restore()
}
function topper(t,age,vis){
 if(vis<.005)return;
 let k=smooth((age-.32)/.64),x=treeX,y=T-.041*S,r=S*.096*(.4+.6*k);
 fx.save();fx.globalAlpha=vis*k;glow(fx,x,y,r*.77,ice,.28);
 // Pivot on the crystal core, offset within the sprite.
 const angle=quietScene.matches?0:t*tau/9;
 fx.save();fx.translate(x,y);
 // Five thin crystal slices spin around the upright axis, with a bevel visible edge-on.
 const width=cos(angle),depth=sin(angle);
 for(let i=-2;i<=2;i++){
  fx.save();fx.translate(i*r*.016*depth,0);fx.scale(Math.sign(width||1)*Math.max(.038,abs(width)),1);
  if(i!==0)fx.globalAlpha*=.27*abs(depth);
  gem(fx,0,-r*.047,-r*.019,r);fx.restore()
 }
 fx.restore();star(fx,x,y,r*.175,.76+.23*sin(t*1.9),gold);
 fx.restore();scatterBoughs(age-4.24,vis)
}
const locations=[[.225,-.05],[.339,.093],[.428,-.144],[.498,.044],[.554,.201],[.628,-.212],[.679,-.044],[.707,.275],[.765,.116],[.819,-.31],[.848,-.096],[.886,.277]];
let hit=[],focusPoint;
function jewelPosition(i,n,m,t,isPhoto){
 let h=B-T,[fy,fx0]=locations[i%12],a=tau*(i+(isPhoto?0:.45))/n-Math.PI*.5;
 if(m===0){
 if(!isPhoto){fy=.18+(i*.381966%1)*.745;fx0=((i*7.39%1)-.5)*fy*.94}
 if(i>=12&&isPhoto){fy=.21+(i*.61803%1)*.69;fx0=((i*.732%1)-.5)*fy*.85}
 let s=h*(isPhoto?.041+.015*fy:.038+.016*fy);
 return [treeX+fx0*widthFir,T+fy*h,s,fy]
 }
 if(m===1){
 let j=i%3,z=Math.floor(i/3),tot=Math.ceil((n-j)/3),ang=z*tau/tot+j*1.15+(isPhoto?0:.62)+phase+t*.115,rad=[.42,.69,.92][j];
 let dep=sin(ang)*rad;return [X+cos(ang)*rad*W*.485,H*(.475+.28*dep+.105*rad*cos(ang)+tilt),S*(isPhoto?.108:.041)*(1+.57*dep)*Math.min(1,Math.sqrt(14/n)),dep]
 }
 if(m===2){
 let q=isPhoto?[.68,1.6,2.35,3.93,4.683,5.603][i%6]:[.32,1.09,1.977,2.74,3.53,4.27,5.187,5.96,3.14][i%9];
 let [hx,hy]=valentine(q,i%3,.008*sin(t+i));return [X+R*hx,Y+R*hy,R*(isPhoto?.19+.014*sin(i*8):.108),0]
 }
 return [X+R*.908*cos(a),Y+R*.908*sin(a),R*(isPhoto?.199:.136),0]
}
// Resolve spacing once on the complete tree, before the reveal starts.
let anchorKey='',treeAnchors=[];
function fixedHangers(){
 const key=[treeX,widthFir,T,B,pics.length].join('/');
 if(key===anchorKey)return treeAnchors;
 const rows=[pics.length,18].map((n,k)=>Array.from({length:n},(_,i)=>jewelPosition(i,n,0,0,!k)));
 const sorted=rows.flat().sort((a,b)=>a[3]-b[3]);
 for(let pass=0;pass<3;pass++)for(let j=sorted.length-1;j>0;j--)for(let i=0;i<j;i++){
  const l=sorted[i],r=sorted[j],dx=l[0]-r[0],dy=l[1]-r[1],dist=Math.hypot(dx,dy),gap=(l[2]+r[2])*.58;
  if(dist<gap){const mv=(gap-dist)/(dist+.01);l[0]+=dx*mv;l[1]+=dy*mv}
 }
 anchorKey=key;return treeAnchors=rows
}
function ornaments(t,w,front){
 const anchors=fixedHangers(),list=[];hit=[];
 for(let kind=0;kind<2;kind++){
 let photoBall=kind===0,n=anchors[kind].length;
 for(let i=0;i<n;i++){
 let x=0,y=0,s=0,z=0,alpha=0;
 for(let m=0;m<4;m++)if(w[m]>0){
 let p=m===0?anchors[kind][i]:jewelPosition(i,n,m,t,photoBall),v=w[m];x+=p[0]*v;y+=p[1]*v;s+=v*p[2];z+=v*p[3];
 let show=m<2;
 alpha+=v*(m===0?smooth((front-p[3]-.005)*15):show?1:0)
 }
 if(alpha>.01)list.push({x,y,s,z,i,photoBall,alpha})
 }}
 list.sort((a,b)=>a.z-b.z);
 for(let {x,y,s,z,i,photoBall,alpha} of list){
 fx.save();fx.globalAlpha*=alpha;
 if(w[0]>.05){fx.strokeStyle=gold+'a0';fx.lineWidth=.64;fx.beginPath();fx.moveTo(x,y-s*.99);fx.lineTo(x,y-s*.31);fx.stroke()}
 
 if(!photoBall&&config.theme===1)fx.filter='sepia(.55)';
 if(photoBall){
 glow(fx,x,y,s*.76,gold,.14);fx.drawImage(pics[i].orb,x-s/2,y-s/2,s,s);star(fx,x-s*.34,y-s*.34,s*.14,.7+.2*sin(t+i),ice);
 hit.push({x,y,s,i});
 }else gem(fx,[0,3,1,3,2,1][i%6],x,y,s,sin(t+i*20)*.075);
 fx.restore()
 }
}
const heartCurve=(()=>{
 const arr=[];let len=0;
 for(let i=0;i<=1024;i++){
  let q=tau*i/1024,x=1.16*sin(q)**3,y=-(13*cos(q)-5*cos(2*q)-2*cos(3*q)-cos(4*q))/17-.1-.155*Math.max(0,cos(q))**14;
  if(i)len+=Math.hypot(x-arr[i-1][0],y-arr[i-1][1]);
  arr.push([x,y,len])
 }
 let k=1;
 return Array.from({length:2048},(_,j)=>{
  let d=j*len/2048;while(arr[k][2]<d)k++;
  let a=arr[k-1],b=arr[k],f=(d-a[2])/(b[2]-a[2]);
  return [mix(a[0],b[0],f),mix(a[1],b[1],f),Math.atan2(b[1]-a[1],b[0]-a[0])]
 })
})();
function valentine(q,lane,drift=0){
 let [x,y,a]=heartCurve[Math.floor(q*2048/tau)&2047];
 return [x+drift*sin(a),y-drift*cos(a)]
}
function scatterBoughs(t,v){
 if(t<0||t>2.3)return;
 fx.save();fx.globalCompositeOperation='lighter';
 for(let j=0;j<15;j++){
  let f=.075+j*.055,side=j%2?1:-1,age=t-.4*f-.052*cos(j*32);
  if(age<0)continue;
  let x=treeX+side*widthFir*(.014+.41*f),y=T+(B-T)*f;
  let l=S*(.115+.17*(.5+.5*cos(j*61))),slope=.15+.62*(.5+.5*sin(j*17));
  glow(fx,x,y,S*.078,gold,v*.44*Math.exp(-age*6));
  for(let k=0;k<145;k++){
   let seed=j*197+k,u=(seed*.618034)%1,w=sin(seed*352),p=(age-u*.155)/(.98+.68*(.5+.5*cos(seed*43)));
   if(p<=0||p>1)continue;
   let a=1-(1-p)**3,d=l*a*(.075+.925*u),fall=p*p*.088*S;
   let xx=x+side*d,yy=y-d*(slope+.14*sin(k%4*34+j)+.057*w)+fall*(1-.4*w)+d*p*w*.12;
   fx.globalAlpha=v*(1-smooth(p))*(.37+.61*cos(seed*56)**2);
   fx.fillStyle=k%4?gold:ice;
   let z=.55+1.37*pow(cos(k*67),8);
   fx.fillRect(xx,yy,z,z);
   if(k%42===1)star(fx,xx,yy,z*3,.58,ice)
  }
 }fx.restore()
}
function ray(t){
 if(t<0||t>1.04)return;
 const rect=$('title').getBoundingClientRect(),k=clamp(t/.88);
 for(let j=0;j<85;j++){
 let a=clamp(k-j/165),x=mix(treeX+.12*(B-T),rect.x+rect.width*.19,a),y=mix(T+(B-T)*.31,rect.y+rect.height*.42,a)-sin(a*Math.PI)*S*.082;
 
 fx.globalAlpha=clamp((1-j/85)*(1-smooth((t-.76)*4)));fx.fillStyle=j%2?ice:gold;fx.fillRect(x,y+sin(j*720)*j*.074,1.56,1.56)
 }fx.globalAlpha=1
}
let from=[1,0,0,0],weights=from.slice(),prior=0,firstFrame=true;
function frame(now){
 const t=clock=now*.001,dt=Math.min(.08,t-prior);prior=t;
 fx.clearRect(0,0,W,H);
 if(!started){welcome(t);requestAnimationFrame(frame);return}
 let age=(t-opening)*introSpeed,p=smooth((t-sceneAt)/1.34),m=[0,1,1,2,3][mode];
 phase=mix(phase,targetPhase,1-Math.exp(-dt*5));tilt=mix(tilt,targetTilt,1-Math.exp(-dt*4));
 weights=from.map((x,i)=>mix(x,i===m?1:0,p));R=mix(Math.min(W*.38,H*.345),Math.min(H*.266,W*.36),weights[3]);
 let ill=.33+.67*smooth((age-4.32)/1.05),appear=smooth((age-.58)/.45),front=clamp((age-.97)/3.22,-.2,1.26),blast=sin(p*Math.PI)*(.25+abs(from[m]-1)*.75);
 layoutFir(age);night(t,ill);if(age<.55){sky.save();fx.save();fx.globalAlpha=sky.globalAlpha=1-smooth(age/.55);welcome(t);sky.restore();fx.restore()}ripple(t,appear*smooth((front-.94)*10));
 if(!config.theme&&weights[0]>.65)fire(age-5.06);
 tree(t,weights[0],front,appear);frostLine(t,weights[0]*smooth((front-.967)*19));
 if(mode===3)fire(t-sceneAt-.56);
 wish(t,weights[2]);if(mode===2)orbit(t);drawShow(t,weights[3]);particles(t,weights,front,blast,appear);
 if(appear>.001){fx.save();fx.globalAlpha=appear;ornaments(t,weights,front);fx.restore()}
 topper(t,age,weights[0]);snow(fx,t,(.19+.51*ill)*(config.theme?1-weights[0]:1));
 let vis=weights[0];message((age-6.02)/2.18,vis);if(vis>.9&&letter){ray(age-5.24)}
 if(age>4.45&&!flashDone){sound(1046,.45);flashDone=true}
 if(age>5.42&&!document.body.classList.contains('play')){document.body.classList.add('play');guide()}
 if(hideAt&&clock>hideAt&&!$('edit').open&&mode!==2){clean(true);hideAt=0}
 if(guideTime&&clock>guideTime)$('guide').style.opacity=0;
 requestAnimationFrame(frame)
}
