// 灯台の光で船をひく。絵とは切りはなしてある
import {RG,LH} from './bays.js';
const {min,max,hypot,sin,cos,atan2,PI,abs,random}=Math,cl=(v,a,b)=>v<a?a:v>b?b:v,wr=a=>atan2(sin(a),cos(a)),rn=(a,b)=>a+(b-a)*random();
// v速さ tr曲がりやすさ p点 hp岩に当たれる回数 r大きさ
export const EN={knarr:{n:'荷船',v:.55,tr:1.25,p:10,hp:1,r:.50},skiff:{n:'小舟',v:.84,tr:2.1,p:15,hp:1,r:.36},karve:{n:'王の船',v:.44,tr:.85,p:30,hp:1,r:.55},
  long:{n:'海賊船',v:.52,tr:1.35,p:12,hp:1,r:.55,foe:1},iron:{n:'鉄張りの船',v:.46,tr:1.0,p:25,hp:2,r:.58,foe:1},ghost:{n:'幽霊船',v:.62,tr:1.6,p:30,hp:1,r:.52,foe:1,gh:1},drake:{n:'竜頭の大船',v:.27,tr:.75,p:120,hp:3,r:.95,foe:1,boss:1},serp:{n:'大海蛇',v:.74,tr:1.5,p:80,hp:3,r:.6,foe:1,eat:1}};
export const HX=9.1,WT=y=>5.15+.35*sin(y*1.3); // 港の線
export const coast=(x,y)=>{const s=y<0?-1:1,w=x>6.4?5.0-1.75*cl((x-6.4)/3.2,0,1):5.05+.55*sin(x*.55+s*1.4)+.35*sin(x*1.27+s*4.1);return w-abs(y)}; // 正:水
export const upv=(k,u)=>({r:1.65+.07*(u.wide||0),sp:7.5+.55*(u.fast||0),life:5+((u.life||0)>=3?1:0)+((u.life||0)>=7?1:0),mem:2.6+.12*(u.mem||0),au:6+.4*(u.aur||0),val:1+.06*(u.val||0)})[k];
export class Game{
  constructor(L,up={},R=random){this.L=L;this.up=up;this.R=R;this.F=[];this.ev=[];this.t=0;this.nx=1.2;this.id=1;this.life=this.max=upv('life',up);this.score=0;this.in=0;this.kill=0;this.ch=0;this.ct=0;this.best=0;this.sink=0;this.end='';this.bm={x:4,y:0,tx:4,ty:0,on:1};this.r=upv('r',up);this.au=0;this.ag=0;this.wv=0;this.out=0;
    this.K=L.rocks.map(([x,y,s])=>({x,y,r:.62*s+.12,s}));this.I=[];for(let i=0;i<L.ice;i++)this.I.push({x:rn(-9,4),y:rn(-3.6,3.6),vx:rn(.05,.14),vy:rn(-.06,.06),r:rn(.42,.62),a:rn(0,6)});this.W=L.whirl?{x:-3.4,y:L.id%2?2.3:-1.6,r:1.45}:null;if(L.serp)this.st=9;this.bs=L.boss?14:0}
  get h(){return this.L.end?min(1,this.t/240):0}
  spawn(k,x,y,th){const D=EN[k],s={id:this.id++,k,x:x??-13.2,y:y??rn(-3.9,3.9),th:th??0,v:D.v,hp:D.hp,foe:!!D.foe,lit:0,t:0,wob:rn(0,6),hit:0,seen:0};if(th===undefined)s.th=rn(-.18,.18)-s.y*.03;this.F.push(s);this.ev.push(['in',s]);return s}
  pick(w){let t=0;for(const k in w)t+=w[k];let r=this.R()*t;for(const k in w){r-=w[k];if(r<0)return k}return Object.keys(w)[0]}
  step(dt){if(this.end)return;this.t+=dt;const L=this.L,B=this.bm;
    // 光は指を追いかける
    {const dx=B.tx-B.x,dy=B.ty-B.y,l=hypot(dx,dy),m=upv('sp',this.up)*dt;if(l>m){B.x+=dx/l*m;B.y+=dy/l*m}else{B.x=B.tx;B.y=B.ty}}
    if(this.au>0)this.au-=dt;const slow=this.au>0?.38:1;if(this.ct>0){this.ct-=dt;if(this.ct<=0)this.ch=0}
    // 船が来る
    this.nx-=dt;if(this.nx<=0&&this.F.length<(L.end?9:8)){const gap=L.end?max(2.2,5.6-this.t*.011):L.gap;this.nx=gap*rn(.8,1.25)*(this.F.some(s=>EN[s.k].boss)?1.6:1);const nf=this.F.filter(s=>s.foe).length,foe=L.end?min(.45,.10+this.t*.0016):L.foe,fo=L.end?{long:3,...(this.t>60?{iron:1.4}:{}),...(this.t>110?{ghost:1.4}:{})}:L.fo,fr=L.end?{knarr:5,skiff:min(4,this.t/30),karve:this.t>50?2:0}:L.fr;let k=this.R()<foe&&nf<4&&Object.keys(fo).length?this.pick(fo):this.pick(fr);let y,g=0;do y=rn(-3.9,3.9);while(this.F.some(s=>s.x<-9.5&&abs(s.y-y)<1.5)&&g++<12);this.spawn(k,-13.2,y)}
    if(this.st>0){this.st-=dt;if(this.st<=0){this.spawn('serp',-12.5,rn(-3,3));this.ev.push(['boss','serp'])}}if(this.bs>0){this.bs-=dt;if(this.bs<=0){this.spawn('drake',-13.4,rn(-2,2),0);this.ev.push(['boss','drake'])}}
    if(L.end&&this.t>95+this.wv*70){this.wv++;const k=this.wv%2?'drake':'serp';this.spawn(k,-13.4,rn(-2,2),0);this.ev.push(['boss',k])}
    for(const c of this.I){c.x+=c.vx*dt;c.y+=c.vy*dt;c.a+=dt*.05;if(coast(c.x,c.y)<1||abs(c.y)>4.2)c.vy=-Math.sign(c.y)*abs(c.vy);if(c.x>6){c.x=-12;c.y=rn(-3.4,3.4)}}
    for(const s of this.F){const D=EN[s.k];s.t+=dt;if(s.hit>0)s.hit-=dt;const bx=B.x-s.x,by=B.y-s.y,bd=hypot(bx,by);s.lit=bd<this.r+D.r*.35?1:0;if(s.lit)s.seen=min(1,s.seen+dt*5);else s.seen=max(this.au>0?.9:0,s.seen-dt*.7);let ta=s.th,tr=D.tr,v=D.v*(L.end?1+.25*this.h:1+min(.08,L.id*.003));
      if(s.lit){if(bd>.32)ta=atan2(by,bx);else v*=.35;tr*=1.55;v*=bd>.9?1.18:1;s.aw=upv('mem',this.up);if(!s.foe){const a=this.avoid(s,1.15);if(a)ta=wr(ta+a*.75)}}
      else if(D.eat){const p=this.F.filter(q=>q!==s&&!q.foe).sort((a,b)=>hypot(a.x-s.x,a.y-s.y)-hypot(b.x-s.x,b.y-s.y))[0];if(p&&hypot(p.x-s.x,p.y-s.y)<5)ta=atan2(p.y-s.y,p.x-s.x);else ta=s.th+sin(s.t*.8)*.8;tr*=.7}
      else if(s.foe){ta=atan2(-s.y*.75,HX+1-s.x);const a=this.avoid(s,1.9);if(a)ta=wr(s.th+a)}
      else if(s.aw>0){s.aw-=dt;ta=atan2(-s.y*.5,HX+1-s.x);const a=this.avoid(s,1.7);if(a)ta=wr(s.th+a*.8)}
      else{ta=s.th+.10*sin(s.t*.5+s.wob);const c=coast(s.x,s.y);if(c<1.15)ta=s.y>0?-.5:.5;if(s.x>5.4)ta=atan2(-s.y,HX+1-s.x)}
      s.th=wr(s.th+cl(wr(ta-s.th)*2.4,-tr,tr)*dt);if(this.W){const w=this.W,dx=w.x-s.x,dy=w.y-s.y,l=hypot(dx,dy);if(l<w.r*1.5){const k=(1-l/(w.r*1.5))*.62;s.x+=(dx/l*.55-dy/l*.85)*k*dt;s.y+=(dy/l*.55+dx/l*.85)*k*dt;if(l<.34&&!D.boss){this.lose(s,'whirl');continue}}}
      s.x+=cos(s.th)*v*slow*dt;s.y+=sin(s.th)*v*slow*dt;
      if(s.x<-14.2||s.x<-12.6&&cos(s.th)<0){if(s.x<-14.2){s.gone=1;continue}}
      if(s.x>HX-.35&&abs(s.y)<2.7){if(D.eat){s.th=PI+rn(-.4,.4);s.x-=.3;continue}this.dock(s);continue}
      const c=coast(s.x,s.y);if(c<.18+D.r*.25){this.crash(s,s.x,s.y+(s.y>0?.3:-.3));continue}
      if(hypot(s.x-LH[0],s.y-LH[1])<1.05+D.r*.4){this.crash(s,LH[0],LH[1]);continue}
      for(const k of this.K)if(hypot(k.x-s.x,k.y-s.y)<k.r+D.r*.42){this.crash(s,k.x,k.y);break}if(s.gone)continue;
      for(const k of this.I)if(hypot(k.x-s.x,k.y-s.y)<k.r+D.r*.40){this.crash(s,k.x,k.y,k);break}}
    // 船どうし
    const A=this.F;for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],b=A[j];if(a.gone||b.gone)continue;const da=EN[a.k],db=EN[b.k],l=hypot(a.x-b.x,a.y-b.y);if(l<(da.r+db.r)*.62){if(da.eat||db.eat){const v=da.eat?b:a;if(EN[v.k].eat)continue;this.ev.push(['eat',v]);this.lose(v,'eat')}else if(a.foe!==b.foe){const f=a.foe?b:a,e=a.foe?a:b;this.lose(f,'ram');this.crash(e,f.x,f.y)}else if(a.foe){this.crash(a,b.x,b.y);this.crash(b,a.x,a.y)}else{const n=atan2(b.y-a.y,b.x-a.x),o=((da.r+db.r)*.62-l)*.5;a.x-=cos(n)*o;a.y-=sin(n)*o;b.x+=cos(n)*o;b.y+=sin(n)*o;a.th=wr(a.th-.9*dt*Math.sign(wr(n-a.th)||1));b.th=wr(b.th+.9*dt)}}}
    this.F=this.F.filter(s=>!s.gone);
    if(this.life<=0){this.end='lose';this.ev.push(['lose'])}else if(L.goal&&this.in>=L.goal&&!this.F.some(s=>EN[s.k].boss)&&!(this.bs>0)){this.end='win';this.ev.push(['win'])}}
  avoid(s,d){let o=0;for(const k of[...this.K,...this.I,...(this.W?[this.W]:[])]){const dx=k.x-s.x,dy=k.y-s.y,l=hypot(dx,dy);if(l>d+k.r)continue;const a=wr(atan2(dy,dx)-s.th);if(abs(a)<1.0)o+=(a>0?-1:1)*(1.2-l/(d+k.r)*.6)}const l=hypot(LH[0]-s.x,LH[1]-s.y);if(l<2.8){const a=wr(atan2(LH[1]-s.y,LH[0]-s.x)-s.th);if(abs(a)<1.1)o+=a>0?-1:1}if(coast(s.x,s.y)<1.3)o+=(s.y>0?-1:1)*.9;return o}
  add(p,x,y,t){const v=Math.round(p*upv('val',this.up));this.score+=v;this.ev.push(['pt',v,x,y,t])}
  dock(s){s.gone=1;const D=EN[s.k];if(s.foe){const n=D.boss?2:1;this.life-=n;this.ch=0;this.ev.push(['raid',s])}else{this.in++;this.ch++;this.ct=9;this.best=max(this.best,this.ch);const m=min(5,this.ch);this.add(D.p*m,s.x,s.y,m);this.ag=min(1,this.ag+.17);this.ev.push(['dock',s,m])}}
  crash(s,x,y,ice){if(s.gone||s.hit>0)return;const D=EN[s.k];s.hp--;if(s.hp>0){s.hit=1.3;const a=atan2(s.y-y,s.x-x);s.x+=cos(a)*.35;s.y+=sin(a)*.35;s.th=wr(a+rn(-.5,.5));this.ev.push(['bump',s,x,y]);if(ice){ice.x=-12.5}return}this.lose(s,'rock',x,y);if(ice){ice.x=-12.5;this.ev.push(['icebr',x,y])}}
  lose(s,w){if(s.gone)return;s.gone=1;const D=EN[s.k];this.ev.push(['sink',s,w]);if(s.foe){this.kill++;this.add(D.p,s.x,s.y);this.ag=min(1,this.ag+.10)}else{this.life--;this.sink++;this.ch=0}}
  aurora(){if(this.ag<1||this.au>0)return false;this.ag=0;this.au=upv('au',this.up);this.ev.push(['aur']);return true}
}
// 計算だけの遊び手(むずかしさを見る)
export function bot(L,up,skill,seed){const g=new Game(L,up);let T=null,cd=0,A=0;const dt=1/30;while(!g.end&&g.t<600){cd-=dt;const risk=s=>{const D=EN[s.k];if(D.eat)return s.x>-2?3:0;if(s.foe)return max(0,(s.x+4)/3);if(s.aw>1.1&&s.x>-12)return .1;let m=0;for(const k of[...g.K,...g.I,{x:LH[0],y:LH[1],r:1}]){const dx=k.x-s.x,dy=k.y-s.y,l=hypot(dx,dy),a=wr(atan2(dy,dx)-s.th);if(cos(a)>0&&abs(sin(a))*l<k.r+.7)m=max(m,5/(l+.3))}if(coast(s.x,s.y)<1)m=max(m,2.5);return m+(s.x+13)*.02};
    if(cd<=0){cd=.25+(1-skill)*.9;let b=null,q=.4;for(const s of g.F){const r=risk(s)+(s===T?.6:0);if(r>q){q=r;b=s}}T=b;if(g.ag>=1&&g.F.length>4)g.aurora()}
    if(T&&!T.gone){let tx,ty;if(T.foe){const k=[...g.K].sort((a,b)=>hypot(a.x-T.x,a.y-T.y)-hypot(b.x-T.x,b.y-T.y))[0];const a=atan2(k.y-T.y,k.x-T.x);tx=T.x+cos(a)*1.1;ty=T.y+sin(a)*1.1}else{let a=atan2(-T.y*.6,HX+1-T.x);for(let q=0;q<9;q++){const e=a+(q%2?1:-1)*Math.ceil(q/2)*.28,ok=[...g.K,...g.I,{x:LH[0],y:LH[1],r:1}].every(k=>{const dx=k.x-T.x,dy=k.y-T.y,l=hypot(dx,dy),z=wr(atan2(dy,dx)-e);return l>3.2||cos(z)<0||abs(sin(z))*l>k.r+.62})&&coast(T.x+cos(e)*1.6,T.y+sin(e)*1.6)>.7;if(ok){a=e;break}}tx=T.x+cos(a)*1.2;ty=T.y+sin(a)*1.2}g.bm.tx=tx+rn(-1,1)*(1-skill)*.6;g.bm.ty=ty+rn(-1,1)*(1-skill)*.6}g.ev.length=0;g.step(dt)}return g}
