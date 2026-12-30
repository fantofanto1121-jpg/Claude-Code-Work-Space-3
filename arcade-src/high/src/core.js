// 大富豪。札は 0-51 = 柄*13+強さ(0が3 … 12が2)、52がジョーカー。柄 0スペード 1ハート 2ダイヤ 3クラブ
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const JK=52,rk=c=>c===JK?13:c%13,su=c=>c===JK?4:c/13|0,NM=['3','4','5','6','7','8','9','10','J','Q','K','A','2'];
export const TT=['大富豪','富豪','貧民','大貧民'];
export const sortH=h=>[...h].sort((a,b)=>rk(a)-rk(b)||su(a)-su(b));
// えらんだ札が何の組か
export function kind(cs,seq=true){const n=cs.length,j=cs.includes(JK)?1:0,o=sortH(cs.filter(c=>c!==JK));if(!n)return null;if(!o.length)return{t:'set',n:1,r:13,c:cs,s:[]};const s=o.map(su).sort();if(o.every(c=>rk(c)===rk(o[0])))return{t:'set',n,r:rk(o[0]),c:cs,s};
  if(seq&&n>=3&&o.every(c=>su(c)===su(o[0]))){const a=rk(o[0]),b=rk(o.at(-1)),sp=b-a+1;if(sp===n||(j&&sp===n-1)){let r=a;if(sp===n-1&&a+n-1>12)r=a-1;return{t:'seq',n,r,c:cs,s:[su(o[0])]}}}return null}
export function beats(p,f,rev,lock){if(!p)return false;if(!f)return true;if(p.t!==f.t||p.n!==f.n)return false;if(f.t==='set'&&f.n===1&&f.r===13)return p.r===0&&p.s[0]===0;if(lock&&p.r!==13&&!p.s.every(x=>lock.includes(x)))return false;if(p.r===13)return true;return rev?p.r<f.r:p.r>f.r}
const comb=(a,k)=>k===0?[[]]:a.length<k?[]:[...comb(a.slice(1),k-1).map(x=>[a[0],...x]),...comb(a.slice(1),k)];
export function moves(h,f,rev,lock,R){const o=[],by={},j=h.includes(JK);for(const c of h)if(c!==JK)(by[rk(c)]??=[]).push(c);const add=c=>{const k=kind(c,R.seq);if(beats(k,f,rev,lock))o.push(k)};
  if(!f||f.t==='set')for(const r in by){const a=by[r];for(let n=f?f.n:1;n<=(f?f.n:5);n++){if(f||n<=a.length||true){for(const q of n<=a.length?comb(a,n):[])add(q);if(j&&n>1&&n-1<=a.length)for(const q of comb(a,n-1))add([...q,JK])}}}
  if(j&&(!f||f.t==='set'&&f.n===1))add([JK]);
  if(R.seq&&(!f||f.t==='seq'))for(let s=0;s<4;s++){const a=h.filter(c=>su(c)===s).map(rk).sort((x,y)=>x-y);for(let i=0;i<=10;i++)for(let n=f?f.n:3;n<=(f?f.n:Math.min(7,13-i));n++){const q=[];let m=0;for(let k=0;k<n;k++){if(a.includes(i+k))q.push(s*13+i+k);else m++}if(m===0)add(q);else if(m===1&&j&&q.length>=2)add([...q,JK])}}
  return o}
// 残りの手札を何回で出しきれるか(少ないほどよい)。強い札は自分で場を取れるので軽く数える
function plan(h,rev,R){const by=Array(13).fill(0),sq=[];let H=h.filter(c=>c!==JK);if(R.seq)for(let s=0;s<4;s++){let a=H.filter(c=>su(c)===s).map(rk).sort((x,y)=>x-y),run=[];for(let i=0;i<=a.length;i++){if(run.length&&a[i]===run.at(-1)+1)run.push(a[i]);else{if(run.length>=3){const rest=run.filter(r=>H.filter(c=>rk(c)===r).length===1);if(rest.length>=run.length-1){sq.push(run.length);H=H.filter(c=>!(su(c)===s&&run.includes(rk(c))))}}run=[a[i]]}}}for(const c of H)by[rk(c)]++;let v=sq.length*.8;by.forEach((n,r)=>{if(!n)return;const p=rev?12-r:r;v+=p>=11?.25:p>=9?.75:R.e8&&r===5?.3:1.12-p*.02});if(h.includes(JK))v+=.05;return v}
export function think(g,i,lv=1){const h=g.H[i],R=g.R,ms=moves(h,g.f?.k,g.rev,g.lock,R);if(!ms.length)return null;const fin=ms.find(m=>m.n===h.length);if(fin)return fin;const now=plan(h,g.rev,R),low=Math.min(...g.H.map((q,k)=>k===i||g.out.includes(k)?99:q.length));let be=null,bv=-1e9;
  for(const m of ms){const rest=h.filter(c=>!m.c.includes(c)),rv=m.t==='set'&&m.n>=4?!g.rev:g.rev;const p=m.r===13?13:g.rev?12-m.r:m.r;let v=(now-plan(rest,rv,R))*10;v+=g.f?0:m.n*1.4;v-=g.f?(p>=11?(p-10)*2.6:p*.16):p*.75;if(m.c.includes(JK)&&m.n>1)v-=4;if(R.e8&&m.c.some(c=>rk(c)===5))v+=rest.length<6?2.5:-.6;if(low<=3)v+=p*.55+(p>=11?4:0);if(m.t==='set'&&m.n>=4)v+=plan(rest,!g.rev,R)<plan(rest,g.rev,R)?6:-8;v+=(g.rnd()-.5)*(lv===0?9:lv===1?2.4:.4);if(v>bv){bv=v;be=m}}
  if(g.f){const th=lv===0?-1.5:low<=3?-9:h.length>8?-2.2:-4.5;if(bv<th)return null}return be}
export class Game{
  constructor(R,seed,rounds=5){this.R=R;this.rnd=rng(seed);this.round=0;this.rounds=rounds;this.pt=[0,0,0,0];this.rank=null}
  deal(){this.round++;const d=[...Array(53).keys()];for(let i=52;i;i--){const j=Math.floor(this.rnd()*(i+1));[d[i],d[j]]=[d[j],d[i]]}const st=Math.floor(this.rnd()*4);this.H=[[],[],[],[]];d.forEach((c,i)=>this.H[(i+st)%4].push(c));this.H=this.H.map(sortH);this.out=[];this.f=null;this.rev=false;this.lock=null;this.ps=[false,false,false,false];this.fallen=-1;this.last=-1;
    if(this.rank){this.old=this.rank[0];this.turn=this.rank[3]}else{this.old=-1;this.turn=this.H.findIndex(h=>h.includes(26))}}
  // 札の交換。下の人は強い順にわたす。上の人がわたす札は give で決める
  owed(i){if(!this.rank)return 0;const p=this.rank.indexOf(i);return p===0?2:p===1?1:0}
  trade(pick){const r=this.rank,o=[];for(const[a,b,n]of[[r[0],r[3],2],[r[1],r[2],1]]){const up=[...this.H[b]].sort((x,y)=>rk(y)-rk(x)).slice(0,n);let dn=pick[a];if(!dn){const c={};this.H[a].forEach(x=>c[rk(x)]=(c[rk(x)]||0)+1);dn=[...this.H[a]].filter(x=>x!==JK&&!(this.R.e8&&rk(x)===5)).sort((x,y)=>rk(x)+c[rk(x)]*2.2-rk(y)-c[rk(y)]*2.2).slice(0,n)}this.H[a]=sortH([...this.H[a].filter(x=>!dn.includes(x)),...up]);this.H[b]=sortH([...this.H[b].filter(x=>!up.includes(x)),...dn]);o.push({a,b,up,dn})}return o}
  alive(i){return !this.out.includes(i)&&i!==this.fallen}
  play(i,m){const ev=[];this.H[i]=this.H[i].filter(c=>!m.c.includes(c));const f=this.f?.k;ev.push({t:'play',i,m});if(m.t==='set'&&m.n>=4&&this.R.rv){this.rev=!this.rev;ev.push({t:'rev',on:this.rev})}
    if(this.R.lk&&f&&!this.lock&&m.s.length&&f.s.length&&m.n===f.n&&f.s.every(x=>m.s.includes(x))&&m.s.every(x=>f.s.includes(x))){this.lock=[...m.s];ev.push({t:'lock',s:this.lock})}
    const s3=f&&f.r===13&&f.n===1&&m.r===0;this.f={k:m,i};this.last=i;if(!this.H[i].length)this.finish(i,ev);
    if(this.over)return ev;if((this.R.e8&&m.c.some(c=>rk(c)===5))||s3||m.r===13&&m.n===1&&!this.can3(i)){ev.push({t:s3?'s3':m.r===13?'jk':'e8'});this.clear(ev,i)}else this.next(ev);return ev}
  can3(i){return this.H.some((h,k)=>k!==i&&this.alive(k)&&!this.ps[k]&&h.includes(0))}
  finish(i,ev){this.out.push(i);ev.push({t:'out',i,p:this.out.length-1});if(this.R.mk&&this.out.length===1&&this.old>=0&&this.old!==i){this.fallen=this.old;ev.push({t:'fall',i:this.old})}const a=[0,1,2,3].filter(k=>this.alive(k));if(a.length<=1){this.rank=[...this.out,...a];if(this.fallen>=0)this.rank.push(this.fallen);this.rank.forEach((k,p)=>this.pt[k]+=[5,3,1,0][p]);this.over=true;ev.push({t:'end'})}}
  pass(i){const ev=[{t:'pass',i}];this.ps[i]=true;this.next(ev);return ev}
  next(ev){for(let k=1;k<=4;k++){const j=(this.turn+k)%4;if(j===this.last)break;if(this.alive(j)&&!this.ps[j]){this.turn=j;return}}this.clear(ev,this.last)}
  clear(ev,i){this.f=null;this.lock=null;this.ps=[false,false,false,false];ev.push({t:'clear'});let j=i;while(!this.alive(j))j=(j+1)%4;this.turn=j}
  start(){this.over=false;this.last=-1}
}
