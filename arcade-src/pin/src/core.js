// 台の形と玉の動き。描画から切り離してある。x:0〜10 右が打ち出し口、y:0〜20 上が奥
export const BR=.27,CX=4.55,mir=x=>2*CX-x,clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t;
const G=15.5,VM=33;
// 壁 [x1,y1,x2,y2,はね返り]
export const WALL=[[0,1.2,0,15,.35],[9.15,-1,9.15,15.2,.3],[10,-1,10,15,.3]];
const pair=(a,b,c,d,e=.3)=>{WALL.push([a,b,c,d,e],[mir(a),b,mir(c),d,e])};
pair(.92,3.95,.92,5.7);pair(.92,3.95,2.62,2.80);pair(0,1.75,0,1.2);        // 内道と外道の仕切り、フリッパーへの坂
WALL.push([0,1.2,0,-1,.3]);
pair(1.82,4.55,1.82,6.35);pair(1.82,4.55,2.72,3.92);                          // 三角の壁(はじく面は別)
export const SLING=[[1.82,6.35,2.72,3.92],[mir(1.82),6.35,mir(2.72),3.92]];
// 坂の入口の両脇。左の坂と右の坂
export const RAMP=[{x0:2.55,x1:3.65,y:10.3,path:[[3.1,10.3,0],[3.0,11.6,.5],[2.7,13.2,1.25],[2.0,14.6,1.6],[1.0,14.2,1.6],[.72,12.4,1.45],[.72,9.8,1.15],[.9,7.4,.75],[1.36,6.2,.25]]},{x0:mir(3.65),x1:mir(2.55),y:10.3,path:[]}];
RAMP[1].path=RAMP[0].path.map(([x,y,z])=>[mir(x),y,z]);
for(const r of RAMP){WALL.push([r.x0,r.y-.9,r.x0,r.y+1.7,.3],[r.x1,r.y-.9,r.x1,r.y+1.7,.3]);const d=r===RAMP[0];}
// 上の3つの道の柱
export const POST=[[2.95,16.9],[4.02,17.2],[5.08,17.2],[6.15,16.9]].map(([x,y])=>[x,y,.17]);for(const[x,y]of POST)WALL.push([x,y-.55,x,y+.35,.4]);
export const LANE=[[3.48,17.05],[4.55,17.2],[5.62,17.05]];
export const BUMP=[[3.15,14.55,.72],[5.95,14.55,.72],[4.55,12.65,.72]];
export const TGT=[[.12,8.2],[.12,9.0],[.12,9.8]].map(([x,y])=>({x,y,s:1})).concat([[mir(.12),8.2],[mir(.12),9.0]].map(([x,y])=>({x,y,s:-1}))); // 触手の的
export const HOLE=[mir(.62),11.9,.42],KR=[4.55,8.35,1.02],CH=[4.55,5.9];
export const GATE=[9.15,15.2,10,16.4];
export const FL=1.54,A0=-.50,A1=.52;
export class Table{
  constructor(o={}){this.o=o;this.t=0;this.ev=[];this.balls=[];this.fl=[{x:2.72,y:2.66,a:A0,w:0,s:1,on:0},{x:mir(2.72),y:2.66,a:A0,w:0,s:-1,on:0}];this.score=0;this.left=3;this.mult=1+(o.mult||0)*.1;this.x=1;this.save=0;this.kick=1+(o.kick||0);this.tide=[0,0,0];this.tg=TGT.map(()=>0);this.kr={up:0,hp:0,mx:5,n:0,z:0};this.lock=0;this.bc=[0,0,0];this.sc=[0,0];this.multi=0;this.combo=0;this.ct=0;this.chest=0;this.jack=0;this.bonus=0;this.st={bump:0,ramp:0,kra:0,multi:0,tide:0,tre:0};this.pw=0;this.over=false;this.nudT=0;this.newBall()}
  add(p,x,y,k){const v=Math.round(p*this.mult*this.x*(this.multi?2:1)/10)*10;this.score+=v;this.ev.push(['pt',v,x,y,k]);return v}
  newBall(l=1){const b={x:9.58,y:1.0,vx:0,vy:0,z:0,lane:1,r:null,id:Math.random(),sp:0};if(l){this.save=0;this.served=0}this.balls.push(b);this.ev.push(['ball',b]);return b}
  plunge(p){for(const b of this.balls)if(b.lane&&b.y<1.6&&Math.abs(b.vy)<2){b.vy=17.5+p*13.5;this.ev.push(['launch',p]);if(!this.served){this.served=1;this.save=10+(this.o.save||0)*2}}}
  nudge(d){if(this.t-this.nudT<1.1)return false;this.nudT=this.t;for(const b of this.balls)if(!b.r&&!b.lane){b.vx+=d*2.6+(Math.random()-.5);b.vy+=3.6}return true}
  step(dt){const n=Math.ceil(dt/(1/600)),h=dt/n;for(let i=0;i<n;i++)this.sub(h);for(const k in this.bc)this.bc[k]=Math.max(0,this.bc[k]-dt*6);this.sc=this.sc.map(v=>Math.max(0,v-dt*6));if(this.ct>0&&(this.ct-=dt)<=0)this.combo=0;if(this.save>0)this.save-=dt;const K=this.kr;K.z=lerp(K.z,K.up?1:0,1-Math.exp(-dt*5));K.hit=Math.max(0,(K.hit||0)-dt*4);
    if(this.hold){this.hold.t-=dt;if(this.hold.t<=0){const b=this.hold.b;b.x=HOLE[0]-.45;b.y=HOLE[1]-.2;b.vx=-13-Math.random()*2;b.vy=-1.5-Math.random()*3;b.held=0;b.no=.6;this.ev.push(['cannon',b]);this.hold=null}}
    if(this.q&&(this.q.t-=dt)<=0){this.q.n--;this.q.t=.55;const b=this.newBall(0);b.x=HOLE[0]-.45;b.y=HOLE[1]-.2;b.lane=0;b.no=.6;b.vx=-12-Math.random()*4;b.vy=2-Math.random()*5;this.ev.push(['cannon',b]);if(!this.q.n)this.q=null}}
  sub(h){this.t+=h;for(const f of this.fl){const w=f.on?25:-15,p=f.a;f.a=clamp(f.a+w*h,A0,A1);f.w=(f.a-p)/h}
    for(let i=this.balls.length;i--;){const b=this.balls[i];if(b.held)continue;if(b.no>0)b.no-=h;if(b.r){this.rail(b,h);continue}b.vy-=G*h;const s=Math.hypot(b.vx,b.vy);if(s>VM){b.vx*=VM/s;b.vy*=VM/s}b.vx*=1-.10*h;b.vy*=1-.10*h;const py=b.y;b.x+=b.vx*h;b.y+=b.vy*h;b.z=0;this.hit(b,py);if(!b.lane&&s<.9){b.st=(b.st||0)+h;if(b.st>3.5&&!this.fl.some(f=>f.on)){b.st=0;this.stk?.(b);b.vx+=(Math.random()-.5)*9;b.vy+=5+Math.random()*5}}else b.st=0;if(b.y<-.7){this.balls.splice(i,1);this.lost(b)}}
    for(let i=0;i<this.balls.length;i++)for(let j=i+1;j<this.balls.length;j++){const a=this.balls[i],b=this.balls[j];if(a.r||b.r||a.held||b.held)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<BR*2&&d>0){const nx=dx/d,ny=dy/d,o=(BR*2-d)/2;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o;const v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(v<0){a.vx+=v*nx*.95;a.vy+=v*ny*.95;b.vx-=v*nx*.95;b.vy-=v*ny*.95}}}}
  ref(b,nx,ny,o,e,s=0){b.x+=nx*o;b.y+=ny*o;const v=b.vx*nx+b.vy*ny;if(v<0){b.vx-=(1+e)*v*nx;b.vy-=(1+e)*v*ny;if(v<-2.5)this.ev.push(['wall',-v,b.x,b.y])}if(s){const q=b.vx*nx+b.vy*ny;if(q<s){b.vx+=nx*(s-q);b.vy+=ny*(s-q)}}return-v}
  seg(b,w,e,s,R=BR){const dx=w[2]-w[0],dy=w[3]-w[1],l=dx*dx+dy*dy,t=clamp(((b.x-w[0])*dx+(b.y-w[1])*dy)/l,0,1),x=w[0]+dx*t,y=w[1]+dy*t,ax=b.x-x,ay=b.y-y,d=Math.hypot(ax,ay);if(d>=R||d===0)return 0;return this.ref(b,ax/d,ay/d,R-d,e,s)+.001}
  hit(b,py){
    if(b.y>15){const dx=b.x-5,dy=b.y-15,d=Math.hypot(dx,dy);if(d>5-BR)this.ref(b,-dx/d,-dy/d,d-5+BR,b.lane?.0:.25)}
    if(b.lane&&b.x<8.6)b.lane=0;if(!b.lane)this.seg(b,GATE,.3);
    if(b.lane&&b.x>9.15&&b.y<1){b.y=1;if(b.vy<0){b.vy*=-.25;if(Math.abs(b.vy)<.6)b.vy=0;b.vx*=.5}}
    for(const w of WALL)this.seg(b,w,w[4]);
    SLING.forEach((w,i)=>{const v=this.seg(b,w,.4);if(v>2.2){const nx=(i?-1:1)*.938,ny=.347;b.vx+=nx*9.5;b.vy+=ny*9.5;this.sc[i]=1;this.add(50,b.x,b.y);this.ev.push(['sling',i])}});
    BUMP.forEach((p,i)=>{const dx=b.x-p[0],dy=b.y-p[1],d=Math.hypot(dx,dy),R=p[2]+BR;if(d<R){this.ref(b,dx/d,dy/d,R-d,.5,11.5);if(this.bc[i]<.75){this.bc[i]=1;this.st.bump++;this.add(150,b.x,b.y);this.ev.push(['bump',i])}}});
    const K=this.kr;if(K.up&&K.z>.4){const dx=b.x-KR[0],dy=b.y-KR[1],d=Math.hypot(dx,dy),R=KR[2]+BR;if(d<R){const v=this.ref(b,dx/d,dy/d,R-d,.55,7);if(v>3&&!(K.hit>.5)){K.hit=1;K.hp--;this.add(1500,b.x,b.y,'k');this.ev.push(['krhit',K.hp]);if(K.hp<=0){K.up=0;K.n++;this.st.kra++;K.mx=Math.min(12,5+K.n*2);this.add(20000+K.n*10000,b.x,b.y,'J');this.ev.push(['krdie',K.n]);this.tg.fill(0);this.save=Math.max(this.save,6)}}}}
    TGT.forEach((t,i)=>{if(Math.abs(b.y-t.y)<.40&&(t.s>0?b.x<t.x+BR+.12:b.x>t.x-BR-.12)&&b.vx*t.s<2){b.x=t.x+t.s*(BR+.13);const v=Math.abs(b.vx);b.vx=Math.abs(b.vx)*t.s*.55+t.s*1.2;if(v>1.2){this.ev.push(['tgt',i]);if(!this.tg[i]&&!K.up){this.tg[i]=1;this.add(500,b.x,b.y);if(this.tg.every(x=>x)){K.up=1;K.hp=K.mx;this.ev.push(['krup',K.n]);this.add(3000,4.55,8,'k')}}else this.add(100,b.x,b.y)}}});
    LANE.forEach((l,i)=>{if(Math.abs(b.x-l[0])<.42&&(py-l[1])*(b.y-l[1])<=0&&py!==b.y){if(!this.tide[i]){this.tide[i]=1;this.add(300,b.x,b.y);this.ev.push(['lane',i]);if(this.tide.every(x=>x)){this.tide.fill(0);this.x=Math.min(6,this.x+1);this.st.tide++;this.add(1000,b.x,b.y,'k');this.ev.push(['tide',this.x])}}}});
    // 回る舵輪: 左の道
    // 大砲の穴
    if(!this.hold&&!this.q&&!(b.no>0)&&Math.hypot(b.x-HOLE[0],b.y-HOLE[1])<HOLE[2]&&!b.lane&&Math.hypot(b.vx,b.vy)<26){b.held=1;b.x=HOLE[0];b.y=HOLE[1];b.vx=b.vy=0;this.add(800,b.x,b.y);if(!this.multi){this.lock++;this.ev.push(['lock',this.lock]);if(this.lock>=3){this.lock=0;this.multi=1;this.st.multi++;this.q={n:2,t:1.7};this.hold={b,t:1.1};this.save=16;this.ev.push(['multi']);return}}else{this.jack++;this.add(5000+this.jack*1000,b.x,b.y,'J');this.ev.push(['jack',this.jack])}this.hold={b,t:1.0}}
    // 坂
    if(b.vy>7.5&&!b.lane)RAMP.forEach((r,i)=>{if(b.x>r.x0&&b.x<r.x1&&py<r.y&&b.y>=r.y){b.r={i,s:0,v:Math.min(17,Math.hypot(b.vx,b.vy)*.92),L:this.len(i)};this.ev.push(['rin',i])}});
    // フリッパー
    for(const f of this.fl){const c=Math.cos(f.a)*f.s,s=Math.sin(f.a),dx=b.x-f.x,dy=b.y-f.y,t=clamp(dx*c+dy*s,0,FL),R=BR+lerp(.25,.155,t/FL),x=f.x+c*t,y=f.y+s*t,ax=b.x-x,ay=b.y-y,d=Math.hypot(ax,ay);if(d<R&&d>0){const nx=ax/d,ny=ay/d,o=R-d;b.x+=nx*o;b.y+=ny*o;const wx=-s*t*f.w*f.s*f.s,wy=c*t*f.w*f.s;const vx=f.s>0?-s*t*f.w:s*t*f.w*-1*-1,rx=f.s>0?-s*t*f.w:s*t*f.w,ry=Math.cos(f.a)*t*f.w,v=(b.vx-rx)*nx+(b.vy-ry)*ny;if(v<0){const e=Math.abs(f.w)>1?.28:.12;b.vx-=(1+e)*v*nx;b.vy-=(1+e)*v*ny;if(-v>4)this.ev.push(['flip',-v,b.x,b.y])}}}
    // 左の外道のはじき返し
    if(b.x<.85&&b.y<2.6&&b.vy<0&&this.kick>0&&!b.lane){this.kick--;b.vy=24;b.vx=.3;b.x=.45;this.ev.push(['kick'])}
  }
  len(i){const P=RAMP[i].path;let l=0;for(let k=1;k<P.length;k++)l+=Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1],P[k][2]-P[k-1][2]);return l}
  pos(i,s){const P=RAMP[i].path;for(let k=1;k<P.length;k++){const a=P[k-1],b=P[k],l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);if(s<=l||k===P.length-1){const u=clamp(s/l,0,1),e=P[k+1]||b,z=P[k-2]||a,cr=j=>{const p0=z[j],p1=a[j],p2=b[j],p3=e[j];return .5*(2*p1+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u*u*u)};return[cr(0),cr(1),cr(2)]}s-=l}}
  rail(b,h){const r=b.r,[,y0,z0]=this.pos(r.i,r.s),q=this.pos(r.i,Math.max(0,r.s+.02)),sl=(q[1]-y0)/.02*G*.55+(q[2]-z0)/.02*7;r.v-=sl*h*.6;r.v*=1-.05*h;if(r.s>3.6)r.v=Math.max(r.v,5);r.s+=r.v*h;if(r.s<=0){b.r=null;b.y=RAMP[r.i].y-.02;b.vy=-4;b.vx=0;b.z=0;return}if(r.s>=r.L){const P=RAMP[r.i].path.at(-1);b.r=null;b.x=P[0];b.y=P[1];b.vx=0;b.vy=-5;b.z=0;this.combo++;this.ct=6;this.st.ramp++;const v=this.add(1200*Math.min(8,this.combo),b.x,b.y+1,this.combo>1?'k':'');this.ev.push(['ramp',this.combo,r.i]);this.chest++;if(this.chest>=5){this.chest=0;this.st.tre++;this.add(8000,4.55,6,'J');this.ev.push(['chest'])}return}const p=this.pos(r.i,r.s);b.vx=(p[0]-b.x)/h;b.vy=(p[1]-b.y)/h;b.x=p[0];b.y=p[1];b.z=p[2];const s=Math.hypot(b.vx,b.vy);if(s>30){b.vx*=30/s;b.vy*=30/s}}
  lost(b){if(this.save>0){const n=this.newBall(0);n.y=1;n.vy=0;n.auto=1;this.ev.push(['saved']);this.save=Math.max(this.save,2);setTimeout?.(()=>{},0);n.vy=27;return}if(this.balls.length){if(this.balls.length===1&&this.multi&&!this.q){this.multi=0;this.jack=0;this.ev.push(['mend'])}return}if(this.q)return;this.multi=0;this.left--;this.ev.push(['drain',this.left]);this.x=1;this.lock=0;if(this.left<=0){this.over=true;this.ev.push(['over'])}else{this.kick=Math.max(this.kick,1);this.newBall()}}
}
// 自動で打つ相手(調整用)。sk:うまさ
export const bot=(T,sk,m)=>{for(const b of T.balls)if(b.lane&&b.y<1.2&&Math.abs(b.vy)<1){m.w=(m.w||0)+1;if(m.w>20){T.plunge(.55+Math.random()*.4);m.w=0}}T.fl.forEach((f,i)=>{let on=0;for(const b of T.balls){if(b.r||b.held)continue;const dx=(b.x-f.x)*f.s,dy=b.y-f.y;const lo=.25+(1-sk)*.5*m['e'+i],hi=1.75;if(dx>lo&&dx<hi&&dy<.62+b.vy*-.018&&dy>-.95&&b.vy<3)on=1}if(on&&!m['o'+i])m['e'+i]=Math.random();if(on)m['h'+i]=.10;m['h'+i]=(m['h'+i]||0)-1/60;m['o'+i]=on;f.on=m['h'+i]>0?1:0})};
