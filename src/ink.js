// The order of the calligrapher's strokes controls each individual crystal.
// Store the distance along the pen path, including crossings and long flourishes.
const penPaths=[
 'M133 171 C45 142 -15 226 74 230 Q166 237 266 90 M185 121 C172 192 58 130 178 82 Q223 66 266 90 L229 179 Q291 105 326 83 C300 120 236 213 311 200',
 'M294 166 C375 163 345 104 308 153 Q293 208 371 126 C359 141 385 134 383 141 Q321 214 414 124 C407 136 423 133 425 136 Q365 212 485 122 Q427 194 493 143 L515 121 C472 177 418 248 369 235 C329 219 408 170 493 170 Q562 171 539 207',
 'M20 350 Q4 284 116 276 C257 274 291 176 159 224 C95 256 60 383 164 340 Q203 321 245 273',
 'M208 327 Q265 210 297 225 Q299 249 215 321 C251 283 287 259 252 309 Q247 339 297 271 Q285 283 309 284 Q262 353 351 260 M343 276 Q290 353 377 267 C349 275 400 317 351 317 C340 305 403 296 407 282',
 'M440 239 Q354 348 433 290 L450 269 Q445 279 429 306 Q492 240 459 290 L454 306 Q513 243 484 295 Q476 322 540 270 C531 254 488 305 522 301 L564 266 Q517 338 596 254 C577 255 608 311 571 305 Q555 286 596 289 Q622 289 635 307 C625 389 433 269 272 390',
 'M367 244 Q408 281 480 249'
];
let penOrder,inkSource,inkFrame,inkPixels;
function mapLetters(){
 const c=canvas(680,494),g=c.getContext('2d');g.drawImage(art.script,0,0);
 inkSource=g.getImageData(0,0,680,402);inkFrame=tc.createImageData(680,402);
 const score=new Float32Array(680*402).fill(1e4);
 penOrder=new Float32Array(score.length);inkPixels=[];
 let offset=0;
 for(let [k,cmd] of penPaths.entries()){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d',cmd);let len=path.getTotalLength();
  for(let a=0;a<len;a+=1.1){
   let {x,y}=path.getPointAtLength(a);
   for(let j=Math.max(0,Math.floor(y-17));j<=Math.min(401,y+17);j++)
   for(let i=Math.max(0,Math.floor(x-17));i<=Math.min(679,x+17);i++){
    const z=j*680+i,r=(i-x)**2+(j-y)**2;
    if(r<score[z]){score[z]=r;penOrder[z]=offset+a}
   }
  }
  offset+=len+(k===1?120:8)
 }
 let d=inkSource.data;
 for(let z=0;z<score.length;z++){
  const l=(d[4*z]+d[4*z+1]+d[4*z+2])/3;
  let a=smooth((l-39)/72)*smooth((290-score[z])/120);
  if(a>.005){inkPixels.push(z);penOrder[z]/=offset}
  d[4*z+3]=255*a
 }
}
function colorLetters(){
 if(!inkSource)mapLetters();
 const d=inkSource.data,m=inkFrame.data;
 for(let z of inkPixels){let i=z*4,l=(d[i]+d[i+1]+d[i+2])/3;
 for(let k=0;k<3;k++)m[i+k]=(.38*d[i+k]+.78*l)*(config.theme===2&&!config.tint?[1.38,.42,.44][k]:(.1+.9*tint[k]))}
 lastInk=-1
}
let lastInk=-1;
function message(p,vis){
 const show=letter&&vis>.001&&p>0;
 $('note').style.opacity=show?vis:0;$('note').style.visibility=show?'visible':'hidden';if(!show)return;
 $('words').style.opacity=smooth((p-.77)/.23);
 let ink=Math.floor(clamp(p/.81)*200);
 if(ink===lastInk)return;lastInk=ink;
 for(let z of inkPixels)inkFrame.data[4*z+3]=inkSource.data[4*z+3]*smooth((ink*.0051-penOrder[z])*55);
 tc.putImageData(inkFrame,0,0)
}
