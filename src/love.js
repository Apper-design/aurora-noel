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
function signedName(name){
 const key=config.theme+'|'+name+'|'+document.fonts.check('160px ink');
 if(scriptCache?.key===key)return scriptCache;
 const c=canvas(1536,564),g=c.getContext('2d');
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
 // Size from the actual glyph bounds, including Latin descenders and brush tips.
 g.font='420px ink,"Kaiti SC",serif';
 const m=g.measureText(name),left=m.actualBoundingBoxLeft,right=m.actualBoundingBoxRight,
       up=m.actualBoundingBoxAscent,down=m.actualBoundingBoxDescent;
 const scale=Math.min(1.32,1270/Math.max(1,left+right),453/Math.max(1,up+down+.052*(left+right)));
 g.translate(768,282);g.transform(scale,-.052*scale,-.19*scale,scale,0,0);
 g.fillText(name,(left-right)/2,(up-down)/2);
 const W=c.width,H=c.height,p=g.getImageData(0,0,W,H).data;
 g.resetTransform();g.clearRect(0,0,W,H);
 // Trace clockwise pixel boundaries, including the holes inside each glyph.
 const edges=new Map(),inside=i=>p[4*i+3]>115;
 for(let i=W;i<W*(H-1);i++){
  if(!inside(i))continue;
  if(!inside(i-W))edges.set(i,i+1);
  if(!inside(i+1))edges.set(i+1,i+1+W);
  if(!inside(i+W))edges.set(i+1+W,i+W);
  if(!inside(i-1))edges.set(i+W,i)
 }
 const glints=[],pal=showPalette(),[hot,mid,base]=pal.ink;
 let seed=731;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 g.globalCompositeOperation='lighter';g.lineCap='round';g.lineJoin='round';
 for(const start of edges.keys()){
  let i=start;const x=[],y=[];
  while(edges.has(i)){
   x.push(i%W);y.push(Math.floor(i/W));
   const next=edges.get(i);edges.delete(i);i=next
  }
  const n=x.length;if(n<9)continue;
  // Smooth the stair steps, then follow the tangent with tapered trails.
  const path=[];
  for(let j=0;j<n;j+=3){
   let a=0,b=0;
   for(let k=-4;k<=4;k++){a+=x[(j+k+n)%n];b+=y[(j+k+n)%n]}
   path.push([a/9,b/9])
  }
  const count=path.length;
  for(let j=0;j<count;j++){
   const [a,b]=path[(j+count-1)%count],[u,v]=path[(j+1)%count];
   const len=Math.hypot(v-b,u-a)||1;
   path[j].push((b-v)/len,(u-a)/len)
  }
  for(let j=0;j<count;j++){
   const [a,b,nx,ny]=path[j];
   if(j%3===0){
    const steps=Math.min(count,8+Math.floor(rand()*35)),offset=rand()**2*23-3;
    const drift=(rand()-.48)*19;
    g.beginPath();
    for(let k=0;k<=steps;k++){
     const [u,v,dx,dy]=path[(j+k)%count],t=k/steps;
     const d=offset+drift*t;
     g.lineTo(u+dx*d,v+dy*d)
    }
    g.strokeStyle=rand()<.25?hot:mid;
    g.globalAlpha=.13+rand()*.49;g.lineWidth=.55+rand()*1.75;g.stroke()
   }
   // Short, pressure-varying bundles continue beyond the ends of a stroke.
   if(j%5===0){
    const length=25+rand()*87,depth=rand()*18;
    let reach=0;
    while(reach<length&&inside(Math.round(a+nx*depth-ny*reach)+W*Math.round(b+ny*depth+nx*reach)))reach+=4;
    if(reach>18){
     for(let k=0;k<4;k++){
      const off=depth+rand()*9-4,tail=reach*(.68+rand()*.58);
      const u=a+nx*off,v=b+ny*off,bend=(rand()-.5)*18;
      g.beginPath();g.moveTo(u,v);
      g.quadraticCurveTo(u-ny*tail*.6,v+nx*tail*.6,u-ny*tail+nx*bend,v+nx*tail+ny*bend);
      g.strokeStyle=k===0?hot:mid;g.globalAlpha=.14+rand()*.31;
      g.lineWidth=k===0?2.1:.75;g.stroke()
     }
    }
   }
   if(rand()<.008)glints.push([a,b,rand()]);
   for(let k=0;k<4;k++){
    const r=rand(),d=(rand()-.4)*(8+95*r**5),size=.6+rand()**4*3.5;
    g.globalAlpha=.25+rand()*.74;g.fillStyle=k===0?hot:k===1?base:mid;
    g.fillRect(a+nx*d+(rand()-.5)*9,b+ny*d+(rand()-.5)*9,size,size)
   }
  }
 }
 // Bake the halo once, avoiding a per-frame blur on mobile.
 const halo=canvas(384,141),h=halo.getContext('2d');
 h.drawImage(c,0,0,384,141);g.globalAlpha=.48;g.shadowColor=pal.halo;
 g.shadowBlur=19;g.drawImage(halo,0,0,W,H);g.shadowBlur=0;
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
