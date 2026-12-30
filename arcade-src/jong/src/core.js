// 牌の並びと、とれるかどうかの判定。x,y は半マス単位、z は段
export const RG=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuf=(a,r)=>{for(let i=a.length;i-->1;){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const same=(a,b)=>a===b||a>33&&b>33&&(a<38)===(b<38);
// 12の形。u,v は -1〜1、z 段目に牌があるか
const A=Math.abs,F=[
 (u,v,z)=>A(u)<1-z*.24&&A(v)<1-z*.22,
 (u,v,z)=>z===0?A(u)<1.01-(A(v)>.72?.36:A(v)>.45?.14:0):A(u)<.86-z*.22&&A(v)<.86-z*.22,
 (u,v,z)=>A(u)+A(v)<1.32-z*.34,
 (u,v,z)=>{const d=Math.max(A(u),A(v));return z<3?d>.34+z*.10&&d<1.01-z*.10:0},
 (u,v,z)=>A(A(u)-.56)<.46-z*.11&&A(v)<1.01-z*.20||z===0&&A(v)<.3,
 (u,v,z)=>z<2?A(v)<.42+(A(u)>.62?.6:0)&&!(z===1&&A(u)>.9):A(v)<.34-(z-2)*.12&&A(u)<.95-z*.16,
 (u,v,z)=>z<4&&(v<-.42+(3-z)*.0&&v>-1.01+z*.12||A(A(u)-.62)<.30-z*.05&&v>-.5&&v<1.01-z*.12),
 (u,v,z)=>{const w=.30+.72*A(u);return z===0?A(v)<w+.02||A(u)<.2:A(v)<w-z*.20&&A(u)>.06&&A(u)<1.01-z*.13||A(u)<.2&&A(v)<.9-z*.22},
 (u,v,z)=>A(u)<.44-z*.07&&A(v)<1.01-z*.17||A(v)<.38-z*.07&&A(u)<1.01-z*.17,
 (u,v,z)=>{const s=Math.sin((u+v*.4)*4.2);return z===0?A(v)<1.01&&A(u)<1.01:s>-.5+z*.45&&A(v)<1.01-z*.1&&A(u)<1.01-z*.1},
 (u,v,z)=>{const r=Math.hypot(u,v),a=Math.atan2(v,u);return r<(.74+.34*Math.cos(a*4))*(1-z*.16)+.12||z<4&&r<.42},
 (u,v,z)=>z===0?A(u)<1.01&&A(v)<1.01:z===1?A(u)>.55||A(v)>.55||A(u)<.3:z<4?(A(u)>.62&&A(v)>.62||A(u)<.36&&A(v)<.42):A(u)<.3-(z-4)*.2&&A(v)<.3];
export function shape(i,W,H,D){const R=[];let P=null;for(let z=0;z<D;z++){const M=new Set();for(let r=0;r<H;r++)for(let c=0;c<W;c++){const u=W>1?(c-(W-1)/2)/((W-1)/2):0,v=H>1?(r-(H-1)/2)/((H-1)/2):0;if(F[i](u,v,z)&&(!P||P.has(c*50+r)))M.add(c*50+r)}for(const k of M)R.push({x:(k/50|0)*2,y:k%50*2,z});P=M}
  if(R.length%2){const m=Math.max(...R.map(t=>t.z)),T=R.filter(t=>t.z===m);R.splice(R.indexOf(T[T.length>>1]),1)}return R}
const over=(a,b)=>A(a.x-b.x)<2&&A(a.y-b.y)<2;
export function isFree(t,L){let l=0,r=0;for(const o of L){if(o===t||o.out)continue;if(o.z>t.z&&over(o,t))return false;if(o.z===t.z&&A(o.y-t.y)<2){if(o.x===t.x-2)l=1;if(o.x===t.x+2)r=1}}return!(l&&r)}
// とっていく順を先に決め、その逆に絵柄を割り当てる。だから必ずとききれる
const kinds=(n,r,hard)=>{const p=n/2,all=shuf(Array.from({length:42},(_,i)=>i),r).filter(i=>i<34),K=Math.min(34,Math.max(6,Math.ceil(p/(hard?2:1.6)))),L=[];const fl=n>70?[[34,35],[36,37],[38,39],[40,41]]:[];for(let i=0;i<p;i++)L.push(i<fl.length?fl[i]:[all[i%K],all[i%K]]);return shuf(L,r)};
export function deal(L,r,ks){const live=L.filter(t=>!t.out);for(let k=0;k<400;k++){const S=live.slice(),O=[];let ok=true;while(S.length){const f=S.filter(t=>isFree(t,S));if(f.length<2){ok=false;break}shuf(f,r);f.sort((a,b)=>(b.z-a.z)*(r()<.6?1:0));const a=f[0],b=f[1+(r()*Math.min(3,f.length-1)|0)];O.push([a,b]);S.splice(S.indexOf(a),1);S.splice(S.indexOf(b),1)}if(!ok)continue;const Kd=ks||kinds(live.length,r,1);O.forEach(([a,b],i)=>{[a.f,b.f]=Kd[i]});return true}return false}
export class Jong{
  // m: 'sh' 上海 / 'si' 四川省
  constructor(m,i,land,seed){this.m=m;this.i=i;this.r=RG(seed??(i*977+(m==='si'?5:1)+(land?31:0)));this.hist=[];this.left=0;const r=this.r;if(m==='sh'){const sh=i%12;let D=2+Math.min(3,i/8|0);;let[W,H]=land?[Math.min(14,9+(i/6|0)),i<6?5:6]:[i<6?7:8,Math.min(9,7+(i/8|0))];this.L=shape(sh,W,H,D);while(this.L.length>144)this.L=shape(sh,W,H,--D);this.W=W;this.H=H;this.D=Math.max(...this.L.map(t=>t.z))+1;if(!deal(this.L,r))throw new Error('deal');}
    else{const g=i%5,q=Math.min(3,i/12|0);[this.W,this.H]=land?[12+q,5+(q>1?1:0)]:[7+(q>1?1:0),8+q];if(this.W*this.H%2)this.W--;this.g=g;this.L=[];for(let y=0;y<this.H;y++)for(let x=0;x<this.W;x++)this.L.push({x,y,z:0});this.D=1;this.mix(1)}
    this.L.forEach((t,k)=>t.id=k);this.left=this.L.length;this.n=this.L.length}
  at(x,y){return this.L.find(t=>!t.out&&t.x===x&&t.y===y)}
  map(L=this.L){const M=new Int16Array((this.W+2)*(this.H+2)).fill(0);for(const t of L)if(!t.out)M[(t.y+1)*(this.W+2)+t.x+1]=1;return M}
  // 2回まで曲がってつながる道
  path(a,b,L){const W=this.W+2,H=this.H+2,M=this.map(L),s=(a.y+1)*W+a.x+1,e=(b.y+1)*W+b.x+1,DX=[1,-1,0,0],DY=[0,0,1,-1],Q=[],B=new Map();let best=null;const go=(p,d,n,tr)=>{let x=p%W,y=p/W|0;for(;;){x+=DX[d];y+=DY[d];if(x<0||y<0||x>=W||y>=H)return;const q=y*W+x;if(q===e){const t=[...tr,q];if(!best||t.length<best.length||t.length===best.length&&len(t)<len(best))best=t;return}if(M[q])return;if(n<2){const k=q*4+d,o=B.get(k);if(o!==undefined&&o<n)continue;B.set(k,n);for(let z=0;z<4;z++)if(z>>1!==d>>1)go(q,z,n+1,[...tr,q])}}};const len=t=>{let l=0;for(let i=1;i<t.length;i++)l+=A(t[i]%W-t[i-1]%W)+A((t[i]/W|0)-(t[i-1]/W|0));return l};for(let d=0;d<4;d++)go(s,d,0,[s]);return best?.map(p=>[p%W-1,(p/W|0)-1])}
  free(t){return this.m==='si'||isFree(t,this.L)}
  can(a,b){if(a===b||a.out||b.out||!same(a.f,b.f))return null;if(this.m==='si')return this.path(a,b);return this.free(a)&&this.free(b)?[]:null}
  take(a,b){this.hist.push(this.L.map(t=>[t.x,t.y,t.out?1:0,t.f]));a.out=b.out=1;this.left-=2;if(this.m==='si')this.fall(this.L,this.g)}
  undo(){const s=this.hist.pop();if(!s)return false;s.forEach(([x,y,o,f],i)=>{const t=this.L[i];t.x=x;t.y=y;t.out=o;t.f=f});this.left=this.L.filter(t=>!t.out).length;return true}
  // とったあとの寄せ方
  fall(L,g){if(!g)return;const W=this.W,H=this.H,V=L.filter(t=>!t.out);if(g===1||g===4)for(let x=0;x<W;x++){const c=V.filter(t=>t.x===x).sort((a,b)=>a.y-b.y);if(g===1)c.forEach((t,i)=>t.y=H-c.length+i);else{const h=H/2,u=c.filter(t=>t.y<h),d=c.filter(t=>t.y>=h);u.forEach((t,i)=>t.y=i);d.forEach((t,i)=>t.y=H-d.length+i)}}else for(let y=0;y<H;y++){const c=V.filter(t=>t.y===y).sort((a,b)=>a.x-b.x);if(g===2)c.forEach((t,i)=>t.x=i);else{const h=W/2,l=c.filter(t=>t.x<h),r=c.filter(t=>t.x>=h);l.forEach((t,i)=>t.x=(h|0)-l.length+i);r.forEach((t,i)=>t.x=Math.ceil(h)+i)}}}
  pairs(L=this.L,one){const V=L.filter(t=>!t.out&&(this.m==='si'||isFree(t,L))),R=[];for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++)if(same(V[i].f,V[j].f)&&(this.m!=='si'||this.path(V[i],V[j],L))){R.push([V[i],V[j]]);if(one)return R}return R}
  hint(){const P=this.pairs();if(!P.length)return null;if(this.m==='si')return P[this.r()*P.length|0];
    // 上海: 先まで試して、行き詰まらない組を選ぶ
    for(const[a,b]of P)if(this.solve([a,b],260))return[a,b];return P.sort((p,q)=>q[0].z+q[1].z-p[0].z-p[1].z)[0]}
  solve(first,lim=400){const N=this.L.filter(t=>!t.out).map(t=>({...t})),of=id=>N.find(t=>t.id===id);if(first){for(const t of first){const o=of(t.id);o.out=1}}const seen=new Set();let n=0;const go=()=>{if(++n>lim)return false;const V=N.filter(t=>!t.out);if(!V.length)return true;const k=V.map(t=>t.id).join();if(seen.has(k))return false;seen.add(k);const f=V.filter(t=>isFree(t,V)),P=[];for(let i=0;i<f.length;i++)for(let j=i+1;j<f.length;j++)if(same(f[i].f,f[j].f)){const c=f.filter(t=>same(t.f,f[i].f)).length,all=V.filter(t=>same(t.f,f[i].f)).length;P.push([(c===all?100:0)+f[i].z+f[j].z,f[i],f[j]])}P.sort((a,b)=>b[0]-a[0]);if(P.length&&P[0][0]>=100)P.length=1;for(const[,a,b]of P){a.out=b.out=1;if(go())return true;a.out=b.out=0;if(n>lim)return false}return false};return go()}
  // まぜ直す。かならずとける並びにする
  mix(init){const V=this.L.filter(t=>!t.out),r=this.r;if(!init)this.hist.length=0;if(this.m==='sh'){const by={},ks=[];for(const t of V){const k=t.f>37?98:t.f>33?99:t.f;(by[k]||=[]).push(t.f)}for(const k in by)for(let i=0;i<by[k].length;i+=2)ks.push([by[k][i],by[k][i+1]]);shuf(ks,r);if(deal(this.L,r,ks))return true;/* 積み方のせいで解けないときは、床に広げ直す */const n=V.length,w=Math.min(this.W-this.W%2,Math.max(2,Math.ceil(Math.sqrt(n*1.4)/2)*2)),h=Math.ceil(n/w);V.forEach((t,i)=>{const y=i/w|0,m=y===h-1?n-y*w:w;t.x=(this.W-m)+(i%w)*2;t.y=(this.H-h)+y*2;t.z=0});return deal(this.L,r,ks)}
    const fs=init?kinds(V.length,r,this.i>14).flat():V.map(t=>t.f);let ok=false;for(let k=0;k<60&&!ok;k++){shuf(fs,r);V.forEach((t,i)=>t.f=fs[i]);const C=V.map(t=>({...t}));let left=C.length;for(;left;){const P=this.pairs(C,k<40?0:1);if(!P.length)break;const p=P[r()*P.length|0];p[0].out=p[1].out=1;left-=2;this.fall(C,this.g)}ok=!left}return ok}
}
