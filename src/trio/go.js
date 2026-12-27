// 囲碁。盤は 0=空 1=黒 2=白。手は "dd"(列・段)か "pass"。日本式の計算(地+アゲハマ)、コミ6目半
export const KOMI=6.5;const A='abcdefghijklmnopqrs';
const NBC={};export function nbs(n){if(NBC[n])return NBC[n];const o=[];for(let s=0;s<n*n;s++){const r=s/n|0,c=s%n,a=[];if(r)a.push(s-n);if(c)a.push(s-1);if(c<n-1)a.push(s+1);if(r<n-1)a.push(s+n);o.push(a)}return NBC[n]=o}
export class Game{
  constructor(n=9){this.n=+n||9;this.b=new Uint8Array(this.n*this.n);this.t=0;this.moves=[];this.hist=[];this.cap=[0,0];this.ko=-1;this.last=null;this.keys=[this.b.join('')]}
  static from(n,m){const g=new Game(n);for(const u of m)g.push(u);return g}
  sq(u){return A.indexOf(u[1])*this.n+A.indexOf(u[0])} name(s){return A[s%this.n]+A[s/this.n|0]}
  chain(b,s){const c=b[s],st=[s],seen=new Set(st),lib=new Set(),N=nbs(this.n);while(st.length){const x=st.pop();for(const y of N[x]){if(!b[y])lib.add(y);else if(b[y]===c&&!seen.has(y)){seen.add(y);st.push(y)}}}return {st:[...seen],lib:lib.size}}
  tryPut(s){if(this.b[s]||s===this.ko)return null;const me=this.t+1,b=this.b.slice();b[s]=me;const dead=[];for(const y of nbs(this.n)[s])if(b[y]===3-me){const c=this.chain(b,y);if(!c.lib)for(const x of c.st)if(b[x]){b[x]=0;dead.push(x)}}
    if(!dead.length&&!this.chain(b,s).lib)return null;return {b,dead}}
  ok(s){return !this.b[s]&&!!this.tryPut(s)}
  legal(){const o=[];for(let s=0;s<this.b.length;s++)if(this.ok(s))o.push(this.name(s));o.push('pass');return o}
  can(u){return u==='pass'||u.length===2&&this.ok(this.sq(u))}
  push(u){this.hist.push([this.b,[...this.cap],this.ko]);this.last=null;if(u==='pass'){this.ko=-1}else{const s=this.sq(u),r=this.tryPut(s);this.b=r.b;this.cap[this.t]+=r.dead.length;this.last={s,f:r.dead};this.ko=-1;if(r.dead.length===1){const c=this.chain(this.b,s);if(c.st.length===1&&c.lib===1)this.ko=r.dead[0]}}
    this.moves.push(u);this.t=1-this.t;this.keys.push(this.b.join('')+this.t)}
  pop(){if(!this.moves.length)return;[this.b,this.cap,this.ko]=this.hist.pop();this.moves.pop();this.keys.pop();this.t=1-this.t;this.last=null}
  ended(){const m=this.moves;return m.length>1&&m.at(-1)==='pass'&&m.at(-2)==='pass'}
  score(){return this.sc??=null,score(this)}
  result(){if(this.ended()){const s=score(this);return {winner:s.b>s.w?0:1,reason:'count',text:`黒 ${s.b}目　白 ${s.w}目`,score:s}}
    const k=this.keys.at(-1);let c=0;if(this.last)for(let i=this.keys.length-1;i>=0;i-=1)if(this.keys[i]===k)c++;if(c>=4)return {winner:-1,reason:'loop'};
    if(this.moves.length>=this.n*this.n*3)return {winner:-1,reason:'long'};return null}
  names(){return this.moves.map((u,i)=>(i%2?'白 ':'黒 ')+(u==='pass'?'パス':'ABCDEFGHJKLMNOPQRST'[A.indexOf(u[0])]+(this.n-A.indexOf(u[1]))))}
}
// ---- 速い盤(死活の判定とCPUの読みに使う)
class Fast{
  constructor(n){this.n=n;this.w=n+2;const z=this.w*this.w;this.z=z;this.col=new Uint8Array(z);this.head=new Int16Array(z);this.nx=new Int16Array(z);this.lib=new Int32Array(z);this.sum=new Int32Array(z);this.sq=new Int32Array(z);this.em=new Int16Array(z);this.ix=new Int16Array(z);this.D=[-this.w,-1,1,this.w];this.X=[-this.w-1,-this.w+1,this.w-1,this.w+1]}
  p(s){return ((s/this.n|0)+1)*this.w+s%this.n+1} s(p){return ((p/this.w|0)-1)*this.n+p%this.w-1}
  load(b,t,ko){this.col.fill(3);this.ne=0;for(let r=1;r<=this.n;r++)for(let c=1;c<=this.n;c++){const p=r*this.w+c;this.col[p]=0;this.ix[p]=this.ne;this.em[this.ne++]=p}for(let s=0;s<b.length;s++)if(b[s])this.put(this.p(s),b[s]);this.t=t;this.ko=ko<0?0:this.p(ko);this.last=0}
  copy(o){this.col.set(o.col);this.head.set(o.head);this.nx.set(o.nx);this.lib.set(o.lib);this.sum.set(o.sum);this.sq.set(o.sq);this.em.set(o.em);this.ix.set(o.ix);this.ne=o.ne;this.t=o.t;this.ko=o.ko;this.last=o.last}
  atari(h){return this.lib[h]>0&&this.lib[h]*this.sq[h]===this.sum[h]*this.sum[h]}
  put(p,c){const {col,head,nx,lib,sum,sq,D}=this;const i=this.ix[p],l=this.em[--this.ne];this.em[i]=l;this.ix[l]=i;col[p]=c;head[p]=p;nx[p]=p;let a=0,b=0,e=0;for(let k=0;k<4;k++){const q=p+D[k];if(!col[q]){a++;b+=q;e+=q*q}else if(col[q]<3){const h=head[q];lib[h]--;sum[h]-=p;sq[h]-=p*p}}lib[p]=a;sum[p]=b;sq[p]=e;
    for(let k=0;k<4;k++){const q=p+D[k];if(col[q]===c){const h=head[q],g=head[p];if(h!==g){lib[h]+=lib[g];sum[h]+=sum[g];sq[h]+=sq[g];let x=g;do{head[x]=h;x=nx[x]}while(x!==g);const t=nx[h];nx[h]=nx[g];nx[g]=t}}}
    let cap=0,one=0;for(let k=0;k<4;k++){const q=p+D[k];if(col[q]===3-c&&!lib[head[q]]){const h=head[q];let x=h;do{const y=nx[x];col[x]=0;this.ix[x]=this.ne;this.em[this.ne++]=x;cap++;one=x;x=y}while(x!==h);x=h;do{const y=nx[x];for(let j=0;j<4;j++){const r=x+D[j];if(col[r]&&col[r]<3){const g=head[r];lib[g]++;sum[g]+=x;sq[g]+=x*x}}x=y}while(x!==h)}}
    this.ko=cap===1&&a===0&&this.lib[head[p]]===1&&nx[p]===p?one:0;return cap}
  ok(p,c){if(this.col[p]||p===this.ko)return false;for(let k=0;k<4;k++){const q=p+this.D[k],x=this.col[q];if(!x)return true;if(x===c){if(!this.atari(this.head[q]))return true}else if(x===3-c&&this.atari(this.head[q]))return true}return false}
  eye(p,c){for(let k=0;k<4;k++){const x=this.col[p+this.D[k]];if(x!==c&&x!==3)return false}let b=0,e=0;for(let k=0;k<4;k++){const x=this.col[p+this.X[k]];if(x===3)b=1;else if(x===3-c)e++}return e+b<2}
  go(p){if(p)this.put(p,this.t+1);else this.ko=0;this.t=1-this.t;this.last=p}
}
let sd=1;const rnd=()=>{sd^=sd<<13;sd^=sd>>>17;sd^=sd<<5;return (sd>>>0)/4294967296};
function playout(f,am){ // 終わりまで打って、f.col を最終形にする。amは手の記録
  const mx=f.n*f.n*2+20;let ps=0,k=0;
  while(ps<2&&k++<mx){const c=f.t+1;let m=0;
    if(f.last&&f.col[f.last]===3-c){const L=f.last,h=f.head[L];if(f.atari(h)&&rnd()<.85){const q=f.sum[h]/f.lib[h];if(f.ok(q,c))m=q}
      if(!m)for(let j=0;j<4;j++){const q=L+f.D[j];if(f.col[q]===c&&f.atari(f.head[q])&&rnd()<.6){const h2=f.head[q],e=f.sum[h2]/f.lib[h2];if(f.ok(e,c)){let fr=0;for(let i=0;i<4;i++)if(!f.col[e+f.D[i]])fr++;if(fr>1){m=e;break}}}}
      if(!m&&rnd()<.35){const q=L+(rnd()<.5?f.D[rnd()*4|0]:f.X[rnd()*4|0]);if(!f.col[q]&&f.ok(q,c)&&!f.eye(q,c))m=q}}
    if(!m){let i=rnd()*f.ne|0;for(let j=0;j<f.ne;j++){const q=f.em[i];if(!f.eye(q,c)&&f.ok(q,c)){m=q;break}if(++i>=f.ne)i=0}}
    if(m){ps=0;if(am&&!am[m])am[m]=c}else ps++;f.go(m)}
}
function own(f,p){const x=f.col[p];if(x)return x;let a=0;for(let k=0;k<4;k++){const y=f.col[p+f.D[k]];if(y===1||y===2)a|=y}return a===3?0:a}
export function owner(g,cnt){const f0=new Fast(g.n),f=new Fast(g.n),o=new Float32Array(g.b.length);f0.load(g.b,g.t,g.ko);for(let i=0;i<cnt;i++){f.copy(f0);playout(f);for(let s=0;s<o.length;s++){const w=own(f,f.p(s));o[s]+=w===1?1:w===2?-1:0}}for(let s=0;s<o.length;s++)o[s]/=cnt;return o}
export function score(g){ // 同じ局面なら、どの端末でも同じ結果になるように乱数の種を固定
  const keep=sd;sd=20261227;const o=owner(g,160);sd=keep;const n=g.n,b=g.b.slice(),dead=[],seen=new Uint8Array(b.length);
  for(let s=0;s<b.length;s++)if(b[s]&&!seen[s]){const c=g.chain(g.b,s);let v=0;for(const x of c.st){seen[x]=1;v+=o[x]}v/=c.st.length;if(g.b[s]===1?v<-.4:v>.4)for(const x of c.st){dead.push(x);b[x]=0}}
  const ter=new Uint8Array(b.length),sn=new Uint8Array(b.length);let tb=0,tw=0;
  for(let s=0;s<b.length;s++)if(!b[s]&&!sn[s]){const st=[s],r=[s];sn[s]=1;let e=0;while(st.length){const x=st.pop();for(const y of nbs(n)[x]){if(b[y])e|=b[y];else if(!sn[y]){sn[y]=1;st.push(y);r.push(y)}}}if(e===1||e===2){for(const x of r)ter[x]=e;if(e===1)tb+=r.length;else tw+=r.length}}
  let db=0,dw=0;for(const x of dead)if(g.b[x]===1)db++;else dw++;
  return {b:tb+g.cap[0]+dw,w:tw+g.cap[1]+db+KOMI,ter,dead}}
// ---- CPU(モンテカルロ木探索)
export const LEVELS=[{po:0,miss:.45},{po:30,miss:.28},{po:120,miss:.14},{po:450,miss:.05},{po:1800,miss:0},{po:24000,miss:0},{po:12000,miss:0}];
export const HINT=6;
function cands(f,c,first){const o=[];const n=f.n;for(let i=0;i<f.ne;i++){const p=f.em[i];if(f.eye(p,c)||!f.ok(p,c))continue;const r=(p/f.w|0)-1,x=p%f.w-1,e=Math.min(r,x,n-1-r,n-1-x);let near=0;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const q=p+a*f.w+b;if(q>=0&&q<f.z&&(f.col[q]===1||f.col[q]===2))near++}
    let v=.5;if(e===0)v-=near?.12:.4;else if(e===1&&!near)v-=.2;if(!near){v-=n>9?.1:.04;if(n>9&&(e===2||e===3)){const cx=Math.min(r,n-1-r),cy=Math.min(x,n-1-x);v+=cx<=4&&cy<=4?.3:.12}if(n===9&&e>=2)v+=.12}
    if(f.last){const d=Math.abs((f.last/f.w|0)-(p/f.w|0))+Math.abs(f.last%f.w-p%f.w);if(d<=2)v+=.12;else if(d<=4)v+=.05}
    let cap=0,sv=0;for(let k=0;k<4;k++){const q=p+f.D[k],y=f.col[q];if(y===1||y===2){if(f.atari(f.head[q])){if(y===c)sv++;else cap++}}}if(cap)v+=.35;if(sv)v+=.12;o.push([p,v])}
  o.sort((a,b)=>b[1]-a[1]);return o.slice(0,n>13?70:n>9?90:81)}
export function think({opt,moves,level}){
  sd=(Math.random()*2**31|1);const g=Game.from(opt,moves),L=LEVELS[level],n=g.n,me=g.t+1,f0=new Fast(n);f0.load(g.b,g.t,g.ko);const lm=moves.at(-1);f0.last=lm&&lm!=='pass'?f0.p(g.sq(lm)):0;
  const lead=()=>{const s=score(g);return me===1?s.b-s.w:s.w-s.b};
  let cs=cands(f0,me);if(!cs.length)return {move:'pass'};
  if(lm==='pass'&&(lead()>0||moves.length>n*n*1.2))return {move:'pass'};
  const o=moves.length>n*n*.35?owner(g,60):null;if(o)cs=cs.filter(([p])=>Math.abs(o[f0.s(p)])<.93);if(!cs.length)return {move:'pass'};
  const U=p=>({move:g.name(f0.s(p))});
  if(!L.po||Math.random()<L.miss){const k=cs.slice(0,Math.max(3,Math.ceil(cs.length*(L.po?.35:.5))));return U(k[Math.random()*k.length|0][0])}
  const node=()=>({n:0,ch:null});const root=node();const f=new Fast(n),am=new Uint8Array(f0.z);const mk=(fb,c,l)=>(l||cands(fb,c)).map(([p,v])=>({p,n:0,w:0,rn:12,rw:12*v,nd:null}));root.ch=mk(f0,me,cs);
  const t0=performance.now(),lim=level===5?2600:1700,area=n*n;let i=0;
  for(;i<L.po;i++){if((i&15)===0&&performance.now()-t0>lim)break;f.copy(f0);let nd=root;const path=[];am.fill(0);
    for(;;){if(!nd.ch){if(nd.n<(n>9?6:3))break;nd.ch=mk(f,f.t+1)}if(!nd.ch.length)break;let bs=null,bv=-1;const ln=Math.log(nd.n+1);for(const e of nd.ch){const be=e.rn/(e.n+e.rn+e.n*e.rn*.004),q=(e.n?(1-be)*e.w/e.n:0)+be*e.rw/e.rn+(e.n?.18*Math.sqrt(ln/e.n):0);if(q>bv){bv=q;bs=e}}
      if(!f.ok(bs.p,f.t+1)){nd.ch.splice(nd.ch.indexOf(bs),1);if(!nd.ch.length)break;continue}path.push([nd,bs,f.t]);if(!am[bs.p])am[bs.p]=f.t+1;f.go(bs.p);if(!bs.nd)bs.nd=node();nd=bs.nd}
    const lf=nd;playout(f,am);let bk=0;for(let r=1;r<=n;r++)for(let c=1;c<=n;c++){const w=own(f,r*f.w+c);if(w===1)bk++;else if(w===2)bk--}const win=bk>KOMI?0:1;lf.n++;
    for(const [q,e,t] of path){if(q!==lf)q.n++;e.n++;if(win===t)e.w++;for(const c of q.ch)if(am[c.p]===t+1){c.rn++;if(win===t)c.rw++}}}
  let b=root.ch[0];for(const e of root.ch)if(e.n>b.n)b=e;const wr=b.n?b.w/b.n:.5;
  if(level>=3&&wr<.04&&b.n>200&&moves.length>n*n*.4)return {resign:true};return {...U(b.p),wr,po:i}}
