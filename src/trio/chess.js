// チェス。盤は 0..63 (a8=0, h1=63)。白=正 黒=負。1P 2N 3B 4R 5Q 6K。手は "e2e4" "e7e8q"
const DN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],DK=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const on=(r,c)=>r>=0&&r<8&&c>=0&&c<8,KN=[],KG=[],RAY=[];
for(let s=0;s<64;s++){const r=s>>3,c=s&7;KN[s]=DN.map(([a,b])=>on(r+a,c+b)?(r+a)*8+c+b:-1).filter(x=>x>=0);KG[s]=DK.map(([a,b])=>on(r+a,c+b)?(r+a)*8+c+b:-1).filter(x=>x>=0);RAY[s]=DK.map(([a,b])=>{const o=[];let y=r+a,x=c+b;while(on(y,x)){o.push(y*8+x);y+=a;x+=b}return o})}
const DIAG=[0,2,5,7],ORTH=[1,3,4,6];
let sd=77;const rn=()=>{sd=(sd+0x6D2B79F5)|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return (t^t>>>14)|0};
const Z=new Int32Array(13*64*2),ZC=new Int32Array(32),ZE=new Int32Array(130);for(const a of[Z,ZC,ZE])for(let i=0;i<a.length;i++)a[i]=rn();const T1=rn(),T2=rn();
const PC='.PNBRQK';export const sname=s=>String.fromCharCode(97+(s&7))+(8-(s>>3)),sidx=u=>(8-+u[1])*8+u.charCodeAt(0)-97;
// move = from | to<<6 | promo<<12
export const toU=m=>sname(m&63)+sname(m>>6&63)+(m>>12?'nbrq'[(m>>12)-2]:'');export const fromU=u=>sidx(u)|sidx(u.slice(2))<<6|(u[4]?'nbrq'.indexOf(u[4])+2:0)<<12;
export class Pos{
  constructor(fen='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'){
    const [b,t,c,e,h]=fen.split(' ');this.b=new Int8Array(64);let s=0;for(const x of b){if(x==='/')continue;if(x>'0'&&x<'9'){s+=+x;continue}const u=x.toUpperCase();this.b[s++]=(u===x?1:-1)*PC.indexOf(u)}
    this.t=t==='w'?0:1;this.c=(c.includes('K')?1:0)|(c.includes('Q')?2:0)|(c.includes('k')?4:0)|(c.includes('q')?8:0);this.e=e==='-'?-1:sidx(e);this.h=+h||0;this.k=[this.b.indexOf(6),this.b.indexOf(-6)];this.st=[];this.k1=this.k2=0;
    for(let i=0;i<64;i++)if(this.b[i])this.z(i,this.b[i]);this.k1^=ZC[this.c]^ZE[this.e+1];this.k2^=ZC[this.c+16]^ZE[this.e+66];if(this.t){this.k1^=T1;this.k2^=T2}}
  z(s,p){const i=(p+6)*64+s;this.k1^=Z[i];this.k2^=Z[i+832]}
  key(){return (this.k2>>>0)*2097152+(this.k1>>>11)}
  att(s,by){const b=this.b,g=by?-1:1;for(const x of KN[s])if(b[x]===2*g)return true;for(const x of KG[s])if(b[x]===6*g)return true;
    const r=(s>>3)+(by?-1:1),c=s&7;if(r>=0&&r<8){if(c>0&&b[r*8+c-1]===g)return true;if(c<7&&b[r*8+c+1]===g)return true}
    for(let d=0;d<8;d++){const o=d===1||d===3||d===4||d===6;for(const x of RAY[s][d]){const p=b[x]*g;if(!p)continue;if(p===5||p===(o?4:3))return true;break}}return false}
  check(sd=this.t){return this.att(this.k[sd],1-sd)}
  make(m){
    const f=m&63,t=m>>6&63,pr=m>>12,b=this.b,p=b[f],g=p<0?-1:1,q=p*g;let cap=b[t],cs=t;this.st.push(m,0,0,this.c,this.e,this.h,this.k1,this.k2);const top=this.st.length;
    this.k1^=ZC[this.c]^ZE[this.e+1];this.k2^=ZC[this.c+16]^ZE[this.e+66];
    if(q===1&&t===this.e){cs=t+8*g;cap=b[cs];b[cs]=0}
    if(cap)this.z(cs,cap);this.st[top-7]=cap;this.st[top-6]=cs;
    this.z(f,p);b[f]=0;const n=pr?pr*g:p;b[t]=n;this.z(t,n);
    if(q===6){this.k[this.t]=t;if(t-f===2){b[t+1]=0;b[t-1]=4*g;this.z(t+1,4*g);this.z(t-1,4*g)}else if(f-t===2){b[t-2]=0;b[t+1]=4*g;this.z(t-2,4*g);this.z(t+1,4*g)}}
    let c=this.c;if(f===60||t===60)c&=~3;if(f===4||t===4)c&=~12;if(f===63||t===63)c&=~1;if(f===56||t===56)c&=~2;if(f===7||t===7)c&=~4;if(f===0||t===0)c&=~8;this.c=c;
    this.e=-1;if(q===1&&(t-f===16||f-t===16)){const m2=(f+t)>>1,cc=t&7;if(cc>0&&b[t-1]===-g||cc<7&&b[t+1]===-g)this.e=m2}
    this.h=q===1||cap?0:this.h+1;this.t^=1;this.k1^=T1^ZC[c]^ZE[this.e+1];this.k2^=T2^ZC[c+16]^ZE[this.e+66]}
  unmake(){const S=this.st,k2=S.pop(),k1=S.pop(),h=S.pop(),e=S.pop(),c=S.pop(),cs=S.pop(),cap=S.pop(),m=S.pop(),f=m&63,t=m>>6&63,b=this.b;this.t^=1;this.k1=k1;this.k2=k2;this.h=h;this.e=e;this.c=c;const g=this.t?-1:1;
    const p=m>>12?g:b[t];b[t]=0;b[f]=p;if(cap)b[cs]=cap;if(p===6*g){this.k[this.t]=f;if(t-f===2){b[t-1]=0;b[t+1]=4*g}else if(f-t===2){b[t+1]=0;b[t-2]=4*g}}}
  pass(){this.st.push(0,0,0,this.c,this.e,this.h,this.k1,this.k2);this.k1^=ZE[this.e+1]^ZE[0]^T1;this.k2^=ZE[this.e+66]^ZE[65]^T2;this.e=-1;this.t^=1}
  unpass(){const S=this.st;this.k2=S.pop();this.k1=S.pop();this.h=S.pop();this.e=S.pop();this.c=S.pop();S.length-=3;this.t^=1}
  gen(cap=false){const b=this.b,g=this.t?-1:1,o=[];
    for(let s=0;s<64;s++){const p=b[s]*g;if(p<=0)continue;
      if(p===1){const f=-8*g,r=s>>3,last=this.t?6:1,st=this.t?1:6,c=s&7,ad=t=>{if(r===last)for(const q of[5,2,4,3])o.push(s|t<<6|q<<12);else o.push(s|t<<6)};
        if(!b[s+f]&&(!cap||r===last)){ad(s+f);if(!cap&&r===st&&!b[s+2*f])o.push(s|(s+2*f)<<6)}
        if(c>0){const t=s+f-1;if(b[t]*g<0||t===this.e)ad(t)}if(c<7){const t=s+f+1;if(b[t]*g<0||t===this.e)ad(t)}}
      else if(p===2||p===6){for(const t of(p===2?KN:KG)[s])if(b[t]*g<0||!cap&&!b[t])o.push(s|t<<6);
        if(p===6&&!cap&&(this.t?s===4:s===60)){const c=this.t?this.c>>2:this.c,op=1-this.t;if(c&1&&!b[s+1]&&!b[s+2]&&b[s+3]===4*g&&!this.att(s,op)&&!this.att(s+1,op)&&!this.att(s+2,op))o.push(s|(s+2)<<6);if(c&2&&!b[s-1]&&!b[s-2]&&!b[s-3]&&b[s-4]===4*g&&!this.att(s,op)&&!this.att(s-1,op)&&!this.att(s-2,op))o.push(s|(s-2)<<6)}}
      else for(const d of p===3?DIAG:p===4?ORTH:[0,1,2,3,4,5,6,7])for(const t of RAY[s][d]){const v=b[t]*g;if(v>0)break;if(v<0){o.push(s|t<<6);break}if(!cap)o.push(s|t<<6)}}
    return o}
  legal(){return this.gen().filter(m=>{this.make(m);const ok=!this.check(1-this.t);this.unmake();return ok})}
}
const FIG=['','','ナイト','ビショップ','ルーク','クイーン','キング'];
export class Game{
  constructor(){this.p=new Pos();this.moves=[];this.san=[];this.keys=[this.p.key()]}
  static from(o,m){const g=new Game();for(const u of m)g.push(u);return g}
  get t(){return this.p.t}
  legal(){return this.p.legal().map(toU)}
  push(u){const m=fromU(u);this.san.push(this.toSan(m));this.p.make(m);if(this.p.check()){this.san[this.san.length-1]+=this.p.legal().length?'+':'#'}this.moves.push(u);this.keys.push(this.p.key())}
  pop(){if(!this.moves.length)return;this.p.unmake();this.moves.pop();this.san.pop();this.keys.pop()}
  toSan(m){const p=this.p,f=m&63,t=m>>6&63,q=Math.abs(p.b[f]);if(q===6&&Math.abs(t-f)===2)return t>f?'O-O':'O-O-O';const cap=p.b[t]||q===1&&t===p.e;let s=q===1?(cap?sname(f)[0]:''):PC[q];
    if(q>1&&q<6){const o=p.legal().filter(x=>(x>>6&63)===t&&(x&63)!==f&&Math.abs(p.b[x&63])===q);if(o.length)s+=!o.some(x=>(x&7)===(f&7))?sname(f)[0]:!o.some(x=>(x&63)>>3===f>>3)?sname(f)[1]:sname(f)}
    return s+(cap?'x':'')+sname(t)+(m>>12?'='+PC[m>>12]:'')}
  result(){const p=this.p;if(!p.legal().length)return p.check()?{winner:1-p.t,reason:'mate'}:{winner:-1,reason:'stale'};
    const k=this.keys.at(-1);if(this.keys.filter(x=>x===k).length>=3)return {winner:-1,reason:'three'};if(p.h>=100)return {winner:-1,reason:'fifty'};
    const l=[];for(let s=0;s<64;s++){const x=Math.abs(p.b[s]);if(x&&x<6)l.push([x,((s>>3)+(s&7))&1])}
    if(!l.length||l.length===1&&(l[0][0]===2||l[0][0]===3)||l.every(x=>x[0]===3)&&new Set(l.map(x=>x[1])).size===1)return {winner:-1,reason:'few'};
    if(this.moves.length>=400)return {winner:-1,reason:'long'};return null}
  names(){return this.san}
}
// ---- CPU
const V=[0,100,320,330,500,920,0],MATE=30000;
const pst=[null,
[0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,27,27,10,5,5,0,0,0,25,25,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-25,-25,10,10,5,0,0,0,0,0,0,0,0],
[-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
[-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
[0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
[-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
[-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]];
const kend=s=>{const r=s>>3,c=s&7;return 30-10*(Math.max(3-r,r-4)+Math.max(3-c,c-4))};
let stopAt=0,stop=false,nodes=0,qMax=6;const TS=1<<18,TK=new Int32Array(TS),TV=new Int16Array(TS),TM=new Int32Array(TS),TD=new Int8Array(TS),TF=new Uint8Array(TS),hist=new Int32Array(1<<15);let kill=[],rep=new Set();
function ev(p){const b=p.b;let v=0,ph=0;for(let s=0;s<64;s++){const x=b[s],a=x<0?-x:x;if(a>1&&a<6)ph+=a===5?4:a===4?2:1}
  for(let s=0;s<64;s++){const x=b[s];if(!x)continue;const w=x>0,a=w?x:-x,i=w?s:s^56;let q=V[a];if(a===6)q+=ph>10?pst[6][i]:kend(s);else q+=pst[a][i];if(a===1&&ph<9)q+=(7-(i>>3))*8;v+=w?q:-q}return p.t?-v:v}
function order(p,ms,tt,ply){const n=ms.length,sc=new Int32Array(n),b=p.b;for(let i=0;i<n;i++){const m=ms[i],c=b[m>>6&63];sc[i]=m===tt?1e8:c?1e6+V[Math.abs(c)]*16-V[Math.abs(b[m&63])]:m>>12===5?9e5:m===kill[ply]?8e5:hist[m&32767]}
  for(let i=1;i<n;i++){const x=ms[i],s=sc[i];let j=i-1;while(j>=0&&sc[j]<s){sc[j+1]=sc[j];ms[j+1]=ms[j];j--}sc[j+1]=s;ms[j+1]=x}}
function qs(p,a,b,d){if((++nodes&1023)===0&&performance.now()>stopAt)stop=true;if(stop)return 0;const e=ev(p);if(e>=b)return e;if(e>a)a=e;if(d<=0)return e;const ms=p.gen(true);order(p,ms,0,99);let best=e;for(const m of ms){const c=p.b[m>>6&63];if(e+V[Math.abs(c)]+(m>>12?800:0)+200<a)continue;p.make(m);if(p.check(1-p.t)){p.unmake();continue}const v=-qs(p,-b,-a,d-1);p.unmake();if(stop)return 0;if(v>best){best=v;if(v>a)a=v;if(v>=b)break}}return best}
function sr(p,d,a,b,ply,nl){const ck=p.check();if(ck&&ply<30)d++;if(d<=0)return qs(p,a,b,qMax);if((++nodes&1023)===0&&performance.now()>stopAt)stop=true;if(stop)return 0;const key=p.key();if(rep.has(key)||p.h>=100)return 0;
  const i=p.k1&(TS-1),a0=a;let tt=0;if(TK[i]===p.k2){tt=TM[i];if(TD[i]>=d&&b-a<=1){const v=TV[i],f=TF[i];if(!f||f===1&&v>=b||f===2&&v<=a)return v}}
  if(nl&&!ck&&d>=3&&b<MATE-200&&ev(p)>=b){let big=false;for(const x of p.b)if((p.t?-x:x)>1&&(p.t?-x:x)<6){big=true;break}if(big){p.pass();const v=-sr(p,d-3,-b,-b+1,ply+1,false);p.unpass();if(stop)return 0;if(v>=b)return b}}
  const ms=p.gen();order(p,ms,tt,ply);rep.add(key);let best=-MATE*2,bm=0,n=0;
  for(const m of ms){const cap=p.b[m>>6&63]||m>>12;p.make(m);if(p.check(1-p.t)){p.unmake();continue}n++;let v;if(n===1)v=-sr(p,d-1,-b,-a,ply+1,true);else{const rd=d>=3&&n>4&&!cap&&!ck?(n>14?2:1):0;v=-sr(p,d-1-rd,-a-1,-a,ply+1,true);if(v>a&&(rd||v<b))v=-sr(p,d-1,-b,-a,ply+1,true)}p.unmake();if(stop){rep.delete(key);return 0}
    if(v>best){best=v;bm=m;if(v>a){a=v;if(v>=b){if(!cap){kill[ply]=m;hist[m&32767]+=d*d}break}}}}
  rep.delete(key);if(!n)return ck?-MATE+ply:0;TK[i]=p.k2;TM[i]=bm;TV[i]=best;TD[i]=d;TF[i]=best>=b?1:best<=a0?2:0;return best}
const BOOK=['e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1','e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3','e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3','e2e4 e7e6 d2d4 d7d5 b1c3 g8f6 c1g5','e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 c8f5','d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7','d2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6','d2d4 d7d5 g1f3 g8f6 c1f4 e7e6 e2e3','c2c4 e7e5 b1c3 g8f6 g1f3 b8c6','g1f3 d7d5 g2g3 g8f6 f1g2 e7e6 e1g1'].map(x=>x.split(' '));
export const LEVELS=[{d:1,q:0,ms:300,noise:420,miss:.36,blind:.8},{d:1,q:1,ms:300,noise:300,miss:.2,blind:.5},{d:1,q:3,ms:400,noise:200,miss:.1,blind:.25},{d:2,q:4,ms:600,noise:130,miss:.05,blind:.1},{d:3,q:6,ms:900,noise:60,miss:.01,blind:0},{d:4,q:6,ms:1200,noise:22,miss:0,blind:0},{d:30,q:6,ms:1500,noise:0,miss:0,blind:0}];
export const HINT=6;
export function think({moves,level}){const g=Game.from(0,moves),p=g.p,L=LEVELS[level],root=p.legal();if(!root.length)return {move:null};
  if(level>=3&&moves.length<9){const c=new Set();for(const l of BOOK)if(l.length>moves.length&&moves.every((x,i)=>l[i]===x))c.add(l[moves.length]);const a=[...c];if(a.length)return {move:a[Math.random()*a.length|0],score:0}}
  qMax=L.q;nodes=0;stop=false;hist.fill(0);TK.fill(0);kill=[];rep=new Set(g.keys.slice(0,-1).filter((k,i,a)=>a.indexOf(k)!==i));stopAt=performance.now()+L.ms;let list=[...root],done=[];
  for(let d=1;d<=L.d;d++){let a=-MATE*2;const cur=[];for(const m of list){p.make(m);let v;if(L.noise||!cur.length)v=-sr(p,d-1,-MATE*2,L.noise?MATE*2:-a,1,true);else{v=-sr(p,d-1,-a-1,-a,1,true);if(v>a)v=-sr(p,d-1,-MATE*2,-a,1,true)}p.unmake();if(stop)break;cur.push({m,v});if(v>a)a=v}
    if(cur.length&&(!stop||!L.noise)){cur.sort((x,y)=>y.v-x.v);const s=new Set(cur.map(x=>x.m));done=cur;list=[...cur.map(x=>x.m),...list.filter(m=>!s.has(m))]}if(stop||done[0]&&Math.abs(done[0].v)>MATE-200)break}
  if(!done.length)done=list.map(m=>({m,v:0}));if(L.blind&&done[0].v>MATE-200&&Math.random()<L.blind){const o=done.filter(x=>x.v<=MATE-200);if(o.length)done=o}
  let best=done[0];if(best.v<MATE-200){if(Math.random()<L.miss){const h=done.slice(0,Math.ceil(done.length*.6));best=h[Math.random()*h.length|0]}else if(L.noise){let bv=-1e9;for(const q of done){const v=q.v+(Math.random()+Math.random()-1)*L.noise;if(v>bv){bv=v;best=q}}}}
  return {move:toU(best.m),score:best.v}}
