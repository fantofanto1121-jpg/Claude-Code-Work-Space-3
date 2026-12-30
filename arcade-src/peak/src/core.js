// 地形と車の物理。長さはm、上が+y
import {ST,CARS} from './levels.js';
const {sin,cos,abs,min,max,PI,hypot,sqrt,floor}=Math;
export const DX=.4,X0=-24,G=9.8,DT=1/480;
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cl=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export class Land{
  constructor(si){const S=this.S=ST[si];this.si=si;this.h=[];this.R=rng(S.seed);this.ph=[0,1,2,3,4,5].map(()=>this.R()*6.28);this.ft=[];this.fx=60;this.items=[];this.ix=22;this.br=[];this.cn=0;this.lastFuel=0;this.po=0;this.grow(260)}
  // 起伏の素。先へ行くほど大きくうねる
  raw(x){const S=this.S,k=ss(6,S.ramp,x),A=S.a0+(S.a1-S.a0)*k,p=this.ph,m=.75+.25*sin(x*.011+p[5]);let y=A*m*(sin(x*.115+p[0]+1.4*sin(x*.021+p[3]))*1+sin(x*.23+p[1])*.42+sin(x*.052+p[2])*1.5)+A*S.rough*(sin(x*.62+p[3])*.13+sin(x*1.13+p[4])*.055)+S.up*x*k;for(const f of this.ft){const u=x-f.x;if(u<-40||u>f.w+40)continue;
      if(f.t==='j')y+=f.h*(u<0?0:u<f.w*.62?ss(0,f.w*.62,u):1-ss(f.w*.62,f.w,u));else if(f.t==='s')y+=f.h*sin(cl(u/f.w,0,1)*PI*2*f.n)*sin(cl(u/f.w,0,1)*PI);else if(f.t==='v')y-=f.h*sin(cl(u/f.w,0,1)*PI)**2}return y*ss(2,26,x)}
  grow(X){while(this.fx<X+60){const S=this.S,R=this.R,k=ss(0,S.ramp*1.2,this.fx),q=R();let f;if(q<S.f[0])f={t:'j',w:9+R()*5,h:(1.2+R()*1.5)*(.55+.6*k)*S.jump};else if(q<S.f[0]+S.f[1])f={t:'s',w:22+R()*14,n:3+floor(R()*3),h:(.42+R()*.35)*(.6+.6*k)};else f={t:'v',w:20+R()*12,h:(2+R()*2.4)*(.5+.7*k)};f.x=this.fx;this.ft.push(f);this.fx+=f.w+22+R()*(46-18*k)}
    const i0=this.h.length,n=floor((X-X0)/DX);const L=this.S.lim;for(let i=i0;i<=n;i++){const x=X0+i*DX;let y=x<-9?(-9-x)*2.2:this.raw(x);if(i&&x>-8){const p=this.h[i-1],d=L*DX;y=cl(y,p-d*1.2,p+d*.82);/* 角を丸める */if(i>1){const s0=p-this.h[i-2],s=y-p,m=.115;y=p+cl(s,s0-m,s0+m)}}this.h.push(y)}
    // 置き物: 郵便局は300mごと、燃料、硬貨
    while(this.ix<X-30){const x=this.ix,S=this.S;const pn=(this.po+1)*S.post;if(x+6>=pn){this.items.push({t:'p',x:pn,n:++this.po});this.ix=pn+8;continue}const gap=S.fuel*(1+min(3.2,this.lastFuel/950));if(x-this.lastFuel>=gap){this.items.push({t:'f',x,y:this.y(x)+.75});this.lastFuel=x;this.ix+=6;continue}const n=3+floor(this.R()*5),hi=this.R()<.3?1.6:.75,v=x>900?3:x>350?2:1,big=this.R()<.12;for(let i=0;i<(big?1:n);i++){const X=x+i*1.15;this.items.push({t:'c',x:X,y:this.y(X)+hi+(hi>1?sin((i+.5)/n*PI)*.7:0),v:big?v*10:v})}this.ix+=n*1.15+9+this.R()*16}}
  y(x){const u=(x-X0)/DX,i=floor(u);if(i<0)return this.h[0];if(i+2>=this.h.length)this.grow(x+120);const f=u-i;return this.h[i]*(1-f)+this.h[i+1]*f}
  slope(x){return(this.y(x+.2)-this.y(x-.2))/.4}
  // 円と地面: 一番近い点までの距離と向き
  near(x,y,r){let b=1e9,nx=0,ny=1,sg=1;const a=floor((x-r-X0)/DX),z=floor((x+r-X0)/DX)+1;if(z+2>=this.h.length)this.grow(x+120);for(let i=max(0,a);i<=z;i++){const x1=X0+i*DX,y1=this.h[i],ex=DX,ey=this.h[i+1]-y1,t=cl(((x-x1)*ex+(y-y1)*ey)/(ex*ex+ey*ey),0,1),px=x1+ex*t,py=y1+ey*t,d=hypot(x-px,y-py);if(d<b){b=d;const l=hypot(ex,ey);const s=((y-py)*ex-(x-px)*ey)/l;sg=s>=0?1:-1;if(d>1e-6&&s>0){nx=(x-px)/d;ny=(y-py)/d}else{nx=-ey/l;ny=ex/l}}}if(y<this.y(x))sg=-1;return{d:b*sg,nx,ny}}
}
export class Car{
  constructor(ci,u,land){const C=CARS[ci];this.C=C;this.L=land;const g=k=>C[k][0]+(C[k][1]-C[k][0])*(u[k]||0)/10;this.p={pw:g('pw'),vm:g('vm'),sp:g('sp'),gr:g('gr')*land.S.grip,tk:g('tk')};
    this.x=0;this.a=0;this.vx=this.vy=this.w=0;this.y=land.y(0)+C.ry;this.W=C.wh.map(q=>({q,s:C.tr,om:0,rot:0,cx:0,cy:0,on:false,c:0,sl:0}));this.fuel=1;this.air=0;this.flip=0;this.acc=0;this.ev=[];this.dead='';this.up=0;this.still=0;this.eng=0;
    this.load();for(let i=0;i<480;i++)this.step(0,0,1)}
  load(){const b=this.C.bed;this.box=[];const n=this.C.cap,r=b.r,per=max(1,floor((b.x1-b.x0+.02)/(2*r)));for(let i=0;i<n;i++){const lx=b.x0+r+(i%per)*2*r+(floor(i/per)%2?r*.2:0),ly=b.y+r+floor(i/per)*2*r;const[x,y]=this.g(lx,ly);this.box.push({x,y,vx:this.vx,vy:this.vy,in:true,k:i%3,a:0,t:0})}}
  g(lx,ly){const c=cos(this.a),s=sin(this.a);return[this.x+lx*c-ly*s,this.y+lx*s+ly*c]}
  imp(px,py,ix,iy){const rx=px-this.x,ry=py-this.y;this.vx+=ix/this.C.m;this.vy+=iy/this.C.m;this.w+=(rx*iy-ry*ix)/this.C.I}
  vel(px,py){return[this.vx-this.w*(py-this.y),this.vy+this.w*(px-this.x)]}
  get n(){let k=0;for(const b of this.box)if(b.in)k++;return k}
  step(gas,brk,hold){const C=this.C,P=this.p,L=this.L,dt=DT;this.vy-=G*dt;const c=cos(this.a),s=sin(this.a);let on=0;if(this.fuel<=0||this.dead)gas=0;
    const drv=C.dr;for(let i=0;i<this.W.length;i++){const w=this.W[i],q=w.q,r=q.r,[ax,ay]=this.g(q.x,q.y),dx=s,dy=-c,tr=C.tr;
      let ex=tr,nx=0,ny=1,hit=0,pen=0;for(let k=0;k<3;k++){const X=ax+dx*ex,Y=ay+dy*ex,m=L.near(X,Y,r+.1),p=r-m.d;if(p<=0&&!k)break;if(k||p>0){hit=1;nx=m.nx;ny=m.ny;const q_=max(.35,-(dx*nx+dy*ny));ex-=p/q_;if(abs(p)<.002)break}}
      const cmp=tr-ex;const vis=max(0,ex);w.s+=(vis-w.s)*(hit?.35:.02);w.cx=ax+dx*w.s;w.cy=ay+dy*w.s;w.on=hit&&cmp>0;let T=0;const share=drv===2?1/this.W.length:(drv===0?(i===0?1:0):(i===this.W.length-1?1:0));const sp=-w.om*r;
      if(gas&&share)T-=P.pw*share*r*cl(1-sp/P.vm,0,1)*2.2;if(brk){if(sp>1.2)T+=min(P.pw*1.5+C.m*3,abs(w.om)*q.I/dt*.5)*r*.75;else if(this.fuel>0&&!this.dead)T+=P.pw*.55*share*r*cl(1+sp/(P.vm*.35),0,1)*2.2}if(hold)w.om*=.9;
      if(w.on){on++;const px=ax+dx*ex-nx*r,py=ay+dy*ex-ny*r,[vx,vy]=this.vel(px,py),vn=vx*nx+vy*ny,over=max(0,cmp-tr*.92);let F=P.sp*cmp+over*P.sp*7-vn*(C.dm*sqrt(P.sp)*(vn>0?1.15:.8)+(over?C.m*4:0));F=max(0,F);if(over>.03&&vn<-3.2)this.ev.push(['bump',-vn]);const tx=ny,ty=-nx,vt=vx*tx+vy*ty+w.om*r;/* 右向き回転は om<0 */
        const Cs=min(.42*q.I/(r*r*dt),C.m/dt*.12);let Ft=cl(-vt*Cs,-P.gr*F,P.gr*F);w.sl=abs(vt)>1.1?abs(vt):0;this.imp(px,py,(nx*F+tx*Ft)*dt,(ny*F+ty*Ft)*dt);w.om+=(T+Ft*r)/q.I*dt;w.om*=1-.10*dt}else{w.sl=0;w.om+=T/q.I*dt;w.om=cl(w.om,-P.vm*1.25/r,P.vm*.6/r);w.om*=1-.4*dt}w.rot+=w.om*dt}
    // 空中ではアクセルで後ろへ、ブレーキで前へ回る
    if(!on){this.w+=(gas?C.ar:0)*dt-(brk?C.ar:0)*dt;this.w*=1-.55*dt;this.air+=dt;this.flip+=this.w*dt}else{if(this.air>.45){this.ev.push(['land',this.air,this.vy]);}if(this.air>0){const f=abs(this.flip)>5.0?Math.round(abs(this.flip)/6.283):0;if(f)this.ev.push(['flip',f,this.flip>0?1:-1])}this.air=0;this.flip=0;if(gas)this.w+=C.ar*.16*dt}
    this.w=cl(this.w,-7,7);
    // 車体
    for(const[lx,ly,rr,hd]of C.hull){const[px,py]=this.g(lx,ly),m=L.near(px,py,rr+.1),p=rr-m.d;if(p>0){const cx=px-m.nx*rr,cy=py-m.ny*rr,[vx,vy]=this.vel(cx,cy),vn=vx*m.nx+vy*m.ny;if(hd&&!hold&&!this.dead){this.dead='head';this.ev.push(['crash',hypot(vx,vy)])}const F=max(0,p*C.m*900-vn*C.m*16),tx=m.ny,ty=-m.nx,vt=vx*tx+vy*ty,Ft=cl(-vt*C.m*20,-.45*F,.45*F);if(vn<-2.5)this.ev.push(['scrape',-vn]);this.imp(cx,cy,(m.nx*F+tx*Ft)*dt,(m.ny*F+ty*Ft)*dt)}}
    const V=hypot(this.vx,this.vy);if(V>42){this.vx*=42/V;this.vy*=42/V}this.vx*=1-.012*dt;this.x+=this.vx*dt;this.y+=this.vy*dt;this.a+=this.w*dt;this.on=on;
    this.cargo(dt);
    if(!hold){if(!this.dead){this.fuel=max(0,this.fuel-dt/P.tk*(gas?1:brk?.8:.55))}this.still=hypot(this.vx,this.vy)<.4?this.still+dt:0;if(!on&&this.still>2.2&&!this.dead){this.dead='over';this.ev.push(['crash',1])}if(cos(this.a)<-.2&&this.still>1.4&&!this.dead){this.dead='over';this.ev.push(['crash',1])}}}
  cargo(dt){const b=this.C.bed,r=b.r,c=cos(this.a),s=sin(this.a),B=this.box;for(const q of B){q.vy-=G*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.in){/* 縄で軽くおさえている */const kx=6.2*dt;q.vx+=s*kx;q.vy-=c*kx;let rx=q.x-this.x,ry=q.y-this.y,lx=rx*c+ry*s,ly=-rx*s+ry*c,fx=0,fy=0,ct=0;const inx=lx>b.x0-.05&&lx<b.x1+.05;if(inx&&ly<b.y+r){fy=b.y+r-ly;ct=1}if(ly<b.y+b.h+r*.35){if(lx<b.x0+r&&lx>b.x0-r){fx=b.x0+r-lx;ct=1}else if(lx>b.x1-r&&lx<b.x1+r){fx=b.x1-r-lx;ct=1}}if(b.cab&&ly<b.cab[1]&&lx>b.cab[0]-r&&lx<b.cab[0]+.5){fx=b.cab[0]-r-lx;ct=1}
        if(ct){lx+=fx;ly+=fy;q.x=this.x+lx*c-ly*s;q.y=this.y+lx*s+ly*c;const[vx,vy]=this.vel(q.x,q.y);let ux=q.vx-vx,uy=q.vy-vy,ax=ux*c+uy*s,ay=-ux*s+uy*c;if(fy&&ay<0)ay*=-.12;if(fy)ax*=1-min(1,9*dt);if(fx*ax<0)ax*=-.15;q.vx=vx+ax*c-ay*s;q.vy=vy+ax*s+ay*c}
        if(ly<b.y-.25||lx<b.x0-r*1.2||lx>b.x1+r*1.2&&ly<b.y+b.h+r||hypot(lx,ly)>4){q.in=false;q.w=this.w-3+q.k*2;this.ev.push(['lost'])}q.a=this.a}
      else{const m=this.L.near(q.x,q.y,r+.1),p=r*.8-m.d;q.t+=dt;q.a+=(q.w||0)*dt;if(p>0){q.x+=m.nx*p;q.y+=m.ny*p;const vn=q.vx*m.nx+q.vy*m.ny;if(vn<0){q.vx-=1.3*vn*m.nx;q.vy-=1.3*vn*m.ny}q.vx*=1-3*dt;q.vy*=1-3*dt;q.w*=1-5*dt}}}
    for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],d=B[j];if(a.in!==d.in)continue;const x=d.x-a.x,y=d.y-a.y,l=hypot(x,y),R2=2*r*.98;if(l<R2&&l>1e-5){const nx=x/l,ny=y/l,p=(R2-l)/2;a.x-=nx*p;a.y-=ny*p;d.x+=nx*p;d.y+=ny*p;const vn=(d.vx-a.vx)*nx+(d.vy-a.vy)*ny;if(vn<0){const k=vn*.55;a.vx+=nx*k;a.vy+=ny*k;d.vx-=nx*k;d.vy-=ny*k}const tx=-ny,ty=nx,vt=((d.vx-a.vx)*tx+(d.vy-a.vy)*ty)*min(.5,8*dt);a.vx+=tx*vt;a.vy+=ty*vt;d.vx-=tx*vt;d.vy-=ty*vt}}}
}
