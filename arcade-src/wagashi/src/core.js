// 箱の中の和菓子。長さは箱の幅を5とする
import RAPIER from '@dimforge/rapier2d-compat';
export const RD=[.18,.25,.34,.42,.52,.64,.76,.92,1.05,1.24,1.44],BW=5,BH=6.3,LINE=5.55,PT=[1,3,6,10,15,21,28,36,45,55,66];
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const ready=()=>RAPIER.init();
export class Box{
  constructor(seed=Math.random()*1e9|0,kinds=5){this.w=new RAPIER.World({x:0,y:-24});this.w.timestep=1/120;this.w.numSolverIterations=6;this.R=rng(seed);this.k=kinds;this.B=new Map();this.id=1;this.ev=[];this.t=0;this.score=0;this.drops=0;this.max=0;this.chain=0;this.ct=0;this.made=Array(11).fill(0);this.over=false;const f=this.w.createRigidBody(RAPIER.RigidBodyDesc.fixed()),W=(x,y,hx,hy)=>this.w.createCollider(RAPIER.ColliderDesc.cuboid(hx,hy).setTranslation(x,y).setFriction(.35).setRestitution(.05),f);W(BW/2,-.5,BW,.5);W(-.5,6,.5,8);W(BW+.5,6,.5,8);this.q=[this.pick(),this.pick(),this.pick()];this.cd=0;this.dan=0;this.h2=new Map()}
  pick(){const r=this.R(),w=this.drops<6?[.5,.35,.15,0,0]:[.27,.25,.21,.16,.11];let u=0;for(let i=0;i<this.k;i++){u+=w[i];if(r<u)return i}return 0}
  add(l,x,y,vx=0,vy=0,a=0){const r=RD[l],b=this.w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x,y).setRotation(a).setLinvel(vx,vy).setAngularDamping(.6).setLinearDamping(.08).setCcdEnabled(true)),c=this.w.createCollider(RAPIER.ColliderDesc.ball(r).setDensity(1.1-l*.045).setFriction(.32).setRestitution(.10),b),o={l,b,c,id:this.id++,t:0,hi:0,s:0,x,y,a};this.B.set(c.handle,o);return o}
  get can(){return this.cd<=0&&!this.over}
  drop(x){if(!this.can)return null;const l=this.q.shift();this.q.push(this.pick());this.drops++;const r=RD[l],o=this.add(l,Math.max(r+.01,Math.min(BW-r-.01,x+(this.R()-.5)*.004)),BH+.15,0,-2.2);this.cd=.46;this.chain=0;return o}
  rem(o){if(!this.B.has(o.c.handle))return;this.B.delete(o.c.handle);this.w.removeRigidBody(o.b)}
  step(){const dt=1/120;this.t+=dt;this.cd-=dt;if(this.ct>0){this.ct-=dt;if(this.ct<=0)this.chain=0}this.w.step();const P=[];for(const o of this.B.values()){o.t+=dt;const p=o.b.translation();o.x=p.x;o.y=p.y;o.a=o.b.rotation();o.s=Math.min(1,o.s+dt*7);if(o.l<=10)this.w.contactPairsWith(o.c,c=>{const q=this.B.get(c.handle);if(q&&q.l===o.l&&q.id>o.id){const u=q.b.translation(),d=Math.hypot(u.x-p.x,u.y-p.y);if(d<RD[o.l]*2+.02)P.push([o,q])}})}
    for(const[a,b]of P){if(!this.B.has(a.c.handle)||!this.B.has(b.c.handle)||a.dead||b.dead)continue;a.dead=b.dead=1;const l=a.l,x=(a.x+b.x)/2,y=(a.y+b.y)/2,va=a.b.linvel(),vb=b.b.linvel();this.rem(a);this.rem(b);this.chain++;this.ct=1.1;const n=l+1,v=PT[l]*Math.min(5,this.chain);this.score+=v;if(n<11){const r=RD[n],o=this.add(n,Math.max(r,Math.min(BW-r,x)),Math.max(r,y),(va.x+vb.x)/3,(va.y+vb.y)/3+1.2);o.s=.55;this.made[n]++;this.max=Math.max(this.max,n);
        for(const q of this.B.values()){if(q===o)continue;const dx=q.x-x,dy=q.y-y,d=Math.hypot(dx,dy);if(d<r+RD[q.l]+.25&&d>.01){const k=.9*q.b.mass();q.b.applyImpulse({x:dx/d*k,y:dy/d*k},true)}}}else this.score+=300;this.ev.push(['m',l,x,y,v,this.chain])}
    let dg=0;for(const o of this.B.values()){const top=o.y+RD[o.l];if(o.t>1&&top>LINE){o.hi+=dt;dg=Math.max(dg,o.hi)}else o.hi=Math.max(0,o.hi-dt*2)}this.dan=dg;if(dg>2.2&&!this.over){this.over=true;this.ev.push(['over'])}}
  top(){let t=0;for(const o of this.B.values())if(o.t>.6)t=Math.max(t,o.y+RD[o.l]);return t}
  shake(){for(const o of this.B.values()){const m=o.b.mass();o.b.applyImpulse({x:(Math.random()-.5)*7*m,y:(3+Math.random()*5)*m},true);o.b.applyTorqueImpulse((Math.random()-.5)*m*RD[o.l]*3,true)}}
  free(){this.w.free()}
}
// 練習相手: 落とす場所を選ぶ
export function bot(b,skill=1){const l=b.q[0],r=RD[l],T=[...b.B.values()],hit=x=>{let y=r,o=null;for(const q of T){const dx=q.x-x,s=r+RD[q.l];if(Math.abs(dx)<s){const Y=q.y+Math.sqrt(s*s-dx*dx);if(Y>y){y=Y;o=q}}}return[y,o]};let best=-1e9,bx=BW/2;for(let i=0;i<=40;i++){const x=r+(BW-2*r)*i/40,[y,o]=hit(x);let s=-y*1.1+Math.random()*(2-skill)*1.2;if(o&&o.l===l)s+=6;else if(o){const dl=o.l-l;s+=dl===1?1.6:dl<0?-1.2-dl*-.3:0}s-=x/BW*(l<3?-.8:.8)*.7;if(s>best){best=s;bx=x}}return bx}
