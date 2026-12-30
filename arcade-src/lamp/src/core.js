// 六角に並んだ提灯。きまりごとだけ
export const RG=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const DY=.88;const H=Math.hypot;
// マス: 0〜5 色, 6 暗い提灯, 7 鉄の灯ろう, 8 花火玉, 9 風鈴 / 弾: 0〜5, 'b' 花火玉, 'r' とんぼ玉(どの色にもなる), 't' 風(横1列)
export class Field{
  constructor(L,land,seed){this.L=L;this.W=L.W;this.R=L.rows+9;this.r=RG(seed??L.id*7717+(land?5:1));this.g=[];for(let y=0;y<this.R;y++)this.g.push(new Array(this.n(y)).fill(null));let id=1;for(const[x,y,k]of L.cells)this.g[y][x]={id:id++,k};this.id=id;this.shots=L.shots;this.score=0;this.meter=0;this.sp=0;this.streak=0;this.best=0;this.top=[];this.need0=this.need();this.cur=this.pick();this.nxt=this.pick()}
  n(y){return this.W-(y%2)}
  pos(x,y){return[x+(y%2)*.5,y*DY]}
  at(x,y){return y<0||y>=this.R||x<0||x>=this.n(y)?undefined:this.g[y][x]}
  nb(x,y){const o=y%2?0:-1;return[[x-1,y],[x+1,y],[x+o,y-1],[x+o+1,y-1],[x+o,y+1],[x+o+1,y+1]].filter(([a,b])=>b>=0&&b<this.R&&a>=0&&a<this.n(b))}
  each(f){for(let y=0;y<this.R;y++)for(let x=0;x<this.g[y].length;x++)if(this.g[y][x])f(this.g[y][x],x,y)}
  need(){let c=0,m=this.L.goal;this.each(a=>{if(m==='all'?a.k<7:m==='bell'?a.k===9:a.k===6)c++});return c}
  low(){let m=0;this.each((a,x,y)=>{if(y>m)m=y});return m}
  pick(){const s={};this.each(a=>{if(a.k<6)s[a.k]=(s[a.k]||0)+1});let K=Object.keys(s).map(Number);if(!K.length)K=this.L.cols;return K[this.r()*K.length|0]}
  swap(){[this.cur,this.nxt]=[this.nxt,this.cur]}
  // 弾の道すじ。a: 真上から右への角度。sy: 打ち出す高さ
  trace(a,sx,sy){const P=[[sx,sy]];let x=sx,y=sy,dx=Math.sin(a),dy=-Math.cos(a);const L0=-.5+.5,R0=this.W-1,st=.08;let px=x,py=y;for(let i=0;i<1400;i++){px=x;py=y;x+=dx*st;y+=dy*st;if(x<L0){x=2*L0-x;dx=-dx;P.push([L0,y])}else if(x>R0){x=2*R0-x;dx=-dx;P.push([R0,y])}if(y<=0){P.push([x,0]);return{P,c:this.near(x,0)}}if(y>(this.R-1)*DY+1)continue;const r0=Math.max(0,Math.floor(y/DY)-1),r1=Math.min(this.R-1,Math.ceil(y/DY)+1);for(let r=r0;r<=r1;r++)for(let c=Math.max(0,Math.floor(x-(r%2)*.5)-1);c<=Math.min(this.n(r)-1,Math.ceil(x-(r%2)*.5)+1);c++){if(!this.g[r][c])continue;const q=this.pos(c,r);if(H(q[0]-x,q[1]-y)<.84){P.push([x,y]);return{P,c:this.near(x,y,[c,r]),hit:[c,r]}}}}return{P,c:null}}
  near(x,y,h){let b=null,bd=9;const r=Math.round(y/DY);for(let q=Math.max(0,r-1);q<=Math.min(this.R-1,r+1);q++)for(let c=0;c<this.n(q);c++){if(this.g[q][c])continue;if(q>0&&!this.nb(c,q).some(([a,e])=>this.g[e][a]))continue;const p=this.pos(c,q),d=H(p[0]-x,p[1]-y);if(d<bd){bd=d;b=[c,q]}}return b}
  group(x,y,k){const S=new Set([y*100+x]),Q=[[x,y]];while(Q.length){const[a,b]=Q.pop();for(const[c,d]of this.nb(a,b)){const e=this.g[d][c];if(e&&e.k===k&&!S.has(d*100+c)){S.add(d*100+c);Q.push([c,d])}}}return[...S].map(v=>[v%100,v/100|0])}
  loose(){const S=new Set(),Q=[];for(let x=0;x<this.g[0].length;x++)if(this.g[0][x]){S.add(x);Q.push([x,0])}while(Q.length){const[a,b]=Q.pop();for(const[c,d]of this.nb(a,b))if(this.g[d][c]&&!S.has(d*100+c)){S.add(d*100+c);Q.push([c,d])}}const R=[];this.each((e,x,y)=>{if(!S.has(y*100+x))R.push([x,y])});return R}
  // 弾をはなつ。起きたことを順に返す
  fire(a,sx,sy,dry){const t=this.trace(a,sx,sy);if(!t.c)return null;const[x,y]=t.c,k=this.cur,ev={P:t.P,c:t.c,k,pop:[],lit:[],drop:[],boom:[],id:this.id++};this.shots--;const bang=(cx,cy,r)=>{const q=this.pos(cx,cy);ev.boom.push([cx,cy,r]);this.each((e,X,Y)=>{const p=this.pos(X,Y);if(H(p[0]-q[0],p[1]-q[1])<r)take(X,Y)})},done=new Set(),chain=[];const take=(X,Y)=>{const e=this.g[Y][X],i=Y*100+X;if(!e||done.has(i))return;if(e.k===7){return}if(e.k===9)return;done.add(i);this.g[Y][X]=null;ev.pop.push([X,Y,e]);if(e.k===8)chain.push([X,Y])};
    if(k==='b')bang(x,y,2.3);else if(k==='t'){ev.row=y;for(let r=Math.max(0,y-1);r<=y;r++)for(let c=0;c<this.n(r);c++)take(c,r)}else{let c=k;if(k==='r'){let b=0;for(const[A,B]of this.nb(x,y)){const e=this.g[B][A];if(e&&e.k<6){this.g[y][x]={id:0,k:e.k};const n=this.group(x,y,e.k).length;this.g[y][x]=null;if(n>b){b=n;c=e.k}}}if(c==='r')c=this.L.cols[0]}ev.as=c;this.g[y][x]={id:ev.id,k:c};const G=this.group(x,y,c);if(G.length>=3){for(const[A,B]of G){for(const[C,D]of this.nb(A,B)){const e=this.g[D][C];if(e&&e.k===6&&!ev.lit.some(l=>l[2]===e)){ev.lit.push([C,D,e]);e.k=c}else if(e&&e.k===8)chain.push([C,D])}}for(const[A,B]of G)take(A,B)}else if(t.hit&&this.at(...t.hit)?.k===8)chain.push(t.hit)}
    let n=0;while(chain.length&&n++<40){const[X,Y]=chain.shift();if(this.g[Y][X]?.k===8){done.add(Y*100+X);ev.pop.push([X,Y,this.g[Y][X]]);this.g[Y][X]=null}bang(X,Y,1.95)}
    for(const[X,Y]of this.loose()){ev.drop.push([X,Y,this.g[Y][X]]);this.g[Y][X]=null}const p=ev.pop.length,q=ev.drop.length;if(p){this.streak++;this.best=Math.max(this.best,this.streak);ev.pt=(p*10+q*q*4+q*20)*(1+Math.min(4,this.streak-1)*.25)|0;this.score+=ev.pt;this.meter+=p+q*1.4}else this.streak=0;ev.st=this.streak;if(dry)return ev;this.cur=this.nxt;this.nxt=this.pick();const left={};this.each(e=>{if(e.k<6)left[e.k]=1});if(typeof this.cur==='number'&&!left[this.cur]&&Object.keys(left).length)this.cur=this.pick();ev.need=this.need();return ev}
  full(){return this.meter>=26}
  charge(){if(!this.full())return null;this.meter=0;const k=['b','r','t'][this.sp++%3];this.nxt=this.cur;this.cur=k;return k}
  won(){return this.need()===0}
  clone(){const f=Object.create(Field.prototype);Object.assign(f,this);f.g=this.g.map(r=>r.map(e=>e?{...e}:null));return f}
  // 自動でねらう(手数決め用)
  aim(sx,sy,noise=.15,N=46){let b=0,bs=-9;for(let i=0;i<N;i++){const a=-1.32+2.64*i/(N-1),t=this.trace(a,sx,sy);if(!t.c)continue;const f=this.clone();f.r=()=>.5;const n0=this.need(),e=f.fire(a,sx,sy,1);if(!e)continue;const n1=f.need();let s=e.pop.length*1.0+e.drop.length*2.2+(n0-n1)*2.4+e.lit.length*2;if(!e.pop.length){const k=e.as;let m=0;for(const[X,Y]of this.nb(...e.c)){const q=this.g[Y][X];if(q&&q.k===k)m+=.6}s=m-.05*e.c[1]}s*=1+(this.r()-.5)*noise;if(s>bs){bs=s;b=a}}return b}
}
