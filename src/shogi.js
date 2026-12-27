// 本将棋のルール。先手(0)が盤の下側、後手(1)が上側。sq = 段*9 + 列(左から)
export const P=1,L=2,N=3,S=4,B=5,R=6,G=7,K=8;
export const LET=['','P','L','N','S','B','R','G','K','pP','pL','pN','pS','pB','pR'];
export const JP=['','歩','香','桂','銀','角','飛','金','玉','と','成香','成桂','成銀','馬','龍'];
const DR=[-1,-1,-1,0,0,1,1,1],DC=[-1,0,1,-1,1,-1,0,1];
const m=(...a)=>a.reduce((x,d)=>x|1<<d,0);
const ALL=255,ORTH=m(1,3,4,6),DIAG=m(0,2,5,7);
const GOLD=m(0,1,2,3,4,6);
const STEP0=[0,m(1),0,0,m(0,1,2,5,7),0,0,GOLD,ALL,GOLD,GOLD,GOLD,GOLD,ORTH,DIAG];
const SLIDE0=[0,0,m(1),0,0,DIAG,ORTH,0,0,0,0,0,0,DIAG,ORTH];
const flip=x=>{let r=0;for(let d=0;d<8;d++)if(x>>d&1)r|=1<<(7-d);return r};
export const STEP=[STEP0,STEP0.map(flip)],SLIDE=[SLIDE0,SLIDE0.map(flip)];
export const RAY=[];
for(let d=0;d<8;d++){RAY[d]=[];for(let s=0;s<81;s++){const a=[];let r=(s/9|0)+DR[d],c=s%9+DC[d];while(r>=0&&r<9&&c>=0&&c<9){a.push(r*9+c);r+=DR[d];c+=DC[d]}RAY[d][s]=a}}
export const KN=[[],[]];
for(let sd=0;sd<2;sd++)for(let s=0;s<81;s++){const a=[],r=(s/9|0)+(sd?2:-2),c=s%9;if(r>=0&&r<9){if(c>0)a.push(r*9+c-1);if(c<8)a.push(r*9+c+1)}KN[sd][s]=a}
// 乱数表
let seed=20261227;const rnd=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return (t^t>>>14)|0};
const Z1=new Int32Array(29*81),Z2=new Int32Array(29*81),H1=new Int32Array(2*8*19),H2=new Int32Array(2*8*19);
for(let i=0;i<Z1.length;i++){Z1[i]=rnd();Z2[i]=rnd()}for(let i=0;i<H1.length;i++){H1[i]=rnd();H2[i]=rnd()}
const T1=rnd(),T2=rnd();
const BASE=['lnsgkgsnl','1r5b1','ppppppppp','9','9','9','PPPPPPPPP','1B5R1','LNSGKGSNL'];
export const HANDICAP={none:'平手',lance:'香落ち',bishop:'角落ち',rook:'飛車落ち',two:'二枚落ち',four:'四枚落ち',six:'六枚落ち'};
const REMOVE={none:[],lance:[8],bishop:[16],rook:[10],two:[10,16],four:[10,16,0,8],six:[10,16,0,8,1,7]};
// move = from | to<<7 | promo<<14。打つ手は from=81+駒種
export const mk=(f,t,p)=>f|t<<7|(p?1<<14:0);
export const mFrom=x=>x&127,mTo=x=>x>>7&127,mPro=x=>x>>14&1;
const FL=s=>9-s%9,RK=s=>String.fromCharCode(97+(s/9|0));
export function toUsi(x){const f=mFrom(x),t=mTo(x),ts=FL(t)+RK(t);return f>=81?LET[f-81]+'*'+ts:FL(f)+RK(f)+ts+(mPro(x)?'+':'')}
export function fromUsi(u){const sq=(a,b)=>(b.charCodeAt(0)-97)*9+9-(+a);if(u[1]==='*')return mk(81+LET.indexOf(u[0]),sq(u[2],u[3]),0);return mk(sq(u[0],u[1]),sq(u[2],u[3]),u[4]==='+')}
export const canPromo=(side,s)=>side?s>=54:s<27;
export const dead=(side,pt,t)=>{const r=side?8-(t/9|0):t/9|0;return (pt===P||pt===L)?r===0:pt===N?r<2:false};

export class Pos{
  constructor(h='none'){
    this.b=new Int8Array(81);this.h=[new Int8Array(9),new Int8Array(9)];this.k=[0,0];this.t=0;this.k1=0;this.k2=0;this.st=[];this.handicap=h;
    const map={p:P,l:L,n:N,s:S,b:B,r:R,g:G,k:K};
    BASE.forEach((row,r)=>{let c=0;for(const x of row){if(x>'0'&&x<='9'){c+=+x;continue}const l=x.toLowerCase();this.b[r*9+c]=x===l?-map[l]:map[l];c++}});
    for(const s of REMOVE[h]||[])this.b[s]=0;
    if(h!=='none')this.t=1; // 駒落ちは上手(後手側)から指す
    this.rehash();this.first=this.t;
  }
  rehash(){let a=0,c=0;for(let s=0;s<81;s++){const p=this.b[s];if(p){a^=Z1[(p+14)*81+s];c^=Z2[(p+14)*81+s];if(p===K)this.k[0]=s;if(p===-K)this.k[1]=s}}
    for(let sd=0;sd<2;sd++)for(let p=1;p<8;p++){const i=(sd*8+p)*19+this.h[sd][p];a^=H1[i];c^=H2[i]}
    if(this.t){a^=T1;c^=T2}this.k1=a;this.k2=c}
  key(){return (this.k2>>>0)*2097152+(this.k1>>>11)}
  clone(){const o=Object.create(Pos.prototype);o.b=this.b.slice();o.h=[this.h[0].slice(),this.h[1].slice()];o.k=[...this.k];o.t=this.t;o.k1=this.k1;o.k2=this.k2;o.st=[];o.handicap=this.handicap;o.first=this.first;return o}
  put(s,p){const i=(p+14)*81+s;this.k1^=Z1[i];this.k2^=Z2[i]}
  hand(sd,p,d){const h=this.h[sd],i=(sd*8+p)*19;this.k1^=H1[i+h[p]];this.k2^=H2[i+h[p]];h[p]+=d;this.k1^=H1[i+h[p]];this.k2^=H2[i+h[p]]}
  make(x){
    const f=x&127,t=x>>7&127,sd=this.t,sg=sd?-1:1;let cap=0;
    this.st.push(x,0,this.k1,this.k2);
    if(f>=81){const pt=f-81;this.hand(sd,pt,-1);this.b[t]=sg*pt;this.put(t,sg*pt)}
    else{const p=this.b[f];cap=this.b[t];this.put(f,p);this.b[f]=0;
      if(cap){this.put(t,cap);let c=cap<0?-cap:cap;if(c>8)c-=8;if(c<8)this.hand(sd,c,1);this.st[this.st.length-3]=cap}
      const q=x>>14&1?p+sg*8:p;this.b[t]=q;this.put(t,q);if(q===K||q===-K)this.k[sd]=t}
    this.t=1-sd;this.k1^=T1;this.k2^=T2;
  }
  unmake(){
    const k2=this.st.pop(),k1=this.st.pop(),cap=this.st.pop(),x=this.st.pop(),f=x&127,t=x>>7&127,sd=1-this.t,sg=sd?-1:1;this.t=sd;
    if(f>=81){this.b[t]=0;this.h[sd][f-81]++}
    else{let q=this.b[t];if(x>>14&1)q-=sg*8;this.b[f]=q;this.b[t]=cap;if(q===K||q===-K)this.k[sd]=f;
      if(cap){let c=cap<0?-cap:cap;if(c>8)c-=8;if(c<8)this.h[sd][c]--}}
    this.k1=k1;this.k2=k2;
  }
  pass(){this.st.push(-1,0,this.k1,this.k2);this.t=1-this.t;this.k1^=T1;this.k2^=T2}
  unpass(){this.k2=this.st.pop();this.k1=this.st.pop();this.st.length-=2;this.t=1-this.t}
  attacked(s,by){
    const b=this.b,st=STEP[by],sl=SLIDE[by],sg=by?-1:1;
    for(let d=0;d<8;d++){const a=RAY[d][s];for(let i=0;i<a.length;i++){const p=b[a[i]]*sg;if(p===0)continue;if(p>0){const bit=1<<(7-d);if(i===0&&st[p]&bit||sl[p]&bit)return true}break}}
    const kn=KN[1-by][s];for(let i=0;i<kn.length;i++)if(b[kn[i]]*sg===N)return true;
    return false;
  }
  inCheck(sd=this.t){return this.attacked(this.k[sd],1-sd)}
  // cap: 取る手と成る手だけ。all: 不成も含めた全部
  gen(out,cap=false,all=true){
    const b=this.b,sd=this.t,sg=sd?-1:1,st=STEP[sd],sl=SLIDE[sd];let n=0;
    const add=(f,t,pt)=>{
      const v=b[t]*sg;if(v>0)return;
      const z=pt<7&&(sd?(f>=54||t>=54):(f<27||t<27));
      if(cap&&v===0&&!(z&&(pt===P||pt===B||pt===R)))return;
      if(z)out[n++]=f|t<<7|1<<14;
      if(!dead(sd,pt,t)&&!(z&&!all&&(pt===P||pt===B||pt===R||pt===L&&dead(sd,N,t))))out[n++]=f|t<<7;
    };
    for(let s=0;s<81;s++){const p=b[s]*sg;if(p<=0)continue;
      if(p===N){const a=KN[sd][s];for(let i=0;i<a.length;i++)add(s,a[i],N);continue}
      const sp=st[p],sm=sl[p];
      for(let d=0;d<8;d++){const bit=1<<d;if(sm&bit){const a=RAY[d][s];for(let i=0;i<a.length;i++){add(s,a[i],p);if(b[a[i]])break}}else if(sp&bit){const a=RAY[d][s];if(a.length)add(s,a[0],p)}}
    }
    if(!cap){const h=this.h[sd];let any=0;for(let p=1;p<8;p++)any|=h[p];
      if(any){let nifu=0;if(h[P])for(let s=0;s<81;s++)if(b[s]===sg*P)nifu|=1<<s%9;
        for(let t=0;t<81;t++){if(b[t])continue;for(let p=1;p<8;p++){if(!h[p]||dead(sd,p,t)||p===P&&nifu>>t%9&1)continue;out[n++]=(81+p)|t<<7}}}}
    out.length=n;return out;
  }
  legalOne(x){ // 王手放置と打ち歩詰めの判定
    const sd=this.t;this.make(x);let ok=!this.inCheck(sd);
    if(ok&&(x&127)===81+P&&this.inCheck())ok=this.legal().length>0;
    this.unmake();return ok;
  }
  legal(){return this.gen([]).filter(x=>this.legalOne(x))}
  isMate(){const a=this.gen([]);for(const x of a)if(this.legalOne(x))return false;return true}
}

// 対局の記録。終局条件(詰み・千日手・持将棋宣言)もここで見る
export class Game{
  constructor(h='none'){this.handicap=h;this.pos=new Pos(h);this.moves=[];this.names=[];this.keys=[this.pos.key()];this.checks=[false];this.last=null}
  static from(h,usi){const g=new Game(h);for(const u of usi)if(u!=='win')g.push(fromUsi(u));return g}
  push(x){this.names.push(this.name(x));this.pos.make(x);this.moves.push(x);this.keys.push(this.pos.key());this.checks.push(this.pos.inCheck());}
  pop(){if(!this.moves.length)return;this.pos.unmake();this.moves.pop();this.names.pop();this.keys.pop();this.checks.pop()}
  at(n){const g=new Game(this.handicap);for(let i=0;i<n;i++)g.push(this.moves[i]);return g}
  usi(){return this.moves.map(toUsi)}
  // {winner:0|1|-1,reason} か null
  result(){
    const n=this.keys.length-1,k=this.keys[n];let c=0,first=-1;
    for(let i=0;i<=n;i++)if(this.keys[i]===k){c++;if(first<0)first=i}
    if(c>=4){ // 連続王手の千日手は王手した側の負け
      const t=this.pos.t;let me=true,op=true;
      for(let i=first+1;i<=n;i++){const same=(n-i)%2===0;if(same){if(!this.checks[i])op=false}else if(!this.checks[i])me=false}
      if(op)return {winner:t,reason:'perpetual'};if(me)return {winner:1-t,reason:'perpetual'};
      return {winner:-1,reason:'sennichite'};
    }
    if(this.pos.isMate())return {winner:1-this.pos.t,reason:'mate'};
    if(this.moves.length>=500)return {winner:-1,reason:'long'};
    return null;
  }
  // 27点法の入玉宣言
  canDeclare(sd=this.pos.t){
    const p=this.pos;if(p.t!==sd||p.inCheck()||!canPromo(sd,p.k[sd]))return false;
    let pt=0,n=0;const big=x=>x===B||x===R||x===B+8||x===R+8?5:1;
    for(let s=0;s<81;s++){const v=p.b[s]*(sd?-1:1);if(v>0&&v!==K&&canPromo(sd,s)){n++;pt+=big(v)}}
    for(let x=1;x<8;x++)pt+=p.h[sd][x]*big(x);
    return n>=10&&pt>=(sd===0?28:27);
  }
  name(x){
    const p=this.pos,sd=p.t,f=mFrom(x),t=mTo(x),prev=this.moves.length?mTo(this.moves[this.moves.length-1]):-1;
    const pt=f>=81?f-81:Math.abs(p.b[f]);
    let s=(sd?'△':'▲')+(t===prev?'同'+(JP[pt].length>1?'':'　'):'１２３４５６７８９'[8-t%9]+'一二三四五六七八九'[t/9|0])+JP[pt];
    const o=[];for(const y of p.gen([]))if(mTo(y)===t&&mFrom(y)<81&&mFrom(y)!==f&&Math.abs(p.b[mFrom(y)])===pt&&!o.includes(mFrom(y))&&p.legalOne(y))o.push(mFrom(y));
    if(f>=81){if(o.length)s+='打';return s}
    if(o.length){
      const dy=q=>{const d=((q/9|0)-(t/9|0))*(sd?-1:1);return d>0?'上':d<0?'引':'寄'},dx=q=>(q%9-t%9)*(sd?-1:1);
      const me=dy(f);
      if(!o.some(q=>dy(q)===me))s+=me;
      else if(dx(f)===0&&me==='上'&&pt!==B+8&&pt!==R+8)s+='直';
      else{const x0=dx(f),lr=o.every(q=>dx(q)>x0)?'左':o.every(q=>dx(q)<x0)?'右':'';if(lr)s+=lr;else s+=(x0<0?'左':'右')+me}
    }
    if(mPro(x))s+='成';else if(pt<7&&(canPromo(sd,f)||canPromo(sd,t)))s+='不成';
    return s;
  }
}
