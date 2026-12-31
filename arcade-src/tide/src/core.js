// 釣りの決まりごと。絵とは切りはなしてある
import {FISH,SPOT} from './levels.js';
const {min,max,random,abs,hypot,sin,PI}=Math,rn=(a,b)=>a+(b-a)*random(),cl=(v,a,b)=>v<a?a:v>b?b:v;
export const stat=u=>({pw:1.55*1.31**u.rod,lim:1+.07*u.line,reel:1.25*1.09**u.reel,bait:1+.22*u.bait,rare:.07*u.bait,range:.62+.045*u.rod});
export function pickFish(sp,tm,S){let t=0;const L=[];FISH.forEach((f,i)=>{if(!f.sp.includes(sp))return;let w=f.tm[tm]*[0,10,5,2.1,.75,.30][f.ra];if(f.ra>2)w*=1+S.rare*(f.ra-1);t+=w;L.push([i,w])});let r=random()*t;for(const[i,w]of L){r-=w;if(r<0)return i}return L[0][0]}
export const mkFish=i=>{const f=FISH[i],q=random()**2.1,cm=+(f.lo+(f.hi-f.lo)*cl(q+.04*random(),0,1)).toFixed(1);return{i,cm,q:(cm-f.lo)/(f.hi-f.lo),st:f.st*(.62+.76*(cm-f.lo)/(f.hi-f.lo))}};
// 水の中の影。x:-1〜1 d:0手前〜1奥
export class Water{
  constructor(sp,S){this.sp=sp;this.S=S;this.tm=0;this.F=[];for(let i=0;i<7;i++)this.F.push(this.mk(1))}
  mk(a){const f=mkFish(pickFish(this.sp,this.tm,this.S)),s=random()<.5?-1:1;return{f,x:a?rn(-1,1):-s*1.35,d:rn(.10,.98),v:rn(.035,.085),v0:rn(.035,.085),th:(s>0?0:PI)+rn(-.5,.5),tn:0,gl:0,p:rn(0,6),a:a?1:0,st:'swim',ch:rn(0,4),len:.05+min(.24,f.cm/900)}}
  // 尾をふって進み、すべり、ゆるく曲がる。y軸は画面の下向き(手前)
  step(dt){for(const q of this.F){const w=q.st;q.p+=dt*(2.2+q.v*62);if(q.a<1&&w!=='flee')q.a=min(1,q.a+dt*.8);if(w==='on'||w==='come')continue;
    if(w==='swim'){q.ch-=dt;if(q.ch<0){q.gl=q.gl?0:1;q.ch=q.gl?rn(.7,2):rn(.8,2.2);if(!q.gl)q.tn=rn(-1,1)*.9;if(random()<.12)q.tn=(random()<.5?-1:1)*2.2}
      const t=q.gl?q.v0*.45:q.v0*1.5;q.v+=(t-q.v)*min(1,dt*(q.gl?.9:3));let tn=q.tn*(q.gl?.3:1);
      if(q.d>.96||q.d<.09){const g=q.d>.5?PI/2:-PI/2,e=Math.atan2(sin(g-q.th),Math.cos(g-q.th));tn+=e*1.6}
      q.th+=tn*dt;q.x+=Math.cos(q.th)*q.v*dt;q.d=cl(q.d-sin(q.th)*q.v*.75*dt,.05,1.02);if(q.x<-1.5||q.x>1.5)Object.assign(q,this.mk(0))}
    else if(w==='flee'){q.v+=(.62-q.v)*min(1,dt*7);q.x+=Math.cos(q.th)*q.v*dt;q.d=cl(q.d-sin(q.th)*q.v*.8*dt,.02,1.1);q.a-=dt*1.0;if(q.a<=0)Object.assign(q,this.mk(0))}}}
  // うきに寄る魚を選ぶ
  lure(b){let m=null,D=9;for(const q of this.F){if(q.st!=='swim')continue;const l=hypot((q.x-b.x)*.8,(q.d-b.d)*1.1);if(l<D){D=l;m=q}}return D<.30*(.8+this.S.bait*.3)?m:null}
  scare(b,r=.35){for(const q of this.F)if(hypot(q.x-b.x,q.d-b.d)<r&&q.st!=='on'){q.st='flee';q.th=Math.atan2(-(q.d-b.d),q.x-b.x)+rn(-.4,.4);q.v=.3}}
}
// 引き合い
export class Fight{
  constructor(f,S,dist){this.f=f;this.S=S;this.D=dist;this.D0=dist;this.T=.35;this.sta=1;this.run=0;this.nx=rn(.8,1.8);this.x=0;this.vx=rn(-1,1);this.t=0;this.hi=0;this.lo=0;this.res='';this.ev=[];this.R=f.st/S.pw}
  step(dt,hold){if(this.res)return;this.t+=dt;const S=this.S,R=min(3.4,this.R);if(this.run>0){this.run-=dt;if(this.run<=0)this.nx=rn(1.2,2.8)*(1+(1-this.sta)*1.6)/(.8+R*.25)}else{this.nx-=dt;if(this.nx<.4&&!this.pre){this.pre=1;this.ev.push('pre')}if(this.nx<=0){this.run=rn(.7,1.5)*(.65+.35*this.sta)*(.8+R*.22);this.vx=(random()<.5?-1:1)*rn(.5,1.2);this.pre=0;this.ev.push('run')}}
    const r=this.run>0;if(hold)this.T+=(r?.8+R*.95:.20+R*.30)*(.50+.50*this.sta)*dt/S.lim*(this.T>.8?.9:1)-(r?0:max(0,.55-R*.5)*dt*.7*(this.T>.55?1:0));else this.T-=(.80+.2*(1-R/4))*dt*(r?.40:1);this.T=max(0,this.T);
    if(hold)this.D-=S.reel*(r?.22:1)*(1.25-.35*min(1,R/2))*dt*(1+.5*(1-this.sta));else this.D+=(r?.9+R*.35:.10)*this.sta*dt;this.D=min(this.D0*1.6,this.D);this.sta=max(.12,this.sta-dt*(.016+.085*min(1,this.T))*(1.5/(.6+R*.55)));
    this.x+=(this.vx*(r?.5:.14)-this.x*.25)*dt;if(abs(this.x)>.8)this.vx=-this.vx;if(this.T>1){this.hi+=dt;if(this.hi>.32)this.res='cut'}else this.hi=max(0,this.hi-dt*2);if(this.T<.03){this.lo+=dt;if(this.lo>2.4)this.res='off'}else this.lo=0;if(this.D<=0)this.res='got'}
}
