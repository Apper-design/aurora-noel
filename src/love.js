const sparks=Array.from({length:1600},()=>[rand(),rand(),rand(),rand()]);
function wish(t,v){
 if(v<.01)return;
 const a=v*v,r=R*(1+.009*sin(t*2.7));
 fx.save();fx.translate(X,Y);fx.globalAlpha=a;
 const shade=fx.createRadialGradient(0,0,0,0,0,r);
 shade.addColorStop(0,'#02081db5');shade.addColorStop(1,'#03102000');fx.fillStyle=shade;fx.fillRect(-r,-r,2*r,2*r);
 fx.globalCompositeOperation='lighter';
 for(let j=0;j<5;j++){
 fx.beginPath();
 for(let i=0;i<=2048;i+=4){
 let [x,y,b]=heartCurve[i%2048],d=(j-2)*.018*sin(i*tau/512+t*.87+j*.7);
 fx.lineTo(r*(x+d*sin(b)),r*(y-d*cos(b)))
 }
 fx.strokeStyle=j%2?ice:gold;fx.lineWidth=j===2?1.8:.7;fx.globalAlpha=a*(j===2?.9:.48);fx.shadowColor=gold;fx.shadowBlur=7;fx.stroke()
 }
 fx.shadowBlur=0;
 for(let [q,f,g,k] of sparks){
 let [x,y]=heartCurve[Math.floor(q*2048)],u=(f+t*(.41+.32*g))%1;
 let xx=r*x*(1+.09*g*u),yy=r*(y+u*u*(.08+k**3*.51));
 fx.globalAlpha=a*(1-u*u)*(.62+g*.38);fx.fillStyle=g>.78?ice:gold;fx.fillRect(xx,yy,.5+k,1+u*g*6);
 if(k>.976)star(fx,xx,yy,3+g*6,.85,ice)
 }
 fx.globalAlpha=a;
 for(let s of [-1,1])star(fx,s*.714*r,-.798*r,13+4*sin(t*2+s),1,gold);
 fx.globalCompositeOperation='source-over';fx.textAlign='center';fx.textBaseline='middle';
 const lines=config.heart.trim().split(/\n/).filter(Boolean).flatMap(z=>z.match(/.{1,12}/gu)||[]).slice(0,6);
 let fs=Math.min(40,r*.147,1.43*r/Math.max(1,...lines.map(z=>z.length)),r*.66/Math.max(1,lines.length)),lh=fs*1.51;
 fx.font=fs+'px "Kaiti SC",STKaiti,KaiTi,ink,serif';fx.shadowBlur=10;fx.shadowColor=gold;fx.fillStyle=ice;
 lines.forEach((z,i)=>fx.fillText(z,0,(i-(lines.length-1)/2)*lh,r*1.42));
 fx.restore()
}
function orbit(t){
 let c=$('orbit'),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;
 if(c.width!==Math.round(w*D)||c.height!==Math.round(h*D)){c.width=Math.round(w*D);c.height=Math.round(h*D)}
 let g=c.getContext('2d');g.setTransform(D,0,0,D,w*D/2,h*D/2);g.clearRect(-w/2,-h/2,w,h);
 let x=w/2.96,y=h/2.96;
 for(let [a,b,k,f] of sparks){
 let q=(a+t*.016)%1*4,j=Math.floor(q),p=q-j,d=2+17*k**6*(1+.55*sin(12*q+t)),u=[2*p-1,1,1-2*p,-1][j]*(x+d),v=[-1,2*p-1,1,1-2*p][j]*(y+d);
 g.fillStyle=b<.55?gold:ice;g.globalAlpha=(.25+.75*f)*(.62+.38*sin(t*2+100*b));g.fillRect(u,v,1+b,1+b);
 if(k>.975)star(g,u,v,3+8*f,1,gold)
 }
 for(let j of [-1,1]){
 g.save();g.beginPath();g.rect(-w/2,-h/2,w,h);g.rect(-x,-y,2*x,2*y);g.clip('evenodd');
 g.scale(x,y);g.rotate(j*.41);g.beginPath();g.ellipse(0,0,1.39,.37,0,0,tau);g.strokeStyle=gold;g.lineWidth=.85/x;g.globalAlpha=.78;g.stroke();g.restore()
 }
}
// Day numbers use local calendar dates so daylight saving never changes the count.
function dayKey(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function validDay(s){return /^\d{4}-\d\d-\d\d$/.test(s)&&s>='1900-01-01'&&s<=dayKey()&&isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s}
function giftName(){return config.to.trim()||'亲爱的你'}
function elapsedDays(){return Math.max(1,1+Math.round((Date.parse(dayKey())-Date.parse(config.met))/86400000))}
let showStart=0,scriptCache;
function restartShow(){showStart=clock;wake()}
function clockDust(i){
 const a=i*2.399963,r=.99+noise()*.047;
 return [cos(a)*r,sin(a)*r-.25,.7,1,.8,.55]
}
const fineSerif='"Songti SC",STSong,"Noto Serif CJK SC",serif';
const showPalettes=[
 {line:'#d5f6ff',rim:'#89e6ff',type:'#dcf9ff',halo:'#3bb9ed',dust:'#95eaff',ink:['#f4ffff','#9aefff','#52bfff'],burst:['#8ceaff','#c7efff','#ffce91','#88e7ff','#d8ffff','#78caff']},
 {line:'#ffebcc',rim:'#ffda9c',type:'#ffe4b4',halo:'#ffae53',dust:'#ffdc96',ink:['#fffbdc','#ffd68a','#ff963c'],burst:['#ffc16d','#ffcca0','#ffe3ab','#ffd488','#ffbd59','#ffb77a']},
 {line:'#ffd3c6',rim:'#ff6c79',type:'#ffb6ab',halo:'#ff3948',dust:'#ff8795',ink:['#ffebcc','#ff8482','#ee263b'],burst:['#ff5968','#ffc798','#ff8891','#ff5c72','#ffad86','#ffdc9d']}
];
function showPalette(){return showPalettes[config.theme]||showPalettes[0]}
function showLine(text,y,sz,a){
 if(a<.01)return;
 fx.save();fx.globalAlpha=a;fx.textAlign='center';fx.textBaseline='middle';fx.font=sz+'px '+fineSerif;
 fx.fillStyle=showPalette().line;fx.shadowColor='#150905';fx.shadowBlur=6;
 const chars=Array.from(text),len=Math.max(1,Math.floor(W*.88/sz)),rows=Math.ceil(chars.length/len);
 for(let j=0;j<rows;j++)fx.fillText(chars.slice(j*len,(j+1)*len).join(''),X,y+(j-(rows-1)*.5)*sz*1.23,W*.9);
 fx.restore()
}
function dial(s,a,r,cy){
 const release=smooth((s-3.75)/.86),reveal=smooth((s-.21)/1.08);
 fx.save();fx.translate(X,cy);fx.globalAlpha=a;fx.scale(.9+.1*reveal+.31*release,.9+.1*reveal+.31*release);
 fx.strokeStyle=showPalette().rim;fx.fillStyle=showPalette().type;fx.shadowColor=showPalette().halo;fx.shadowBlur=4;
 for(const k of [.91,1,1.022]){
  fx.lineWidth=k===1?1.15:.58;fx.beginPath();fx.arc(0,0,k*r,-Math.PI/2,tau*reveal-Math.PI/2);fx.stroke()
 }
 fx.shadowBlur=0;fx.textAlign='center';fx.textBaseline='middle';fx.font=r*.175+'px Georgia,serif';
 for(let j=0;j<60*reveal;j++){
  const q=j*tau/60,x=sin(q),y=-cos(q);
  if(j%15===0){fx.fillText(['XII','III','VI','IX'][j/15],x*r*.784,y*r*.784);continue}
  fx.lineWidth=j%5?.64:1.64;fx.beginPath();fx.moveTo(x*r*.89,y*r*.89);const d=r*(j%5?.854:.801);fx.lineTo(x*d,y*d);fx.stroke()
 }
 const turn=(1-smooth((s-.42)/1.68))**1.38;
 for(const [angle,len] of [[-Math.PI*.31+turn*tau*.38,.61],[Math.PI/3+turn*tau*2,.85]]){
  fx.save();fx.rotate(angle);fx.lineWidth=1.3;fx.beginPath();fx.moveTo(0,.07*r);fx.lineTo(-.019*r,-len*r*.73);fx.lineTo(0,-len*r);fx.lineTo(.019*r,-len*r*.73);fx.closePath();fx.stroke();fx.restore()
 }
 gem(fx,0,-.014*r,-1.018*r,.28*r,.11*s);star(fx,0,0,r*.104,1);
 fx.restore();
 fx.save();fx.translate(X,cy);fx.rotate(-.27);fx.globalAlpha=.5*a;fx.strokeStyle=showPalette().rim;fx.lineWidth=.55;
 fx.beginPath();fx.ellipse(0,0,r*1.94,r*.352,0,0,tau);fx.stroke();fx.restore();
 const d=smooth((s-.95)/.63)*a,y=mobile?H*.636:H*.672;
 const days=elapsedDays().toLocaleString('en-US'),fs=Math.min(W*.041,H*.043),num=fs*(days.length>5?1.75:2.17);
 fx.save();fx.globalAlpha=d;fx.textAlign='center';fx.textBaseline='middle';fx.fillStyle=showPalette().type;fx.shadowBlur=9;fx.shadowColor=showPalette().halo;
 fx.font='italic '+num+'px Georgia,serif';const nw=fx.measureText(days).width;
 const nx=X+2*fs;fx.fillText(days,nx,y);fx.font=fs+'px '+fineSerif;
 fx.fillText('遇见你的第',nx-nw/2-2.98*fs,y);fx.fillText('天',nx+nw/2+fs,y);fx.restore();
 showLine(config.timeLine,mobile?H*.71:H*.774,Math.min(W*.043,H*.029),d)
}
function willow(x,y,r,age,color,seed,opacity){
 if(age<-.52||age>2.85)return;
 if(age<0){let p=1+age/.52;star(fx,x,y+(1-p)**2*H*.57,7,p,color);return}
 glow(fx,x,y,r*.94,color,.59*Math.exp(-5*age));
 const f=opacity*(1-smooth((age-1.14)/1.71));
 fx.strokeStyle=color;fx.fillStyle=color;fx.lineWidth=W>800?1.52:1.1;
 for(let j=0;j<(mobile?88:166);j++){
  const [u,v,b,k]=sparks[j+seed],q=u*tau,dx=r*(.38+.68*v)*cos(q),dy=r*(.36+.62*v)*sin(q);
  const fall=r*(.116+.052*k),end=age*(.88+.19*b),start=Math.max(0,end-.15-.55*k);
  fx.globalAlpha=f*(.63+.37*k)*(.8+.2*sin(j+age*13));
  fx.beginPath();
  for(let l=0;l<7;l++){
   const t=mix(start,end,l/6),travel=1-Math.exp(-t*2.34);
   const px=x+dx*travel+t*t*3,py=y+dy*travel+t*t*fall;
   fx.lineTo(px,py);
   if(l===6){fx.fillRect(px,py,2.4,2.8);if(j%9===0)star(fx,px,py,4.2,.85,color)}
   else if(b>.62)fx.fillRect(px,py,.9,1.1)
  }
  fx.globalAlpha*=.85;fx.stroke()
 }
}
// Keep the original painted artwork separate from user-entered names.
let nameFace, nameReady=false, savedMask;
function hasNameMask(name){return savedMask && config.nameMask?.name===name}
async function prepareName(name){
 if(name==='豆糕'||hasNameMask(name)||nameReady)return;
 if(!nameFace){
  const url=localModels?'fonts/Slideyouran-Regular.ttf':'https://cdn.jsdelivr.net/gh/Apper-design/aurora-noel@main/fonts/Slideyouran-Regular.ttf';
  nameFace=new FontFace('NoelYouran','url("'+url+'")');
 }
 try{
  const face=await nameFace.load();
  document.fonts.add(face);nameReady=true
 }catch(err){nameFace=null;throw err}
}
function nameCanvas(name){
 const c=canvas(1536,564),g=c.getContext('2d');
 if(hasNameMask(name)){g.drawImage(savedMask,0,0);return c}
 // Size from the actual glyph bounds, including Latin descenders and brush tips.
 g.font='420px NoelYouran,ink,"Kaiti SC",serif';
 const m=g.measureText(name),left=m.actualBoundingBoxLeft,right=m.actualBoundingBoxRight,
       up=m.actualBoundingBoxAscent,down=m.actualBoundingBoxDescent;
 const scale=Math.min(1.25,1230/Math.max(1,left+right),420/Math.max(1,up+down+.058*(left+right)));
 g.translate(768,292);g.transform(scale,-.058*scale,-.17*scale,scale,0,0);
 g.fillStyle='#fff';
 g.fillText(name,(left-right)/2,(up-down)/2);
 return c
}
const sparkPalettes=[
 {hot:'#ffffff',core:'#e8fcff',mid:'#64dcff',base:'#1588ff',halo:'#2cb8ff',spark:'#bdf2ff'},
 {hot:'#ffffff',core:'#fff5cc',mid:'#ffb845',base:'#e85d0c',halo:'#ff8a1e',spark:'#ffd97d'},
 {hot:'#ffffff',core:'#ffe6dc',mid:'#ff5c6c',base:'#d9122a',halo:'#ff2a40',spark:'#ffa89e'}
];
function sparkStar(g,x,y,r,a,col,core){
 g.save();g.translate(x,y);
 const rad=g.createRadialGradient(0,0,0,0,0,r*2.2);
 rad.addColorStop(0,core);rad.addColorStop(.28,col);rad.addColorStop(1,'rgba(0,0,0,0)');
 g.globalAlpha=a*.65;g.fillStyle=rad;g.beginPath();g.arc(0,0,r*2.2,0,tau);g.fill();
 g.globalAlpha=a;g.strokeStyle=core;
 for(const ang of [0,Math.PI/2,Math.PI/4,-Math.PI/4]){
  const len=(ang===0||ang===Math.PI/2)?r*1.45:r*.72;
  g.lineWidth=(ang===0||ang===Math.PI/2)?1.15:.65;
  g.beginPath();g.moveTo(-cos(ang)*len,-sin(ang)*len);g.lineTo(cos(ang)*len,sin(ang)*len);g.stroke()
 }
 g.restore()
}
function signedName(name){
 const key=config.theme+'|'+name+'|'+nameReady+'|'+!!hasNameMask(name);
 if(scriptCache?.key===key)return scriptCache;
 if(name==='豆糕'&&art.dougao){
  const artLayer=canvas(art.dougao.width,art.dougao.height),ctx=artLayer.getContext('2d');
  ctx.drawImage(art.dougao,0,0);
  const data=ctx.getImageData(0,0,artLayer.width,artLayer.height),px=data.data,glints=[];
  // Use the brightest channel for coverage, keeping black between brush hairs transparent.
  for(let j=0;j<px.length;j+=4){
   const lum=Math.max(px[j],px[j+1],px[j+2]);
   if(lum<12){px[j+3]=0;continue}
   px[j+3]=lum;
   for(let k=0;k<3;k++)px[j+k]=px[j+k]*255/lum;
   // Transfer copper highlights to glacial silver or ruby while retaining the original opacity.
   if(config.theme!==1){
    const white=px[j+2]/255,body=px[j+1]/255;
    if(config.theme===0){
     px[j]=46+72*body+137*white;px[j+1]=161+84*body+10*white;px[j+2]=255
    }else{
     px[j]=255;px[j+1]=26+62*body+167*white;px[j+2]=46+51*body+133*white
    }
   }
   if(lum>244&&((Math.imul(j/4,2654435761)>>>0)%1301===0))
    glints.push([(j/4%artLayer.width)*1536/artLayer.width,Math.floor(j/4/artLayer.width)*564/artLayer.height,((j/4)%83)/83])
  }
  ctx.putImageData(data,0,0);
  return scriptCache={key,c:artLayer,glints}
 }
 const src=nameCanvas(name),W=src.width,H=src.height,S=2,sw=W/S,sh=H/S;
 const off=canvas(sw,sh),og=off.getContext('2d');
 og.drawImage(src,0,0,sw,sh);
 const p=og.getImageData(0,0,sw,sh).data,N=sw*sh;
 const alpha=new Float32Array(N),dist=new Float32Array(N),INF=1e6;
 for(let i=0;i<N;i++){alpha[i]=p[i*4+3]/255;dist[i]=alpha[i]>.35?INF:0}
 // Two-pass chamfer distance transform for stroke thickness and ridge detection.
 for(let y=1;y<sh-1;y++){
  const row=y*sw;
  for(let x=1;x<sw-1;x++){
   const i=row+x;if(!dist[i])continue;
   let d=dist[i];
   if(dist[i-1]+1<d)d=dist[i-1]+1;
   if(dist[i-sw]+1<d)d=dist[i-sw]+1;
   if(dist[i-sw-1]+1.414<d)d=dist[i-sw-1]+1.414;
   if(dist[i-sw+1]+1.414<d)d=dist[i-sw+1]+1.414;
   dist[i]=d
  }
 }
 for(let y=sh-2;y>=1;y--){
  const row=y*sw;
  for(let x=sw-2;x>=1;x--){
   const i=row+x;if(!dist[i])continue;
   let d=dist[i];
   if(dist[i+1]+1<d)d=dist[i+1]+1;
   if(dist[i+sw]+1<d)d=dist[i+sw]+1;
   if(dist[i+sw+1]+1.414<d)d=dist[i+sw+1]+1.414;
   if(dist[i+sw-1]+1.414<d)d=dist[i+sw-1]+1.414;
   dist[i]=d
  }
 }
 function blurField(inp,r){
  const tmp=new Float32Array(N),dst=new Float32Array(N),inv=1/(2*r+1);
  for(let y=0;y<sh;y++){
   let sum=0;const row=y*sw;
   for(let x=-r;x<=r;x++)sum+=inp[row+Math.max(0,Math.min(sw-1,x))];
   for(let x=0;x<sw;x++){
    tmp[row+x]=sum*inv;
    sum+=inp[row+Math.min(sw-1,x+r+1)]-inp[row+Math.max(0,x-r)]
   }
  }
  for(let x=0;x<sw;x++){
   let sum=0;
   for(let y=-r;y<=r;y++)sum+=tmp[Math.max(0,Math.min(sh-1,y))*sw+x];
   for(let y=0;y<sh;y++){
    dst[y*sw+x]=sum*inv;
    sum+=tmp[Math.min(sh-1,y+r+1)*sw+x]-tmp[Math.max(0,y-r)*sw+x]
   }
  }
  return dst
 }
 // Structure tensor gives a smooth, flip-free tangent field along each stroke.
 const sm=blurField(blurField(alpha,2),2);
 const Jxx=new Float32Array(N),Jxy=new Float32Array(N),Jyy=new Float32Array(N);
 for(let y=1;y<sh-1;y++){
  const row=y*sw;
  for(let x=1;x<sw-1;x++){
   const i=row+x,gx=sm[i+1]-sm[i-1],gy=sm[i+sw]-sm[i-sw];
   Jxx[i]=gx*gx;Jxy[i]=gx*gy;Jyy[i]=gy*gy
  }
 }
 const sxx=blurField(Jxx,4),sxy=blurField(Jxy,4),syy=blurField(Jyy,4);
 const tx=new Float32Array(N),ty=new Float32Array(N),coh=new Float32Array(N);
 for(let i=0;i<N;i++){
  const a=sxx[i],b=sxy[i],cc=syy[i],diff=a-cc,rad=Math.hypot(diff,2*b);
  const l1=(a+cc+rad)*.5,l2=(a+cc-rad)*.5;
  coh[i]=(l1+l2>1e-6)?(l1-l2)/(l1+l2):0;
  const ang=.5*Math.atan2(2*b,diff)+Math.PI/2;
  tx[i]=cos(ang);ty[i]=sin(ang)
 }
 let seed=1337+(name.charCodeAt(0)||0)*97+(name.charCodeAt(1)||0)*31;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 let maxDist=4;
 for(let i=0;i<N;i++)if(dist[i]<INF&&dist[i]>maxDist)maxDist=dist[i];
 const seeds=[],tips=[];
 for(let y=4;y<sh-4;y+=2){
  const row=y*sw;
  for(let x=4;x<sw-4;x+=2){
   const i=row+x,d=dist[i];if(d<=.8||d>=INF)continue;
   seeds.push([x,y,d]);
   if(d>=2.2&&coh[i]<.52)tips.push([x,y,d,1-coh[i]]);
   else if(d>=1.5&&d<=3.6&&d>=dist[i-1]&&d>=dist[i+1]&&d>=dist[i-sw]&&d>=dist[i+sw])tips.push([x,y,d,.7])
  }
 }
 for(let i=seeds.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[seeds[i],seeds[j]]=[seeds[j],seeds[i]]}
 const c=canvas(W,H),g=c.getContext('2d');
 const pal=sparkPalettes[config.theme]||sparkPalettes[0],glints=[];
 g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round';
 function trace(x0,y0,sign,steps,stepLen,jitter,escape){
  const pts=[];let x=x0,y=y0,vx=0,vy=0,out=0;const ph=rand()*tau;
  for(let k=0;k<steps;k++){
   const ix=Math.round(x),iy=Math.round(y);
   if(ix<2||ix>=sw-2||iy<2||iy>=sh-2)break;
   const idx=iy*sw+ix,d=dist[idx];
   if(d<=.1){if(!escape||++out>escape)break}else out=0;
   let fx=tx[idx],fy=ty[idx];
   if(!k){vx=fx*sign;vy=fy*sign}
   else{
    if(fx*vx+fy*vy<0){fx=-fx;fy=-fy}
    if(!out){vx=vx*.55+fx*.45;vy=vy*.55+fy*.45}
    else{const cv=(rand()-.5)*.12,nvx=vx-vy*cv,nvy=vy+vx*cv;vx=nvx;vy=nvy}
    const ln=Math.hypot(vx,vy)||1;vx/=ln;vy/=ln
   }
   const wave=sin(k*.24+ph)*jitter;
   pts.push([(x-vy*wave)*S,(y+vx*wave)*S]);
   x+=vx*stepLen;y+=vy*stepLen
  }
  return pts
 }
 function fiber(pts,col,bw,ba){
  if(pts.length<4)return;
  const n=pts.length;
  for(let s=0;s<4;s++){
   const i0=Math.floor(s/4*(n-1)),i1=Math.floor((s+1)/4*(n-1));if(i1<=i0)continue;
   const env=sin((s+.5)/4*Math.PI);
   g.beginPath();g.moveTo(pts[i0][0],pts[i0][1]);
   for(let i=i0+1;i<=i1;i++)g.lineTo(pts[i][0],pts[i][1]);
   g.strokeStyle=col;g.lineWidth=Math.max(.42,bw*(.35+.85*env));
   g.globalAlpha=ba*(.25+.75*env);g.stroke()
  }
 }
 const maxFibers=Math.min(seeds.length,820);
 for(let i=0;i<maxFibers;i++){
  const [sx,sy,d]=seeds[i],ratio=d/maxDist,isOuter=ratio<.46,isCore=ratio>.62;
  const steps=Math.floor(18+rand()*38),esc=rand()<.4?Math.floor(6+rand()*18):0;
  const pA=trace(sx,sy,1,Math.floor(steps*.6),1.7,isOuter?1.25:.42,esc);
  const pB=trace(sx,sy,-1,Math.floor(steps*.6),1.7,isOuter?1.25:.42,esc);
  pB.reverse();const full=pB.slice(0,-1).concat(pA);if(full.length<5)continue;
  if(isOuter)fiber(full,rand()<.55?pal.base:pal.mid,.9+rand()*1.35,.24+rand()*.28);
  else if(isCore)fiber(full,rand()<.55?pal.core:pal.hot,.6+rand()*1.05,.3+rand()*.36);
  else fiber(full,pal.mid,.75+rand(),.16+rand()*.2)
 }
 let rim=0;
 for(let i=0;i<seeds.length&&rim<340;i++){
  const [sx,sy,d]=seeds[i];if(d<.9||d>2.5)continue;rim++;
  const esc=rand()<.62?Math.floor(10+rand()*22):3;
  const pA=trace(sx,sy,1,24+Math.floor(rand()*22),1.65,.52,esc);
  const pB=trace(sx,sy,-1,14+Math.floor(rand()*16),1.65,.52,Math.floor(esc*.55));
  pB.reverse();const full=pB.slice(0,-1).concat(pA);
  fiber(full,rand()<.38?pal.hot:rand()<.7?pal.core:pal.mid,.55+rand()*.95,.26+rand()*.34)
 }
 tips.sort((a,b)=>b[3]-a[3]);
 const chosen=[];
 for(const cand of tips){
  if(chosen.length>=13)break;
  if(!chosen.some(t=>Math.hypot(t[0]-cand[0],t[1]-cand[1])<42))chosen.push(cand)
 }
 for(const [tx0,ty0] of chosen){
  const px=tx0*S,py=ty0*S;
  sparkStar(g,px,py,6+rand()*11,.45+rand()*.42,pal.mid,pal.hot);
  glints.push([px,py,rand()]);
  for(let k=0;k<4;k++){
   const w=trace(tx0,ty0,k%2?1:-1,18+Math.floor(rand()*18),1.85,1.5,20);
   fiber(w,k===0?pal.hot:k===1?pal.core:pal.mid,.5+rand()*.55,.28+rand()*.25)
  }
 }
 for(let i=0;i<Math.min(seeds.length,480);i++){
  const [sx,sy]=seeds[i],ang=rand()*tau,rad=rand()**2.6*38,sz=.7+rand()**3.2*2.2;
  g.globalAlpha=.28+rand()*.68;g.fillStyle=rand()<.4?pal.hot:rand()<.72?pal.spark:pal.mid;
  g.fillRect(sx*S+cos(ang)*rad,sy*S+sin(ang)*rad,sz,sz)
 }
 // Bake dual-pass halo using downsampled canvas + shadowBlur for full Safari/mobile compatibility.
 const halo=canvas(384,141),h=halo.getContext('2d');
 h.drawImage(c,0,0,384,141);
 g.save();g.globalCompositeOperation='lighter';g.shadowColor=pal.halo;
 g.globalAlpha=.52;g.shadowBlur=14;g.drawImage(halo,0,0,W,H);
 g.globalAlpha=.28;g.shadowBlur=28;g.drawImage(halo,0,0,W,H);
 g.restore();
 return scriptCache={key,c,glints}
}
// Two matched launch paths share one ignition time. The full name is a single layer.
function twinBloom(age,w,y,v){
 if(age<-.64||age>1.48||quietScene.matches)return;
 const pal=showPalette(),span=Math.min(w*.41,H*.38),rise=H*.41;
 fx.save();fx.globalCompositeOperation='lighter';
 for(const side of [-1,1]){
  const x=X+side*w*.218;
  fx.save();fx.translate(x,y);
  const trail=1-smooth(age/.21),p=clamp(1+age/.64);
  if(trail>0){
   for(let j=0;j<52;j++){
    const q=p-j*.006;if(q<0)break;
    const k=1-j/52,dy=rise*(1-q)*(1-.46*q),dx=-side*w*.107*(1-q)**2;
    fx.globalAlpha=v*trail*k*k;fx.fillStyle=j<7?'#fff9de':pal.rim;
    fx.fillRect(dx-1,dy,1.2+1.3*k,1+rise*.007*k);
    const [a,b]=sparks[j+(side>0?70:0)];
    fx.fillRect(dx+(a-.5)*j*.42,dy+6*b,1.3,1.3)
   }
   fx.globalAlpha=v*trail;star(fx,-side*w*.107*(1-p)**2,rise*(1-p)*(1-.46*p),S*.017,1,pal.rim)
  }
  if(age>=0){
   const flash=Math.exp(-age*8);
   fx.globalAlpha=v;glow(fx,0,0,span*.96,pal.halo,.83*flash);
   star(fx,0,0,span*.31,flash,pal.rim);
   for(let j=0;j<(mobile?57:94);j++){
    const [a,b,k,f]=sparks[720+j+(side>0?120:0)];
    const life=1-smooth((age-.22)/(.56+.68*f));if(life<=0)continue;
    const q=j*2.4+a*.14,r=span*(.42+.65*b),dx=r*cos(q),dy=.82*r*sin(q);
    const g=span*(.24+.35*k),dist=1-Math.exp(-age*5.2);
    const px=dx*dist,py=dy*dist+g*age*age;
    const back=Math.max(0,age-.025-.058*f),d0=1-Math.exp(-back*5.2);
    const col=k>.86?'#ffd18b':k>.45?pal.type:pal.rim;
    fx.globalAlpha=v*life*(.45+.47*b)*(.78+.22*sin(age*20+j));
    fx.strokeStyle=fx.fillStyle=col;fx.lineWidth=.55+.72*b;
    fx.beginPath();fx.moveTo(dx*d0,dy*d0+g*back*back);fx.lineTo(px,py);fx.stroke();
    fx.fillRect(px,py,.9+f,1+f);
    if(j%11===0)star(fx,px,py,2+f*3,.68,col)
   }
  }
  fx.restore()
 }
 fx.restore()
}
function drawShow(t,v){
 if(v<.001)return;
 const s=t-showStart,r=Math.min(H*.253,W*.347),cy=H*(mobile?.381:.351);
 const fade=smooth((s-3.77)/.83),a=v*(1-fade);
 fx.save();fx.fillStyle='#020615';fx.globalAlpha=v*(config.theme?.46:.28);fx.fillRect(0,0,W,H);fx.restore();
 if(a>.001)dial(s,a,r,cy);
 fx.save();fx.globalCompositeOperation='lighter';
 if(s<4.43)for(let i=0;i<1250;i++){
  const [u,k,b,f]=sparks[i],q=tau*u+s*.16,p=clamp((s-3.74)/.69),dist=r*(1+(k-.5)*.057+p*(1+3*b));
  let x=cos(q)*dist,y=sin(q)*dist;
  if(i%3){x*=1.94;y*=.353;[x,y]=[x*.964+y*.267,y*.964-x*.267]}
  fx.globalAlpha=v*(1-p)*(.32+.66*f)*(.73+.26*sin(q*45+s*3));fx.fillStyle=b<.82?showPalette().dust:'#fffaf3';
  fx.fillRect(X+x,cy+y,1+k,1+k);if(i%98===0)star(fx,X+x,cy+y,4+4*b,.84)
 }
 fx.restore();
 if(s<3.68)return;
 const ageOfName=s-4.56,u=ageOfName-.79,aw=v*smooth(ageOfName/.24);
 for(const [j,x,y,k,delay] of [[0,.17,.22,.293,0],[1,.83,.31,.217,.42],[2,.75,.18,.14,.85],[3,.19,.26,.252,1.45],[4,.86,.29,.236,1.97],[5,.12,.37,.17,3.3]]){
  if(u<delay-.52)continue;
  let age=(u-delay+.52)%4.9-.52;
  fx.save();fx.globalAlpha=v;fx.globalCompositeOperation='lighter';willow(x*W,H*y,k*S,age,showPalette().burst[j],j*193,v);fx.restore()
 }
 const {c,glints}=signedName(giftName());
 const w=Math.min(W*(mobile?.96:.56),H*.98),h=w*c.height/c.width;
 const y=H*(mobile?.45:.428);
 twinBloom(ageOfName,w,y,v);
 if(aw<.001)return;
 fx.save();fx.globalAlpha=aw;fx.translate(X-w/2,y-h/2);
 fx.drawImage(c,0,0,w,h);
 for(const [x,z,b] of glints)star(fx,w*x/1536,h*z/564,2+b*5,(.5+.5*sin(t*2.7+72*b))**6,showPalette().rim);
 fx.restore();
 showLine(config.skyLine,H*(mobile?.65:.721),Math.min(W*.043,H*.036),aw*smooth((ageOfName-.62)/.5))
}
