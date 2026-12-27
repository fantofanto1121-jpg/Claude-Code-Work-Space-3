// ミニゴルフのコース・物理・CPU。平面(x,y)、yが奥
export const BR=.11,CR=.21;
const box=(x,y,w,h,r=0)=>({x,y,w,h,r:r*Math.PI/180});
export const HOLES=[
 {name:'はじめの一打',par:2,poly:[[-1.5,0],[1.5,0],[1.5,9],[-1.5,9]],tee:[0,1],cup:[0,7.8],box:[]},
 {name:'曲がり角',par:2,poly:[[-1.4,0],[1.4,0],[1.4,5.2],[5.4,5.2],[5.4,8],[0,8],[-1.4,6.6]],tee:[0,1],cup:[4.4,6.6],box:[]},
 {name:'ひと山',par:3,poly:[[-2,0],[2,0],[2,10],[-2,10]],tee:[0,1],cup:[0,8.7],box:[],hill:[{x:0,y:5,r:.95,h:.62}],post:[[-1.45,7.4,.22],[1.45,7.4,.22]]},
 {name:'風車',par:3,poly:[[-2,0],[2,0],[2,10.5],[-2,10.5]],tee:[0,1],cup:[0,9.2],box:[box(-1.25,5.4,1.5,1.2),box(1.25,5.4,1.5,1.2)],mill:{x:0,y:5.4,gap:.5,w:1.35}},
 {name:'つづら折り',par:3,poly:[[-2.2,0],[2.2,0],[2.2,10.5],[-2.2,10.5]],tee:[-1.2,1],cup:[1.2,9.4],box:[box(-.75,3,2.9,.32),box(.75,5.4,2.9,.32),box(-.75,7.8,2.9,.32)],hill:[]},
 {name:'動く関所',par:3,poly:[[-2,0],[2,0],[2,10.5],[-2,10.5]],tee:[0,1],cup:[0,9.3],box:[box(-1.4,6.6,1.2,.3),box(1.4,6.6,1.2,.3)],slide:[{x:0,y:4,w:1.3,h:.34,a:1.2,s:1.25},{x:0,y:8,w:.8,h:.3,a:.9,s:1.9}]},
 {name:'池の小道',par:3,poly:[[-2.8,0],[2.8,0],[2.8,10],[-2.8,10]],tee:[0,1],cup:[1.7,8.8],box:[],water:[[[-2.8,3.4],[-.5,3.4],[-.5,6.6],[-2.8,6.6]],[[.5,3.4],[2.8,3.4],[2.8,6.6],[.5,6.6]]],sand:[[-1.5,8.3,.75]]},
 {name:'火口',par:3,poly:[[-2.4,0],[2.4,0],[2.4,8.6],[1.2,10],[-1.2,10],[-2.4,8.6]],tee:[0,1],cup:[0,7],box:[],hill:[{x:0,y:7,r:.85,h:.95},{x:0,y:7,r:.36,h:-.72}]},
 {name:'仕上げの回転門',par:4,poly:[[-1.5,0],[1.5,0],[1.5,3.8],[5.6,3.8],[5.6,10.4],[2.6,10.4],[2.6,6.8],[-1.5,6.8]],tee:[0,1],cup:[4.1,9.4],box:[box(.55,5.3,.3,.9,45)],spin:[{x:4.1,y:6.4,l:1.15,s:1.5}],sand:[[-.8,6.1,.55]]}
];
const seg=(a,b,e=.76)=>({x:a[0],y:a[1],dx:b[0]-a[0],dy:b[1]-a[1],l2:(b[0]-a[0])**2+(b[1]-a[1])**2,e});
export const corners=o=>{const c=Math.cos(o.r),s=Math.sin(o.r);return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[o.x+c*i*o.w/2-s*j*o.h/2,o.y+s*i*o.w/2+c*j*o.h/2])};
const loop=p=>p.map((a,i)=>seg(a,p[(i+1)%p.length]));
export const inside=(p,x,y)=>{let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
export class Course{
  constructor(i){const h=this.h=HOLES[i];this.i=i;this.seg=loop(h.poly);h.box.forEach(b=>this.seg.push(...loop(corners(b))));this.post=h.post||[];this.hill=h.hill||[];this.water=h.water||[];this.sand=h.sand||[]}
  z(x,y){let z=0;for(const h of this.hill){const d=((x-h.x)**2+(y-h.y)**2)/(h.r*h.r);if(d<14)z+=h.h*Math.exp(-d)}return z}
  slope(x,y){let a=0,b=0;for(const h of this.hill){const X=x-h.x,Y=y-h.y,d=(X*X+Y*Y)/(h.r*h.r);if(d>14)continue;const k=h.h*Math.exp(-d)*-2/(h.r*h.r);a+=k*X;b+=k*Y}return[a,b]}
  bladeAng(t){return t*1.15}
  shut(t){const a=((this.bladeAng(t)+Math.PI/4)%(Math.PI/2)+Math.PI/2)%(Math.PI/2)-Math.PI/4;return Math.abs(a)<.34}
  slideX(s,t){return s.x+s.a*Math.sin(t*s.s)}
  // ball:{x,y,vx,vy} を h秒進める。戻り値: cup / water / stop / null
  step(b,h,t,ev){const H=this.h;const[sx,sy]=this.slope(b.x,b.y);let f=1.05;for(const s of this.sand)if((b.x-s[0])**2+(b.y-s[1])**2<s[2]*s[2])f=6.5;const G=7;let ax=-G*sx,ay=-G*sy,v=Math.hypot(b.vx,b.vy);
    const cx=H.cup[0]-b.x,cy=H.cup[1]-b.y,cd=Math.hypot(cx,cy);if(cd<CR){if(v<4.6)return'cup';ax+=cx/cd*26;ay+=cy/cd*26}else if(cd<CR*1.7&&v<1.6){ax+=cx/cd*1.6;ay+=cy/cd*1.6}
    b.vx+=ax*h;b.vy+=ay*h;v=Math.hypot(b.vx,b.vy);const dec=(f+v*.24)*h;if(v<=dec){b.vx=b.vy=0;if(Math.hypot(ax,ay)<f*1.02)return'stop'}else{b.vx*=1-dec/v;b.vy*=1-dec/v}
    b.x+=b.vx*h;b.y+=b.vy*h;for(const s of this.seg)this.hit(b,s,BR,0,0,ev);
    for(const p of this.post){const dx=b.x-p[0],dy=b.y-p[1],d=Math.hypot(dx,dy),r=p[2]+BR;if(d<r&&d)this.bounce(b,dx/d,dy/d,r-d,.85,0,0,ev)}
    if(H.mill&&this.shut(t)){const m=H.mill;this.hit(b,seg([m.x-m.gap,m.y-m.w/2+.05],[m.x+m.gap,m.y-m.w/2+.05],.6),BR,0,0,ev)}
    for(const s of H.slide||[]){const x=this.slideX(s,t),vx=s.a*s.s*Math.cos(t*s.s);if(Math.abs(b.x-x)<s.w/2+.4&&Math.abs(b.y-s.y)<s.h/2+.4)for(const g of loop(corners({...s,x,r:0})))this.hit(b,g,BR,vx,0,ev)}
    for(const s of H.spin||[]){const a=t*s.s,c=Math.cos(a)*s.l,d=Math.sin(a)*s.l,rx=b.x-s.x,ry=b.y-s.y;this.hit(b,seg([s.x-c,s.y-d],[s.x+c,s.y+d],.8),BR+.09,-ry*s.s,rx*s.s,ev)}
    for(const w of this.water)if(inside(w,b.x,b.y))return'water';return null}
  hit(b,s,r,wx,wy,ev){let t=((b.x-s.x)*s.dx+(b.y-s.y)*s.dy)/s.l2;t=t<0?0:t>1?1:t;const dx=b.x-s.x-s.dx*t,dy=b.y-s.y-s.dy*t,d2=dx*dx+dy*dy;if(d2>=r*r||!d2)return;const d=Math.sqrt(d2);this.bounce(b,dx/d,dy/d,r-d,s.e,wx,wy,ev)}
  bounce(b,nx,ny,o,e,wx,wy,ev){b.x+=nx*o;b.y+=ny*o;const v=(b.vx-wx)*nx+(b.vy-wy)*ny;if(v>=0)return;b.vx-=(1+e)*v*nx;b.vy-=(1+e)*v*ny;ev?.(-v)}
  // 一打を最後まで計算する(tは打つ瞬間の時計)
  run(x,y,ang,pow,t,path){const b={x,y,vx:Math.cos(ang)*pow*V,vy:Math.sin(ang)*pow*V},h=1/200;let r=null,n=0,near=9;while(n<2600){r=this.step(b,h,t+n*h);if(path&&n%20===0)path.push([b.x,b.y]);near=Math.min(near,Math.hypot(b.x-this.h.cup[0],b.y-this.h.cup[1]));if(r)break;n++}if(path)path.push([b.x,b.y]);return{r:r||'stop',x:b.x,y:b.y,T:n*h,near}}
  // カップまでの道のり
  field(){if(this.F)return this.F;const g=.2,p=this.h.poly,xs=p.map(a=>a[0]),ys=p.map(a=>a[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.ceil((Math.max(...xs)-x0)/g)+1,h=Math.ceil((Math.max(...ys)-y0)/g)+1,D=new Float32Array(w*h).fill(99),ok=(i,j)=>{const x=x0+i*g,y=y0+j*g;return inside(p,x,y)&&!this.h.box.some(b=>inside(corners({...b,w:b.w+.1,h:b.h+.1}),x,y))&&!this.water.some(q=>inside(q,x,y))};const O=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++)O.push(ok(i,j));
    const ci=Math.round((this.h.cup[0]-x0)/g),cj=Math.round((this.h.cup[1]-y0)/g);D[cj*w+ci]=0;let q=[[ci,cj]];while(q.length){const n=[];for(const[i,j]of q)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const I=i+a,J=j+b;if(I<0||J<0||I>=w||J>=h||!O[J*w+I])continue;const d=D[j*w+i]+Math.hypot(a,b)*g;if(d<D[J*w+I]-1e-4){D[J*w+I]=d;n.push([I,J])}}q=n}
    return this.F=(x,y)=>{let m=99;const i=(x-x0)/g,j=(y-y0)/g;for(let a=0;a<2;a++)for(let b=0;b<2;b++){const I=Math.floor(i)+a,J=Math.floor(j)+b;if(I>=0&&J>=0&&I<w&&J<h)m=Math.min(m,D[J*w+I])}return m}}
}
export const V=10.5;
export const LV=[{n:26,e:.1,p:.2},{n:55,e:.055,p:.12},{n:110,e:.028,p:.07},{n:200,e:.012,p:.035},{n:380,e:.004,p:.012}];
const gs=()=>{let s=0;for(let i=0;i<6;i++)s+=Math.random();return (s-3)/.7071};
export async function think(c,x,y,tm,lv,wait=()=>new Promise(r=>setTimeout(r)),alive=()=>true){const L=LV[lv],F=c.field(),d=Math.atan2(c.h.cup[1]-y,c.h.cup[0]-x);let best=null,t=performance.now();
  for(let i=0;i<L.n;i++){if(performance.now()-t>9){await wait();if(!alive())return null;t=performance.now()}let a,p;if(i<8){a=d+(i%2?1:-1)*(i>>1)*.02;p=[.35,.5,.65,.8,.4,.55,.7,.9][i]}else if(best&&i>L.n*.7){a=best.a+gs()*.06;p=Math.min(1,Math.max(.08,best.p+gs()*.08))}else{a=i%3?Math.random()*6.283:d+gs()*.25;p=.12+Math.random()*.88}
    const r=c.run(x,y,a,p,tm);const s=r.r==='cup'?-5+p:r.r==='water'?60:F(r.x,r.y)+(Math.hypot(r.x-c.h.cup[0],r.y-c.h.cup[1]))*.05;if(!best||s<best.s)best={s,a,p}}
  return{a:best.a+gs()*L.e,p:Math.max(.06,Math.min(1,best.p*(1+gs()*L.p)))}}
