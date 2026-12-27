// CPUの思考(反復深化 + αβ探索 + 静止探索)。Web Workerで動く
import {Pos,Game,fromUsi,toUsi,mk,P,L,N,S,B,R,G,K,canPromo} from './shogi.js';
const V=[0,100,300,330,500,820,980,560,0,560,520,520,540,1120,1320];
const HV=[0,118,330,360,540,900,1080,600];
const MATE=30000;
// 玉との距離で駒の働きを変える
const NEAR=[[],[]];
for(let d=0;d<9;d++){NEAR[0][d]=[62,58,42,24,8,-4,-12,-18,-24][d];NEAR[1][d]=[34,30,20,8,-2,-8,-14,-20,-24][d]}
const isGold=p=>p===G||p>=9&&p<=12;
const DIST=new Int8Array(81*81);
for(let a=0;a<81;a++)for(let b=0;b<81;b++)DIST[a*81+b]=Math.max(Math.abs((a/9|0)-(b/9|0)),Math.abs(a%9-b%9));
function evaluate(p){
  const b=p.b;let v=0;const k0=p.k[0],k1=p.k[1];
  for(let s=0;s<81;s++){const x=b[s];if(!x)continue;
    if(x>0){let w=V[x];const r=s/9|0;
      if(isGold(x)||x===S)w+=NEAR[0][DIST[s*81+k1]]+NEAR[1][DIST[s*81+k0]];
      else if(x===P)w+=[0,0,0,26,16,8,0,0,0][r]+(s%9===7?(6-r)*4:0);
      else if(x===N)w+=r===4?14:r===6?6:0;
      else if(x===14||x===13)w+=NEAR[0][DIST[s*81+k1]];
      else if(x===K){const c=s%9;w+=r<6?(r-7)*45:0;w+=r>=7?[34,44,34,10,-16,0,24,38,26][c]:0}
      v+=w}
    else{const y=-x;let w=V[y];const r=8-(s/9|0);
      if(isGold(y)||y===S)w+=NEAR[0][DIST[s*81+k0]]+NEAR[1][DIST[s*81+k1]];
      else if(y===P)w+=[0,0,0,26,16,8,0,0,0][r]+(s%9===1?(6-r)*4:0);
      else if(y===N)w+=r===4?14:r===6?6:0;
      else if(y===14||y===13)w+=NEAR[0][DIST[s*81+k0]];
      else if(y===K){const c=8-s%9;w+=r<6?(r-7)*45:0;w+=r>=7?[34,44,34,10,-16,0,24,38,26][c]:0}
      v-=w}
  }
  const h0=p.h[0],h1=p.h[1];for(let i=1;i<8;i++)v+=(h0[i]-h1[i])*HV[i];
  return p.t?-v:v;
}
const TS=1<<19,TK=new Int32Array(TS),TV=new Int16Array(TS),TM=new Int16Array(TS),TD=new Int8Array(TS),TF=new Uint8Array(TS);
let qMax=7,nodes=0,stopAt=0,stop=false,hist=new Int32Array(1<<15),kill=[],rep=new Map();
const now=()=>performance.now();
function order(p,ms,tt,ply){
  const n=ms.length,sc=new Int32Array(n),b=p.b,k=kill[ply]||0;
  for(let i=0;i<n;i++){const x=ms[i],f=x&127,t=x>>7&127;let s=0;
    if(x===tt)s=1e8;else{const c=b[t];if(c&&f<81)s=1e6+V[c<0?-c:c]*16-V[b[f]<0?-b[f]:b[f]];if(x>>14)s+=6e5;if(!s)s=x===k?5e5:hist[x]}
    sc[i]=s}
  for(let i=1;i<n;i++){const x=ms[i],s=sc[i];let j=i-1;while(j>=0&&sc[j]<s){sc[j+1]=sc[j];ms[j+1]=ms[j];j--}sc[j+1]=s;ms[j+1]=x}
}
function quies(p,a,b,d){
  nodes++;if((nodes&1023)===0&&now()>stopAt)stop=true;if(stop)return 0;
  const e=evaluate(p);if(e>=b)return e;if(e>a)a=e;if(d<=0)return e;
  const ms=p.gen([],true,false);order(p,ms,0,99);let best=e;const me=p.t;
  for(const x of ms){const c=p.b[x>>7&127];if(c===K||c===-K)return MATE-50;
    const g=V[c<0?-c:c]+(x>>14?250:0);if(e+g*1.9+150<a)continue;
    p.make(x);if(p.attacked(p.k[me],1-me)){p.unmake();continue}
    const v=-quies(p,-b,-a,d-1);p.unmake();if(stop)return 0;
    if(v>best){best=v;if(v>a)a=v;if(v>=b)break}}
  return best;
}
function search(p,d,a,b,ply,nul){
  const chk=p.inCheck();if(chk&&ply<40)d++;
  if(d<=0)return quies(p,a,b,qMax);
  nodes++;if((nodes&1023)===0&&now()>stopAt)stop=true;if(stop)return 0;
  const key=p.key(),r=rep.get(key)||0;if(r)return chk?120:-20;
  const i=(p.k1&(TS-1)),a0=a;let tt=0;
  if(TK[i]===p.k2){tt=TM[i];if(TD[i]>=d&&b-a<=1){let v=TV[i];const f=TF[i];if(f===0||f===1&&v>=b||f===2&&v<=a)return v}}
  if(nul&&!chk&&d>=3&&b<MATE-200&&evaluate(p)>=b){p.pass();const v=-search(p,d-3-(d>6?1:0),-b,-b+1,ply+1,false);p.unpass();if(stop)return 0;if(v>=b)return v>MATE-500?b:v}
  const ms=p.gen([],false,false);order(p,ms,tt,ply);
  rep.set(key,1);let best=-MATE*2,bm=0,n=0;const me=p.t;
  for(const x of ms){
    const cap=p.b[x>>7&127]||x>>14;
    if(!cap&&!chk&&d<=2&&n>14&&best>-MATE+500&&!hist[x])continue;
    p.make(x);if(p.attacked(p.k[me],1-me)){p.unmake();continue}
    if((x&127)===82&&p.inCheck()&&p.isMate()){p.unmake();continue}
    n++;let v;
    if(n===1)v=-search(p,d-1,-b,-a,ply+1,true);
    else{let rd=0;if(d>=3&&n>5&&!cap&&!chk)rd=n>18?2:1;v=-search(p,d-1-rd,-a-1,-a,ply+1,true);if(v>a&&(rd||v<b))v=-search(p,d-1,-b,-a,ply+1,true)}
    p.unmake();if(stop){rep.delete(key);return 0}
    if(v>best){best=v;bm=x;if(v>a){a=v;if(v>=b){if(!cap){kill[ply]=x;hist[x]=Math.min(hist[x]+d*d,4e5)}break}}}
  }
  rep.delete(key);
  if(!n)return -MATE+ply;
  if(Math.abs(best)<MATE*1.05){TK[i]=p.k2;TM[i]=bm;TV[i]=best;TD[i]=d;TF[i]=best>=b?1:best<=a0?2:0}
  return best;
}
// 序盤の定跡(ごく基本の手順だけ)
const BOOK=`7g7f 3c3d 2g2f 4c4d 3i4h 8b4b 5i6h 5a6b 6h7h 6b7b 5g5f 7b8b
7g7f 8c8d 7i6h 3c3d 6g6f 7a6b 5g5f 5c5d 3i4h 3a4b 4i5h 4a3b
2g2f 8c8d 2f2e 8d8e 6i7h 4a3b 2e2d 2c2d 2h2d P*2c 2d2h 7a7b
2g2f 3c3d 7g7f 8c8d 2f2e 8d8e 6i7h 4a3b 2e2d 2c2d 2h2d 8e8f
7g7f 8c8d 8h7g 3c3d 7i8h 2b7g+ 8h7g 3a4b 3i3h 7a7b 2g2f 4b3c
7g7f 3c3d 6g6f 8c8d 7i6h 7a6b 2h6h 5a4b 5i4h 4b3b 4h3h
2g2f 3c3d 7g7f 4c4d 3i4h 3a4b 5g5f 4b4c 5i6h 8b3b 6h7h 5a6b
7g7f 3c3d 2g2f 5c5d 2f2e 8b5b 3i4h 5d5e 5i6h 2b3c 4h4g 5a6b`.split('\n').map(s=>s.split(' '));
function book(u){const c=new Set();for(const l of BOOK)if(l.length>u.length&&u.every((x,i)=>l[i]===x))c.add(l[u.length]);const a=[...c];return a.length?a[Math.random()*a.length|0]:null}
// d:読む手数 q:取り合いを読む深さ noise:判断のぶれ miss:うっかり悪手を指す割合 blind:詰みを見落とす割合
export const LEVELS=[
  {d:1,q:0,ms:300,noise:520,miss:.4,blind:.8},
  {d:1,q:1,ms:300,noise:420,miss:.24,blind:.5},
  {d:1,q:3,ms:400,noise:300,miss:.12,blind:.25},
  {d:2,q:4,ms:600,noise:220,miss:.06,blind:.1},
  {d:2,q:7,ms:700,noise:110,miss:.02,blind:0},
  {d:3,q:7,ms:900,noise:45,miss:0,blind:0},
  {d:30,q:7,ms:1400,noise:0,miss:0,blind:0}]; // 最後はヒント用
export const HINT=6;
export function think({handicap,moves,level,ms}){
  const g=Game.from(handicap,moves),p=g.pos,cfg=LEVELS[level]||LEVELS[5];
  const root=p.legal();if(!root.length)return {move:null,score:-MATE};
  if(handicap==='none'&&level>=3&&moves.length<12){const b=book(moves);if(b&&root.includes(fromUsi(b)))return {move:b,score:0,book:true}}
  qMax=cfg.q;nodes=0;stop=false;hist.fill(0);TK.fill(0);kill=[];rep=new Map();for(const k of g.keys.slice(-30,-1))rep.set(k,1);
  stopAt=now()+(ms||cfg.ms);let list=root.map(x=>({x,v:0})),done=[],depth=0;
  for(let d=1;d<=cfg.d;d++){
    let a=-MATE*2;const cur=[];
    for(let i=0;i<list.length;i++){const x=list[i].x;p.make(x);let v;
      const c4=g.keys.filter(k=>k===p.key()).length;
      if(c4>=3)v=p.inCheck()?-MATE+9:-40;
      else if(cfg.noise)v=-search(p,d-1,-MATE*2,MATE*2,1,true);
      else if(i===0)v=-search(p,d-1,-MATE*2,-a,1,true);
      else{v=-search(p,d-1,-a-1,-a,1,true);if(v>a)v=-search(p,d-1,-MATE*2,-a,1,true)}
      p.unmake();if(stop)break;cur.push({x,v});if(v>a)a=v}
    if(cur.length){ // 途中で時間切れでも、先頭の手より良ければ採用する
      cur.sort((q,w)=>w.v-q.v);if(!stop||!cfg.noise){const seen=new Set(cur.map(q=>q.x));done=cur;depth=d;list=[...cur,...list.filter(q=>!seen.has(q.x))]}
    }
    if(stop||done[0]&&Math.abs(done[0].v)>MATE-200)break;
  }
  if(!done.length)done=list;
  let best=done[0];
  if(cfg.blind&&best.v>MATE-200&&done.length>1&&Math.random()<cfg.blind)done=done.filter(q=>q.v<=MATE-200).length?done.filter(q=>q.v<=MATE-200):done,best=done[0];
  if(cfg.miss&&best.v<MATE-200&&Math.random()<cfg.miss){const h=done.slice(0,Math.ceil(done.length*.6));best=h[Math.random()*h.length|0]}
  else if(cfg.noise&&best.v<MATE-200){let bv=-1e9;for(const q of done){const v=q.v+(Math.random()+Math.random()-1)*cfg.noise;if(v>bv){bv=v;best=q}}}
  return {move:toUsi(best.x),score:best.v,depth,nodes};
}
