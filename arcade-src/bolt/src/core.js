// 板とねじ。上の板にかくれたねじは回せない。ねじが1本になった板は、そこを軸にぶら下がる
import SH from './shapes.json';import USE from './use.json';
export {SH,USE};
export const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const KS=Object.keys(SH),{sin,cos,PI,max,min,hypot,atan2}=Math;
for(const k of KS){const P=SH[k].p;let A=0,cx=0,cy=0;for(let i=0;i<P.length;i++){const[a,b]=P[i],[c,d]=P[(i+1)%P.length],q=a*d-c*b;A+=q;cx+=(a+c)*q;cy+=(b+d)*q}SH[k].c=[cx/A/3,cy/A/3];SH[k].r=max(...P.map(p=>hypot(...p)))}
export const W=11,H=13;// 盤の大きさ
export const wp=(p,x,y)=>{const c=cos(p.a),s=sin(p.a);return[p.x+x*c-y*s,p.y+x*s+y*c]};
const inP=(P,x,y)=>{let k=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)k=!k}return k};
const loc=(p,x,y)=>{const c=cos(p.a),s=sin(p.a),dx=x-p.x,dy=y-p.y;return[dx*c+dy*s,-dx*s+dy*c]};
export const covers=(p,x,y,r=.40)=>{const S=SH[p.k];if(hypot(p.x-x,p.y-y)>S.r+r)return false;const[a,b]=loc(p,x,y);if(inP(S.p,a,b))return true;for(let i=0;i<8;i++)if(inP(S.p,a+cos(i*PI/4)*r,b+sin(i*PI/4)*r))return true;return false};
// 1本で止まった板の落ち着く角度(画面の下が重力の向き)
export function hang(p,h){const[hx,hy]=SH[p.k].h[h],[cx,cy]=SH[p.k].c,[X,Y]=wp(p,hx,hy),dx=cx-hx,dy=cy-hy;let a=p.a;if(hypot(dx,dy)>.05)a=PI/2-atan2(dy,dx);const c=cos(a),s=sin(a);return{a,x:X-(hx*c-hy*s),y:Y-(hx*s+hy*c),X,Y}}
export class Board{
  constructor(L){this.L=L;this.P=L.P.map((p,i)=>({...p,i,s:p.s.map(c=>c),on:true}));this.box=[];this.q=[...L.q];this.sp=[];this.max=L.sp||5;this.left=L.n;this.done=0;for(let i=0;i<L.nb;i++)this.box.push(this.nx())}
  nx(){return this.q.length?{c:this.q.shift(),n:0}:null}
  at(p,h){return wp(this.P[p],...SH[this.P[p].k].h[h])}
  can(p,h){const a=this.P[p];if(!a.on||a.s[h]<0)return false;const[x,y]=this.at(p,h);for(let i=p+1;i<this.P.length;i++)if(this.P[i].on&&covers(this.P[i],x,y))return false;return true}
  hits(){const o=[];this.P.forEach((p,i)=>p.on&&p.s.forEach((c,h)=>c>=0&&this.can(i,h)&&o.push([i,h])));return o}
  // 抜く。起きたことを返す
  pull(p,h){if(!this.can(p,h))return null;const a=this.P[p],c=a.s[h],ev=[],[x,y]=this.at(p,h);let b=this.box.findIndex(q=>q&&q.c===c&&q.n<3);if(b<0&&this.sp.length>=this.max)return{full:1};a.s[h]=-1;this.left--;
    if(b>=0){this.box[b].n++;ev.push({t:'box',c,b,n:this.box[b].n,x,y,p,h})}else{this.sp.push(c);ev.push({t:'sp',c,i:this.sp.length-1,x,y,p,h})}
    const r=a.s.map((c,i)=>i).filter(i=>a.s[i]>=0);if(!r.length){a.on=false;ev.push({t:'fall',p})}else if(r.length===1){const q=hang(a,r[0]);ev.push({t:'hang',p,h:r[0],a0:a.a,a1:q.a});a.a=q.a;a.x=q.x;a.y=q.y}
    this.flow(ev);return ev}
  flow(ev){let g=0;while(g++<60){const b=this.box.findIndex(q=>q&&q.n>=3);if(b>=0){const c=this.box[b].c;this.done++;this.box[b]=this.nx();ev.push({t:'full',b,c,nc:this.box[b]?.c??-1});continue}let m=false;for(let i=0;i<this.sp.length;i++){const c=this.sp[i],k=this.box.findIndex(q=>q&&q.c===c&&q.n<3);if(k>=0){this.sp.splice(i,1);this.box[k].n++;ev.push({t:'mv',i,b:k,n:this.box[k].n,c});m=true;break}}if(!m)break}}
  get win(){return this.left===0&&!this.sp.length}get lose(){if(this.win||this.sp.length<this.max)return false;return!this.hits().some(([p,h])=>this.box.some(b=>b&&b.c===this.P[p].s[h]&&b.n<3))}
  add(){this.max++}
  // 予備の皿をあける: 右の2本を箱の外へ預けて、色が来たら戻す
  clear(){const n=this.sp.length;this.out=(this.out||[]).concat(this.sp.splice(0));return n}
}
const clone=b=>{const c=Object.create(Board.prototype);Object.assign(c,b,{P:b.P.map(p=>({...p,s:[...p.s]})),box:b.box.map(q=>q&&{...q}),q:[...b.q],sp:[...b.sp]});return c};
export function make(n,seed){const R=rng(seed),d=clamp((n-1)/79,0,1),hard=n%10===0,rest=n%10===1&&n>1,I=(a,b)=>a+Math.floor(R()*(b-a+1));const np=n<2?3:n<4?5:Math.round(lerp(6,17,d)+(hard?3:0)-(rest?2:0)+R()*2),nc=n<3?3:n<8?4:n<20?5:n<40?6:n<65?7:8,ks=n<3?['bar3','sq','disc','bar5']:n<8?KS.filter(k=>!['gear','arch','bow'].includes(k)):KS;
  for(let tr=0;tr<60;tr++){const P=[],X=n<4?2.6:3.5+d*.4,Y=n<4?3:4.3+d*.6;let g=0,tot=0;while(P.length<np&&g++<900){const k=ks[I(0,ks.length-1)],s=SH[k],a=I(0,7)*PI/4+(R()<.3?PI/8:0),p={k,m:USE[k][I(0,1)],x:(R()*2-1)*X,y:(R()*2-1)*Y,a,s:[]};const e=s.p.map(q=>wp(p,...q));if(e.some(([x,y])=>Math.abs(x)>W/2-.1||Math.abs(y)>H/2-.1))continue;const hs=s.h.map(q=>wp(p,...q));
      // ねじどうしは重ねない(下の板のねじ穴とも)
      if(P.some(q=>SH[q.k].h.some(v=>{const[x,y]=wp(q,...v);return hs.some(([u,w])=>{const l=hypot(u-x,w-y);return l<1.02})})))continue;const ov=P.filter(q=>hypot(q.x-p.x,q.y-p.y)<SH[q.k].r+s.r-1.2).length;if(ov>3+d*3)continue;if(P.length>2&&!ov&&R()<.7)continue;P.push(p);tot+=s.h.length}
    let m=tot%3;if(m){for(const p of[...P].reverse()){const h=SH[p.k].h.length;if(h%3===m||(P.length>3&&false)){P.splice(P.indexOf(p),1);tot-=h;m=0;break}}if(m)for(let i=P.length-1;i>=0&&m;i--)for(let j=i-1;j>=0&&m;j--)if((SH[P[i].k].h.length+SH[P[j].k].h.length)%3===m){tot-=SH[P[i].k].h.length+SH[P[j].k].h.length;P.splice(i,1);P.splice(j,1);m=0}if(m)continue}
    if(P.length<Math.max(2,np-4))continue;
    // 抜ける順をひとつ作り、3本ずつ同じ色にする
    P.forEach(p=>p.s=SH[p.k].h.map(()=>0));const L={n:tot,P,q:[],nb:2};const b=new Board({...L,nb:0});b.max=999;const O=[];let last=-1,ok=true;while(b.left>0){const h=b.hits();if(!h.length){ok=false;break}const f=h.filter(q=>q[0]===last),c=f.length&&R()<.62?f[I(0,f.length-1)]:h[I(0,h.length-1)];last=c[0];b.pull(...c);O.push(c)}if(!ok)continue;
    const G=tot/3,q=[];let pv=-1,pp=-1;for(let i=0;i<G;i++){let c;do c=I(0,nc-1);while((c===pv||(c===pp&&R()<.7))&&nc>2);pp=pv;pv=c;q.push(c)}const col=[];for(const c of q)col.push(c,c,c);
    // むずかしくする入れかえ。予備を使わないと解けなくなる
    const sw=Math.round(tot*lerp(.15,1.5,d)*(hard?1.25:rest?.5:1)),rg=3+Math.round(d*9);for(let i=0;i<sw;i++){const a=I(0,tot-1),z=clamp(a+I(-rg,rg),0,tot-1);[col[a],col[z]]=[col[z],col[a]]}O.forEach(([p,h],i)=>P[p].s[h]=col[i]);L.q=q;L.o=O;
    if(solve(L))return{...L,lv:n,hard};}
  return n>1?make(n-1,seed+1):null}
// 作った順のとおりに抜いて、予備5本で足りるか
export function solve(L){const b=new Board(L);for(const[p,h]of L.o){const r=b.pull(p,h);if(!r||r.full)return false}return b.win}
// 遊ぶ人に近い動き: 箱に入る色を先に、だめなら予備へ
export function bot(L,look=1){const b=new Board(L);let g=0;while(!b.win&&g++<300){const h=b.hits();if(!h.length)return{w:0,b,why:'詰まり'};const v=h.map(([p,q])=>{const c=b.P[p].s[q],f=b.box.some(x=>x&&x.c===c);let s=f?100:0;if(!f){s-=20;if(b.q.slice(0,2).includes(c))s+=12;s+=b.sp.filter(x=>x===c).length*3}if(look){const n=b.P[p].s.filter(x=>x>=0).length;s+=n===1?14:n===2?5:0;s+=p*.3}return[s+Math.random()*(look?4:40),p,q]}).sort((a,c)=>c[0]-a[0])[0];const r=b.pull(v[1],v[2]);if(r.full)return{w:0,b,why:'予備'}}return{w:b.win?1:0,b}}
