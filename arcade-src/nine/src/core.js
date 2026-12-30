// 街の列と猫。1マス=1、zが前
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const XM=5,SP=26,HOP=.135,VEH={car0:1.95,car1:1.95,car2:1.95,van:1.95,bus:3,cart:2.8,rick:1.5,bike:1.0,boat:2.5,barge:3.5,raft:3.1},TL=7.1;
const {min,max,abs,floor,round,hypot}=Math,cl=(v,a,b)=>v<a?a:v>b?b:v;
const BL=['wil','gin','crate','barrel','post','sign','bonsai','toro','bench','lamp'];
export class City{
  constructor(seed=Math.random()*1e9|0){this.R=rng(seed);this.rows=[];this.pc=0;this.t=0;for(let i=0;i<7;i++)this.rows.push(this.walk(i,1));this.n=0;while(this.rows.length<34)this.block()}
  df(z){return min(1,max(0,z-6)/240)}
  walk(z,start){const R=this.R,b={},it=[];this.pc=cl(this.pc+floor(R()*3)-1,-3,3);const o=[];for(let x=-XM;x<=XM;x++){const e=abs(x)===XM,p=start?(abs(x)>2?.32:0):e?.5:.17;if(x!==this.pc&&x!==this.pp&&R()<p){let k=BL[floor(R()*BL.length)];b[x]=1;o.push({k,x,r:floor(R()*4)})}}this.pp=this.pc;if(!start&&R()<.42){const F=[];for(let x=-4;x<=4;x++)if(!b[x])F.push(x);if(F.length)it.push({k:R()<.035?'bell':'fish',x:F[floor(R()*F.length)]})}return{z,t:'s',b,o,it,h:z}}
  road(z,dir){const R=this.R,d=this.df(z),q=R(),k=q<.26?'car'+floor(R()*3):q<.42?'van':q<.56?'bus':q<.70?'cart':q<.84?'rick':'bike',base={cart:1.25,rick:1.9,bike:2.6,bus:2.2,van:2.5}[k]||2.9,v=base*(.78+R()*.45)*(1+d*.65),n=k==='bus'?2+(d>.5&&R()<.4):k==='cart'?2+floor(R()*2):2+floor(R()*(1.6+d*2)),L=[];let x=0;const g=SP/n;for(let i=0;i<n;i++)L.push({k:k.startsWith('car')?'car'+floor(R()*3):k,x:i*g+R()*(g-VEH[k]-2.3)});const it=R()<.16?[{k:'fish',x:floor(R()*9)-4}]:[];return{z,t:'r',dir,v,L,it}}
  tram(z){const R=this.R,d=this.df(z);return{z,t:'t',dir:R()<.5?1:-1,P:7.5-d*2.6+R()*2,o:R()*6,v:17+d*5,it:[]}}
  canal(z,dir){const R=this.R,d=this.df(z),k=['boat','raft','barge'][floor(R()*3)],v=(1.0+R()*.8)*(1+d*.55),n=k==='boat'?4:d>.5?3:4,g=SP/n,L=[];for(let i=0;i<n;i++)L.push({k,x:i*g+R()*(g-VEH[k]-.9)});return{z,t:'w',dir,v,L,it:[]}}
  block(){const R=this.R,z0=this.rows.length,d=this.df(z0),q=R();let dir=R()<.5?1:-1;const add=f=>{this.rows.push(f)};this.n++;const kind=this.n<3?0:q<.52?0:q<.70?1:2;
    if(kind===0){const n=this.n<3?1+this.n:1+floor(R()*(2.4+d*3));for(let i=0;i<n;i++){add(this.road(this.rows.length,dir));if(R()<.6)dir=-dir}}else if(kind===1){const n=d>.35&&R()<.4?2:1;for(let i=0;i<n;i++)add(this.tram(this.rows.length))}else{const n=1+floor(R()*(1.7+d*2.2));for(let i=0;i<n;i++){add(this.canal(this.rows.length,dir));dir=-dir}}
    const m=1+(R()<.45);for(let i=0;i<m;i++)add(this.walk(this.rows.length))}
  need(z){while(this.rows.length<z+30)this.block()}
  // 動くものの今の位置(-13〜13)
  px(r,o){const s=(o.x+(this.t*r.v))%SP;return(r.dir>0?s-13:13-s)}
  // 電車: 今の頭の位置と警報
  tr(r){const p=((this.t+r.o)%r.P),run=(TL+30)/r.v,on=p>r.P-run-1.5;return{warn:on,x:p>r.P-run?(-(15+TL/2)+(p-(r.P-run))*r.v)*r.dir:null}}
  hit(r,x,m=.20){if(r.t==='r'){for(const o of r.L){if(abs(this.px(r,o)-x)<VEH[o.k]/2+m)return o}}else if(r.t==='t'){const q=this.tr(r);if(q.x!==null&&abs(q.x-x)<TL/2+m)return{k:'tram'}}return null}
  ride(r,x){for(const o of r.L){const X=this.px(r,o);if(abs(X-x)<VEH[o.k]/2+.12)return[o,X]}return null}
}
export class Cat{
  constructor(C){this.C=C;this.x=0;this.z=3;this.fx=0;this.fz=3;this.h=1;this.q=null;this.on=null;this.off=0;this.inv=0;this.dir=0;this.dead='';this.ev=[];this.top=3;this.sq=0}
  get X(){return this.h>=1?this.x:this.fx+(this.x-this.fx)*this.h}get Z(){return this.h>=1?this.z:this.fz+(this.z-this.fz)*this.h}
  move(d){if(this.dead)return;if(this.h<1){if(this.h>.35)this.q=d;return}const C=this.C,dx=d===1?1:d===3?-1:0,dz=d===0?1:d===2?-1:0;this.dir=d;let nx=this.x+dx,nz=this.z+dz;if(nz<0)return;C.need(nz);const r=C.rows[nz];if(r.t!=='w')nx=round(nx);else if(dz&&C.rows[this.z].t!=='w')nx=this.x;if(abs(nx)>XM&&r.t!=='w'){this.sq=.12;this.ev.push(['bonk']);return}if(r.t==='s'&&r.b[round(nx)]){this.sq=.12;this.ev.push(['bonk']);return}
    this.fx=this.x;this.fz=this.z;this.x=nx;this.z=nz;this.h=0;this.on=null;this.ev.push(['hop'])}
  step(dt){const C=this.C;if(this.inv>0)this.inv-=dt;if(this.sq>0)this.sq-=dt;if(this.dead)return;if(this.h<1){this.h+=dt/HOP;if(this.h>=1){this.h=1;this.land()}}else if(this.on){const r=C.rows[this.z];this.x=C.px(r,this.on)+this.off;if(abs(this.x)>6.4)return this.die('out')}
    if(this.dead||this.inv>0)return;const z=round(this.Z),r=C.rows[z],X=this.X,q=C.hit(r,X,this.h<1?.12:.18);if(q)this.die(q.k==='tram'?'tram':'car',r)}
  land(){const C=this.C,r=C.rows[this.z];if(r.t==='w'){const q=C.ride(r,this.x);if(!q){if(this.inv>0){this.safe();return}return this.die('water')}this.on=q[0];const L=VEH[q[0].k]/2-.3;this.off=cl(round((this.x-q[1])*1),-floor(L),floor(L));this.ev.push(['dock'])}for(const i of r.it)if(!i.g&&abs(i.x-this.x)<.5){i.g=1;this.ev.push(['get',i.k,i.x,this.z])}if(this.z>this.top){this.top=this.z;this.ev.push(['adv',this.z])}if(this.q!==null){const q=this.q;this.q=null;this.move(q)}}
  die(k,r){this.dead=k;this.q=null;this.ev.push(['die',k,r?r.dir:0])}
  safe(lo=0){const C=this.C;let z=max(lo,round(this.Z));while(z>0&&C.rows[z].t!=='s')z--;if(z<lo){z=lo;while(C.rows[z].t!=='s'){z++;C.need(z)}}let x=0,b=9;for(let i=-4;i<=4;i++)if(!C.rows[z].b[i]&&abs(i-this.x)<b){b=abs(i-this.x);x=i}this.x=this.fx=x;this.z=this.fz=z;this.h=1;this.on=null;this.dead='';this.inv=1.8;this.q=null}
}
