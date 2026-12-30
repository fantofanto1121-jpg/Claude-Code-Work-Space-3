// 店の中で起きること。見た目とは切りはなす
export const ING=[{k:'s0',n:'トマト'},{k:'s1',n:'クリーム'},{k:'s2',n:'バジルソース'},{k:'moz',n:'モッツァレラ'},{k:'bas',n:'バジル'},{k:'sal',n:'サラミ'},{k:'mus',n:'きのこ'},{k:'ham',n:'生ハム'},{k:'oli',n:'オリーブ'},{k:'cor',n:'コーン'},{k:'pep',n:'パプリカ'},{k:'egg',n:'たまご'},{k:'shr',n:'えび'}];
export const REC=[['マリナーラ','s0 bas',1],['マルゲリータ','s0 moz bas',1],['ディアボラ','s0 moz sal',2],['フンギ','s0 moz mus',4],['ビアンカ','s1 moz bas',6],['プロシュート','s0 moz ham',8],['カプリチョーザ','s0 moz ham mus oli',10],['コーンクリーム','s1 cor ham',12],['オルトラーナ','s0 moz pep oli',14],['ビスマルク','s0 moz egg',17],['ペスカトーレ','s0 shr oli bas',20],['ジェノベーゼ','s2 moz mus',23],['ガンベリ','s2 moz shr',26],['カルボナーラ','s1 egg ham',29],['カラブレーゼ','s0 moz sal pep oli',32],['全部のせ','s0 moz sal mus pep egg',36]].map(([n,g,d])=>({n,g:g.split(' '),d,key:g.split(' ').sort().join()}));
export const DAYS=40,SODA=9;
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const price=r=>10+r.g.length*6;
export const day=n=>{const c=(n-1)%10,g=Math.floor((n-1)/10);return{n,seat:n<3?2:n<7?3:4,N:Math.round(6+c*.55+g*2.2),gap:Math.max(3.6,(n<3?9:7.2)-n*.10-(c>6?.5:0)),pat:Math.max(27,(n<4?52:42)-n*.38),two:n<13?0:.10+g*.08,soda:n>=SODA?.35:0,rec:REC.filter(r=>r.d<=n),nw:REC.filter(r=>r.d===n),ing:ING.filter(i=>REC.some(r=>r.d<=n&&r.g.includes(i.k))).map(i=>i.k)}};
export const stat=u=>({bake:5.4-(u.bake||0)*.42,win:5+(u.win||0)*.9,slot:2+(u.slot||0),board:2+(u.board||0),pat:1+(u.pat||0)*.07,pay:1+(u.pay||0)*.07});
export class Shop{
  constructor(o,S,seed){this.o=o;this.S=S;this.R=rng(seed);this.t=0;this.C=Array(o.seat).fill(null);this.B=Array(S.board).fill(null);this.V=Array(S.slot).fill(null);this.H=[null,null];this.act=0;this.left=o.end?1e9:o.N;this.nx=.4;this.coin=0;this.ok=0;this.bad=0;this.best=0;this.ev=[];this.id=1;this.last=-9;this.com=0;this.sc=0;this.done=false;this.seen=new Set()}
  mk(){const o=this.o,R=this.R,pk=()=>{const nw=o.nw?.filter(r=>!this.seen.has(r.key));const r=nw?.length?nw[0]:o.rec[Math.floor(Math.pow(R(),.75)*o.rec.length)];this.seen.add(r.key);return r};const w=[pk()];if(R()<o.two)w.push(pk());const m=o.pat*this.S.pat*(w.length>1?1.35:1);let h;do h=Math.floor(R()*8);while(this.C.some(c=>c?.h===h));return{id:this.id++,h,w:w.map(r=>({r,ok:0})),soda:R()<o.soda?1:0,m,p:m,a:0,st:'in',pay:0}}
  step(dt){this.t+=dt;const o=this.o;if(o.end){const k=Math.min(1,this.t/300);o.gap=6.4-3.0*k;o.pat=52-22*k;o.two=.28*k;o.rec=REC.slice(0,Math.min(REC.length,4+Math.floor(this.t/22)));o.ing=ING.filter(i=>o.rec.some(r=>r.g.includes(i.k))).map(i=>i.k)}
    this.nx-=dt;if(this.left>0&&this.nx<=0){const E=this.C.map((c,i)=>c?-1:i).filter(i=>i>=0);if(E.length){const i=E[Math.floor(this.R()*E.length)];this.C[i]=this.mk();this.left--;this.nx=o.gap*(.75+this.R()*.5);this.ev.push(['in',i])}else this.nx=.3}
    if(this.left>0&&this.C.every(c=>!c))this.nx=Math.min(this.nx,.7);
    this.C.forEach((c,i)=>{if(!c)return;c.a+=dt;if(c.st==='in'){if(c.a>.5){c.st='wait'}}else if(c.st==='wait'){c.p-=dt;if(c.p<=0){c.st='bad';c.a=0;this.bad++;this.com=0;this.ev.push(['bad',i])}}else if(c.a>(c.st==='eat'?1.5:1.1))this.C[i]=null});
    for(const p of this.V)if(p){const b=p.b;p.b+=dt;const T=this.S.bake,W=this.S.win;if(b<T&&p.b>=T)this.ev.push(['rdy',p]);if(b<T+W&&p.b>=T+W)this.ev.push(['over',p]);if(b<T+W+4&&p.b>=T+W+4)this.ev.push(['burn',p])}
    for(const p of[...this.B,...this.V,...this.H])if(p)p.a+=dt;this.sc=Math.max(0,this.sc-dt);if(!this.done&&(o.end?this.bad>=3:this.left<=0&&this.C.every(c=>!c))){this.done=true;this.ev.push(['end'])}}
  cook(p){const T=this.S.bake,W=this.S.win;return p.b<T?0:p.b<T+W?1:p.b<T+W+4?2:3}// 0生 1食べごろ 2焼きすぎ 3こげ
  key(p){return[...p.g].sort().join()}
  want(k){let q=null;for(const c of this.C)if(c&&(c.st==='wait'||c.st==='in'))for(const w of c.w)if(!w.ok&&w.r.key===k&&(!q||c.p<q.c.p))q={c,w};return q}
  dough(){const i=this.B[this.act]===null?this.act:this.B.indexOf(null);if(i<0)return'full';this.B[i]={id:this.id++,g:[],b:0,a:0,la:{}};this.act=i;return'ok'}
  add(k){let p=this.B[this.act];if(!p){const i=this.B.findIndex(x=>x);if(i<0)return'none';this.act=i;p=this.B[i]}if(p.g.includes(k))return'dup';const s=k[1]>='0'&&k[1]<='9';if(s&&p.g.some(x=>x[0]==='s'&&x.length===2))return'dup';if(!s&&!p.g.some(x=>x.length===2))return'sauce';p.g.push(k);p.la[k]=p.a;return'ok'}
  board(i){const p=this.B[i];if(!p)return'none';const m=p.g.length&&this.want(this.key(p));if(!m&&this.act!==i){this.act=i;return'sel'}if(!p.g.some(x=>x.length===2)){this.act=i;return'sauce'}const j=this.V.indexOf(null);if(j<0)return'ofull';this.V[j]=p;p.a=0;p.b=0;this.B[i]=null;const n=this.B.findIndex(x=>x);if(n>=0)this.act=n;return'oven'}
  oven(j){const p=this.V[j];if(!p)return'none';const k=this.cook(p);if(k===0)return'raw';if(k===3){this.V[j]=null;return'burnt'}const r=this.give(p,k);if(r){this.V[j]=null;return r}const h=this.H.indexOf(null);if(h<0)return'hfull';p.q=k;this.H[h]=p;p.a=0;this.V[j]=null;return'shelf'}
  shelf(h){const p=this.H[h];if(!p)return'none';const r=this.give(p,p.q);if(r){this.H[h]=null;return r}return'wait'}
  give(p,k){const q=this.want(this.key(p));if(!q)return null;q.w.ok=1;q.c.st==='in'&&(q.c.st='wait');q.c.pay+=Math.round(price(q.w.r)*this.S.pay*(k===2?.6:1));p.to=this.C.indexOf(q.c);q.c.got=p;this.fin(q.c);return{c:q.c,i:p.to,p}}
  soda(){if(this.sc>0)return'cool';let q=null;for(const c of this.C)if(c&&c.soda===1&&c.st==='wait'&&(!q||c.p<q.p))q=c;if(!q)return'none';q.soda=2;q.pay+=Math.round(12*this.S.pay);this.sc=1.6;this.fin(q);return{c:q,i:this.C.indexOf(q)}}
  fin(c){c.p=Math.min(c.m,c.p+c.m*.12);if(c.soda===1||c.w.some(w=>!w.ok))return;const f=c.p/c.m;this.com=this.t-this.last<6?this.com+1:1;this.last=this.t;this.best=Math.max(this.best,this.com);const tip=Math.round(c.pay*.5*f)+(this.com>1?this.com*3:0);c.pay+=tip;c.tip=tip;this.coin+=c.pay;c.st='eat';c.a=0;c.f=f;this.ok++;this.ev.push(['pay',this.C.indexOf(c),c.pay,f,this.com])}
  toss(w,i){if(this[w][i]){this[w][i]=null;return true}return false}
}
// 満点の目安: 全員に機嫌よく出したときの売上
export function goal(n){const o=day(n);let s=0;const L=o.rec.slice(-9);for(const r of L)s+=price(r);const a=s/L.length*(1+o.two)+o.soda*12,full=a*o.N*(1.60+n*.010);return[.45,.68,.88].map(k=>Math.round(full*k/5)*5)}
