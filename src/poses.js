function dist2D(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
function getFingerStates(lm) {
  const wrist = lm[0], palm = Math.max(0.05, dist2D(wrist, lm[9]));
  const ext = (tip, pip) => dist2D(wrist, lm[tip]) > dist2D(wrist, lm[pip]) * 1.15;
  const curl = (tip, pip) => dist2D(wrist, lm[tip]) < dist2D(wrist, lm[pip]) * 1.07;
  return {
    palm,
    idxExt: ext(8, 6),   idxCurl: curl(8, 6),
    midExt: ext(12, 10), midCurl: curl(12, 10),
    rngExt: ext(16, 14), rngCurl: curl(16, 14),
    pnkExt: ext(20, 18), pnkCurl: curl(20, 18),
  };
}

function classifyHands(multi) {
  if (!multi || !multi.length) return { gesture: 'none', palmX: null, palmY: null, idxTipX: null };

  // 1. TWO-HAND HEART 🫶
  if (multi.length >= 2) {
    const a = multi[0], b = multi[1];
    if (dist2D(a[8], b[8]) < 0.145 && dist2D(a[4], b[4]) < 0.155 && (a[8].y + b[8].y) * 0.5 < (a[4].y + b[4].y) * 0.5 + 0.05) {
      return { gesture: 'heart', palmX: 1 - (a[9].x + b[9].x) * 0.5, palmY: (a[9].y + b[9].y) * 0.5, idxTipX: null };
    }
  }

  const lm = multi[0], f = getFingerStates(lm);
  const palmX = 1 - lm[9].x, palmY = lm[9].y, idxTipX = 1 - lm[8].x;

  // 2. SINGLE-HAND FINGER HEART 🫰 (Checked strictly BEFORE Fist!)
  const back3Curled = f.midCurl && f.rngCurl && f.pnkCurl;
  if (back3Curled && lm[8].y < lm[12].y - 0.020 && (dist2D(lm[4], lm[8]) < f.palm * 0.48 || dist2D(lm[4], lm[6]) < f.palm * 0.42) && !f.idxExt) {
    return { gesture: 'heart', palmX, palmY, idxTipX };
  }

  // 3. PEACE V ✌️ (RESTORED -> 3D Star-Sand Portrait inside Luminous Wreath!)
  if (f.idxExt && f.midExt && f.rngCurl && f.pnkCurl && dist2D(lm[8], lm[12]) > f.palm * 0.24) {
    return { gesture: 'peace', palmX, palmY, idxTipX };
  }

  // 4. INDEX POINT ☝️
  if (f.idxExt && f.midCurl && f.rngCurl && f.pnkCurl) {
    return { gesture: 'point', palmX, palmY, idxTipX };
  }

  // 5. OPEN PALM 🖐
  const extCount = (f.idxExt ? 1 : 0) + (f.midExt ? 1 : 0) + (f.rngExt ? 1 : 0) + (f.pnkExt ? 1 : 0);
  if (extCount >= 4) return { gesture: 'open', palmX, palmY, idxTipX };

  // 6. FIST ✊
  if (f.idxCurl && f.midCurl && f.rngCurl && f.pnkCurl) return { gesture: 'fist', palmX, palmY, idxTipX };

  return { gesture: 'neutral', palmX, palmY, idxTipX };
}

// A pinch must be released before it can act again. Losing the hand is not
// a release. Separate close and open thresholds reject contact jitter.
class AlbumPinch {
 constructor(){this.reset()}
 reset(){this.down=false;this.start=null;this.opened=null;this.last=-10;this.prev=-10;this.samples=0}
 read(hands,t,aspect=4/3){
  if(t-this.prev>.19){this.start=null;this.samples=0;this.opened=null}
  this.prev=t;
  if(hands?.length!==1){this.start=null;this.samples=0;this.opened=null;return ''}
  const lm=hands[0],f=getFingerStates(lm);
  const gap=(a,b)=>Math.hypot((lm[a].x-lm[b].x)*aspect,lm[a].y-lm[b].y);
  const unit=Math.max(.04,gap(0,9),gap(5,17)*.95);
  const distance=gap(4,8)/unit;
  const extended=+f.midExt + +f.rngExt + +f.pnkExt;
  if(extended<2){
   this.start=null;this.samples=0;this.opened=null;
   return this.down&&t-this.last<.32?'block':''
  }
  if(distance>=.48){
   this.start=null;this.samples=0;
   if(this.down){
    this.opened??=t;
    if(t-this.opened<.065)return 'block';
    this.down=false
   }
   return ''
  }
  this.opened=null;
  if(this.down)return 'block';
  if(distance<.29||(this.start!==null&&distance<.345)){
   this.start??=t;this.samples++;
   if(this.samples>=2&&t-this.start>=.058){
    this.down=true;this.start=null;this.samples=0;
    if(t-this.last<.37)return 'block';
    this.last=t;return 'tap'
   }
  }else{this.start=null;this.samples=0}
  return 'block'
 }
}
