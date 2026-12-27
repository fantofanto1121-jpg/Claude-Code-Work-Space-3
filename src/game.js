// ぎりぎり: 8つのお題と進行。どのお題も「押すと進む・離すと止まる」で、p=1が限界
import {THREE,Stage,std,phy,tex,canvasTex} from './stage.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {nameOf,ORDER} from './odai.js';
const V3=THREE.Vector3,mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},ease=(v,t,dt,tau)=>v+(t-v)*(1-Math.exp(-dt/tau));
export const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h|0};
const L=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),MC={};const glb=n=>MC[n]??=L.loadAsync(`tex/${n}.glb`).then(g=>g.scene).catch(e=>{delete MC[n];throw e});
// 形をそろえる: 中心を原点、底を0、大きさをsizeに
async function put(n,size,{pick,ry=0,rx=0,rz=0,by}={}){const g=(await glb(n)).clone(true),o=new THREE.Group(),i=new THREE.Group();i.add(g);o.add(i);
  if(pick){const rm=[];g.traverse(m=>{if(m.isMesh&&!pick(m.name,m))rm.push(m)});rm.forEach(m=>m.removeFromParent())}
  g.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.material=m.material.clone()}});i.rotation.set(rx,ry,rz);o.updateMatrixWorld(true);let b=new THREE.Box3().setFromObject(o,true),s=b.getSize(new V3());const k=size/(by?s[by]:Math.max(s.x,s.y,s.z));i.scale.setScalar(k);o.updateMatrixWorld(true);b=new THREE.Box3().setFromObject(o,true);const c=b.getCenter(new V3());i.position.set(-c.x,-b.min.y,-c.z);o.updateMatrixWorld(true);o.dim=b.getSize(s).clone();o.k=k;return o}
const meshes=o=>{const r=[];o.traverse(m=>m.isMesh&&r.push(m));return r};
// 重心(x)。閉じていない形でもおおよそ合う
function comX(o){let V=0,X=0;const a=new V3,b=new V3,c=new V3;for(const m of meshes(o)){const p=m.geometry.attributes.position,ix=m.geometry.index,n=ix?ix.count:p.count;for(let i=0;i<n;i+=3){[a,b,c].forEach((v,j)=>v.fromBufferAttribute(p,ix?ix.getX(i+j):i+j).applyMatrix4(m.matrixWorld));const v=a.dot(b.clone().cross(c));V+=v;X+=v*(a.x+b.x+c.x)/4}}return X/V}
// 粉々にする
function shatter(st,o,n,{up=2,out=2.4,floor=0,mat}={}){o.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(o,true),C=box.getCenter(new V3()),seeds=[...Array(n)].map(()=>new V3(mix(box.min.x,box.max.x,Math.random()),mix(box.min.y,box.max.y,Math.random()),mix(box.min.z,box.max.z,Math.random()))),bits=[];
  for(const m of meshes(o)){if(m.material.transparent&&!mat)continue;const g=m.geometry,p=g.attributes.position,u=g.attributes.uv,ix=g.index,N=ix?ix.count:p.count,P=seeds.map(()=>[]),U=seeds.map(()=>[]),v=[new V3,new V3,new V3],q=new V3;
    for(let i=0;i<N;i+=3){for(let j=0;j<3;j++)v[j].fromBufferAttribute(p,ix?ix.getX(i+j):i+j).applyMatrix4(m.matrixWorld);q.copy(v[0]).add(v[1]).add(v[2]).divideScalar(3);let b=0,bd=1e9;seeds.forEach((s,k)=>{const d=s.distanceToSquared(q);if(d<bd){bd=d;b=k}});for(let j=0;j<3;j++){P[b].push(v[j].x-seeds[b].x,v[j].y-seeds[b].y,v[j].z-seeds[b].z);if(u){const k=ix?ix.getX(i+j):i+j;U[b].push(u.getX(k),u.getY(k))}}}
    const M=(mat||m.material).clone();M.side=THREE.DoubleSide;P.forEach((a,k)=>{if(!a.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));if(u)g.setAttribute('uv',new THREE.Float32BufferAttribute(U[k],2));g.computeVertexNormals();const x=new THREE.Mesh(g,M);x.castShadow=true;x.position.copy(seeds[k]);const d=seeds[k].clone().sub(C).normalize();x.v=new V3(d.x*out*(.4+Math.random()),up*Math.random()+d.y*out*.4,d.z*out*(.4+Math.random()));x.w=new V3(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(9);x.fl=floor;bits.push(x);st.add(x)})}
  o.visible=false;return bits}
const flyBits=(bits,dt,g=14)=>bits.forEach(b=>{if(b.rest)return;b.v.y-=g*dt;b.position.addScaledVector(b.v,dt);b.rotation.x+=b.w.x*dt;b.rotation.y+=b.w.y*dt;b.rotation.z+=b.w.z*dt;if(b.position.y<b.fl+.05){b.position.y=b.fl+.05;b.v.y*=-.25;b.v.x*=.5;b.v.z*=.5;b.w.multiplyScalar(.4);if(Math.abs(b.v.y)<.35)b.rest=1}});
const puffT=()=>canvasTex(64,64,(x,w)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(.5,'rgba(255,255,255,.2)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w)});
class Smoke{constructor(st,n=26){this.p=[...Array(n)].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:Smoke.t??=puffT(),transparent:true,depthWrite:false,opacity:0}));s.a=9;st.add(s);return s});this.i=0;this.c=0}
  tick(dt,rate,at,col=0xffffff,sp=.5){this.c+=rate*dt;while(this.c>1){this.c--;const s=this.p[this.i++%this.p.length];s.a=0;s.material.color.set(col);s.position.set(at.x+(Math.random()-.5)*sp,at.y,at.z+(Math.random()-.5)*sp);s.dx=(Math.random()-.5)*.3}for(const s of this.p){s.a+=dt;s.position.y+=dt*.8;s.position.x+=s.dx*dt||0;s.scale.setScalar(.35+s.a*.7);s.material.opacity=s.a<1.5?Math.min(1,s.a*5)*(1-s.a/1.5)*.7:0}}}
const TX=-7,FY=-7.5;// 机の中央と床
const mm=u=>{const v=u*100;return v<10?v.toFixed(1)+'mm':v<100?Math.round(v)+'mm':(v/10).toFixed(1)+'cm'};
// ---- お題
const C={};
C.tea=class{async load(G){const st=this.st=new THREE.Group();this.G=G;
    this.cup=await put('tea',1.5,{pick:n=>/cup/.test(n),by:'x'});const sau=await put('tea',2.15,{pick:n=>/saucer/.test(n)});this.pot=await put('tea',3.5,{pick:n=>/teapot/.test(n),ry:-Math.PI/2});
    this.base=new V3(TX,0,0);sau.position.copy(this.base);this.cup.position.set(TX,.09,0);st.add(sau,this.cup,this.pot);st.updateMatrixWorld(true);
    // カップの内側を測る
    const ms=meshes(this.cup);ms.forEach(m=>m.material.side=THREE.DoubleSide);const rc=new THREE.Raycaster(),hit=(o,d,far=9)=>{rc.set(o,d);rc.far=far;return rc.intersectObjects(ms,false)[0]?.distance},H=this.cup.dim.y,bx=new THREE.Box3().setFromObject(this.cup,true);
    let c=bx.getCenter(new V3()),y=.09+H*.6;for(let i=0;i<4;i++)for(const a of['x','z']){const d=new V3();d[a]=1;const o=new V3(c.x,y,c.z),p=hit(o,d)||0,q=hit(o,d.clone().negate())||0;c[a]+=(p-q)/2}
    this.cx=c.x;this.cz=c.z;const bot=.09+H*2-(hit(new V3(c.x,.09+H*2,c.z),new V3(0,-1,0))||H*1.9);this.y0=bot+.01;let rim=.09+H;this.y1=rim-.012;const dir=new V3(-.6,0,.8);
    const N=24;this.R=[];this.Ro=[];for(let i=0;i<=N;i++){const yy=mix(this.y0,this.y1,i/N);const h=hit(new V3(c.x,yy,c.z),dir);this.R.push(h||this.R[i-1]||.3);const o=new V3(c.x,yy,c.z).addScaledVector(dir,3),e=hit(o,dir.clone().negate());this.Ro.push(e?3-e:this.R[i]+.03)}
    this.Vt=[0];for(let i=1;i<=N;i++)this.Vt.push(this.Vt[i-1]+((this.R[i]+this.R[i-1])/2)**2);
    this.tm=phy({color:'#7a2a08',roughness:.04,transparent:true,opacity:.95,envMapIntensity:.75});const g=new THREE.CircleGeometry(1,72);
    // 同心円を足して中央を盛り上げられるようにする
    const rg=new THREE.RingGeometry(0,1,72,14);rg.rotateX(-Math.PI/2);this.tea=new THREE.Mesh(rg,this.tm);g.dispose();this.tea.receiveShadow=true;st.add(this.tea);
    this.str=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,12,16,true),phy({color:'#9a3c0e',roughness:.05,transparent:true,opacity:.85,envMapIntensity:1.6}));this.str.frustumCulled=false;st.add(this.str);
    this.pud=new THREE.Mesh(new THREE.CircleGeometry(1,48),this.tm);this.pud.rotation.x=-Math.PI/2;st.add(this.pud);this.dr=[...Array(9)].map(()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.05,12,10),this.tm);st.add(m);return m});this.sm=new Smoke(st,16)}
  lay(){return[0,0,0]}
  begin(){this.f=0;this.v=0;this.q=[];this.t=0;this.o=0;this.tilt=0;this.ripple=0;this.step(0,false,1)}
  lv(p){const T=this.Vt[24]*Math.min(1,p),i=Math.max(1,this.Vt.findIndex(v=>v>=T-1e-9)),a=this.Vt[i-1],b=this.Vt[i],e=(i-1+cl((T-a)/(b-a||1)))/24;return[mix(this.y0,this.y1,e),e]}
  step(dt,on,k){this.t+=dt;this.f=ease(this.f,on?1:0,dt,on?.16:.05);this.q.push([this.t,this.f]);let fl=0;while(this.q.length>1&&this.q[1][0]<this.t-.13)this.q.shift();fl=this.q[0][0]<=this.t-.13+.02?this.q[0][1]:0;if(!dt)fl=0;this.v+=fl*.36*k*dt;this.p=this.v;this.flow=fl;this.pose(dt);return !on&&this.f<.02&&fl<.02}
  pose(dt){const[y,e]=this.lv(this.p),i=Math.min(23,e*24|0),r=mix(this.R[i],this.R[i+1],e*24-i)+.004,d=this.over_?0:ss(.93,1,this.p)*.05-.012*(1-ss(.85,.97,this.p));this.ripple=ease(this.ripple,this.flow,dt,.25);const a=this.tea.geometry.attributes.position;
    for(let j=0;j<a.count;j++){const x=a.getX(j),z=a.getZ(j),q=x*x+z*z,s=Math.sqrt(q);a.setY(j,d*(1-q*q)+Math.sin(s*26-this.t*22)*.008*this.ripple*(1-s*.6))}a.needsUpdate=true;this.tea.geometry.computeVertexNormals();this.tea.position.set(this.cx,y,this.cz);this.tea.scale.set(r,1,r);this.tea.visible=this.p>.004;
    // 急須
    this.tilt=ease(this.tilt,this.f>.03?1:0,dt||1,.12);const T=this.spoutAt,ang=mix(.12,.5,this.tilt);this.pot.rotation.set(0,0,0);this.pot.rotation.order='ZYX';this.pot.rotation.z=ang;this.pot.position.set(0,0,0);this.pot.updateMatrixWorld(true);const tp=(this.tip??=this.findTip()).clone().applyMatrix4(this.pot.matrixWorld);const aim=new V3(this.cx+.28,2.05,this.cz-.05);this.pot.position.copy(aim).sub(tp);
    const w=.045*this.f,s=this.str.geometry.attributes.position;this.str.visible=this.f>.03;const y2=Math.max(y,.1);let n=0;for(let l=0;l<=16;l++){const u=l/16,yy=mix(aim.y,y2,u),xx=aim.x-.24*Math.sqrt(u),ww=w*mix(1,.62,u)*(1+.12*Math.sin(u*20-this.t*30));for(let m=0;m<=12;m++){const th=m/12*Math.PI*2;s.setXYZ(n++,xx+Math.cos(th)*ww,yy,aim.z+Math.sin(th)*ww)}}s.needsUpdate=true;this.str.geometry.computeVertexNormals();
    this.sm.tick(dt,this.p>.1&&!this.G.lite?5:0,new V3(this.cx,y+.1,this.cz),0xffffff,.7);
    if(!this.over_){this.pud.visible=false;this.dr.forEach(d=>d.visible=false)}}
  findTip(){const v=new V3,b=new V3(1e9,0,0);this.pot.updateMatrixWorld(true);const inv=this.pot.matrixWorld.clone().invert();const s=this.potDir??=-1;let bx=-1e9;for(const m of meshes(this.pot)){const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).applyMatrix4(inv);if(v.y>this.pot.dim.y*.45&&s*-v.x*-1>bx){bx=s*v.x;b.copy(v)}}}return b}
  over(dt,t){if(!this.over_){this.over_=1;this.G.snd('drip',.9);this.dr.forEach((d,i)=>{d.th=i/9*6.28+Math.random()*.5;d.e=1;d.sp=.5+Math.random()*.9})}this.f=ease(this.f,0,dt,.05);this.flow=0;this.p=1;this.t+=dt;this.pose(dt);this.tea.scale.multiplyScalar(1.05);this.tea.scale.y=1;this.tea.position.y+=.022;this.pud.visible=true;const pr=.55+.4*ss(0,1.1,t);this.pud.scale.set(pr,pr,1);this.pud.position.set(this.cx,.115,this.cz);
    for(const d of this.dr){d.visible=true;d.e=Math.max(0,d.e-d.sp*dt*1.4);const i=Math.min(23,d.e*24|0),r=mix(this.Ro[i],this.Ro[i+1],d.e*24-i)+.012;d.position.set(this.cx+Math.cos(d.th)*r,mix(this.y0,this.y1,d.e),this.cz+Math.sin(d.th)*r);d.scale.set(1,2.6,1)}}
  reset(){this.over_=0}
  gap(p){return mm((1-p)*(this.y1-this.y0)*.72)}
  views(){const y=this.y1,x=this.cx,z=this.cz;return[[[[x-1.3,0,z],[x+3.5,2.9,z],[x-1.3,3.1,z],[x+1.3,0,z]],-.25,.3],[[[x-.82,y+.25,z],[x+.82,y+.25,z],[x-.6,y-.65,z+.5],[x+.6,y-.65,z+.5]],-.25,.2]]}
  loop=['pour',.9];vol(){return this.f}rate(){return .9+.35*this.p}};
C.balloon=class{async load(G){this.G=G;const st=this.st=new THREE.Group();this.tank=await put('tank',2.7,{by:'y'});this.tank.position.set(TX,0,0);st.add(this.tank);this.top=this.tank.dim.y;
    const p=[];for(let i=0;i<=40;i++){const u=i/40,a=Math.PI*(1-u);let r=Math.sin(a),y=-Math.cos(a);if(y<0){r*=1-.18*y*y;y*=1.28}p.push(new THREE.Vector2(Math.max(.0001,r),y+1.28))}p.reverse();const nk=new THREE.LatheGeometry(p.reverse(),64);
    this.m=phy({color:'#d23a26',roughness:.16,clearcoat:1,clearcoatRoughness:.05,transparent:true,opacity:.97,side:THREE.FrontSide,envMapIntensity:1.1,sheen:.3});this.b=new THREE.Group();this.bm=new THREE.Mesh(nk,this.m);this.bm.castShadow=true;this.b.add(this.bm);const back=new THREE.Mesh(nk,this.m2=phy({color:'#8a1f12',roughness:.4,side:THREE.BackSide,transparent:true,opacity:.9}));this.b.add(back);back.renderOrder=-1;
    this.nk=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,.3,20),this.m);this.nk.position.set(TX,this.top+.08,0);this.nk.castShadow=true;st.add(this.b,this.nk);this.smoke=new Smoke(st,8)}
  begin(r){this.max=mix(1.75,2.25,r());const c=['#d23a26','#e0a100','#2f6fa8','#3f7d4a'][r()*4|0];this.m.color.set(c);this.m2.color.set(c).multiplyScalar(.6);this.c0=this.m.color.clone();this.f=0;this.v=0;this.t=0;this.b.visible=true;this.nk.visible=true;this.cr=0;this.bits=null;this.step(0,false,1)}
  step(dt,on,k){this.t+=dt;this.f=ease(this.f,on?1:0,dt,on?.12:.035);this.v+=this.f*.36*k*dt;const p=this.p=this.v,s=mix(.34,this.max,Math.pow(p,.62)),j=ss(.78,1,p)*.022,w=this.f*Math.sin(this.t*19)*.012;
    this.b.position.set(TX,this.top+.16,0);this.b.scale.set(s*(1+w+j*Math.sin(this.t*71)),s*(1-w+j*Math.sin(this.t*83+1)),s*(1+w+j*Math.sin(this.t*77+2)));this.b.rotation.z=Math.sin(this.t*1.7)*.02;this.m.opacity=mix(.98,.74,ss(.45,1,p));this.m.color.copy(this.c0).lerp(new THREE.Color('#fff1e8'),ss(.55,1,p)*.42);
    if(on&&p>.74){this.cr-=dt;if(this.cr<0){this.G.snd('push',.28+.5*ss(.74,1,p),1.4+p*.8);this.cr=mix(.42,.09,ss(.74,1,p))}}return !on&&this.f<.02}
  over(dt,t){if(!this.bits){this.G.snd('pop',1);this.G.kick(.03);this.m.color.copy(this.c0);this.m.opacity=1;this.bits=shatter(this.st,this.b,20,{up:1,out:7,mat:this.m});this.b.visible=false;this.bits.forEach(b=>b.scale.setScalar(.45));this.nk.visible=false}flyBits(this.bits,dt,9)}
  reset(){this.bits?.forEach(b=>{b.removeFromParent();b.geometry.dispose()});this.bits=null}
  gap(p){return (Math.max(.1,(1-p)*100)).toFixed(1)+'%'}
  views(){const y=this.top,m=2.2;return[[[[TX-m,0,0],[TX+m,0,0],[TX-m,y+m*2.3,0],[TX+m,y+m*2.3,0]],-.35,.1],[[[TX-m*.95,y,0],[TX+m*.95,y,0],[TX-m*.9,y+m*2.25,0],[TX+m*.9,y+m*2.25,0]],-.3,.06]]}
  loop=['inflate',.8];vol(){return this.f}rate(){return mix(1.25,.72,this.p)}};
C.car=class{async load(G){this.G=G;const st=this.st=new THREE.Group();this.o=await put('car',2.6,{ry:Math.PI/2,pick:(n,m)=>!/fabric/i.test(n+m.material.name)});this.piv=new THREE.Group();this.piv.add(this.o);st.add(this.piv);this.half=this.o.dim.x/2;this.L=8.6;this.sm=new Smoke(st,14)}
  begin(r){this.x0=-this.half*.72-this.L;this.v=0;this.x=0;this.t=0;this.piv.rotation.set(0,0,0);this.piv.position.set(this.x0,0,0);this.fv=null;this.p=0;this.br=0;this.step(0,false,1)}
  step(dt,on,k){this.t+=dt;if(on){this.v=Math.min(4.6*k,this.v+3.3*k*dt);this.br=0}else if(this.v>0){if(!this.br&&this.v>1){this.br=1;this.G.snd('brake',.35,1.5)}this.v=Math.max(0,this.v-17*k*dt)}this.x+=this.v*dt;this.p=this.x/this.L;this.piv.position.x=this.x0+this.x;this.o.rotation.z=ease(this.o.rotation.z,on?.018:this.v>0?-.05:0,dt||1,.05);this.sm.tick(dt,!on&&this.v>1?22:0,new V3(this.piv.position.x-this.half*.6,.1,.4),0xd8cfc0,.6);return !on&&this.v<=0}
  over(dt,t){if(!this.fv){this.fv=new V3(Math.max(2.2,this.v*.8),0,0);this.w=0}const o=this.piv;this.w=Math.min(5,this.w+7*dt);o.position.x+=this.fv.x*dt;if(o.position.x>-.3){this.fv.y-=15*dt;o.position.y+=this.fv.y*dt}o.rotation.z-=this.w*dt*.6;if(o.position.y<FY+.6){o.position.y=FY+.6;if(!this.hit){this.hit=1;this.G.snd('clang',.8);this.G.kick(.02)}this.fv.set(this.fv.x*.4,-this.fv.y*.25,0);this.w*=.3}}
  reset(){this.hit=0}
  gap(p){return mm((1-p)*this.L)}
  views(){return[[[[this.x0-1.2,0,0],[1.2,0,0],[this.x0-1,2,0],[1,2,0]],this.G.tall?1.02:.42,.26],[[[-3.4,1.4,0],[1,1.4,0],[-3.2,-.5,1],[1,-.6,1]],this.G.tall?.75:.38,.18]]}
  loop=['roll',.9];vol(){return cl(this.v/3)}rate(){return .7+this.v*.13}};
const PUSH=[['hammer',3.6,{rz:Math.PI/2}],['megaphone',2.8,{}],['kettle',2.8,{}],['stapler',2.8,{}],['cat',2.4,{ry:0}]];
C.push=class{async load(G){this.G=G;const st=this.st=new THREE.Group();this.it=[];
    this.rod=new THREE.Mesh(new RoundedBoxGeometry(2.4,.34,.34,3,.05),std({color:'#e8c79a',map:tex('wood',1,.2),roughness:.6}));this.tip=new THREE.Mesh(new RoundedBoxGeometry(.22,.62,.9,3,.05),std({color:'#c8321f',roughness:.45}));[this.rod,this.tip].forEach(m=>{m.castShadow=m.receiveShadow=true;st.add(m)})}
  async prep(r){const i=r()*PUSH.length|0;if(this.it[i])return;const[n,s,o]=PUSH[i],m=await put(n,s,o);m.n=n;m.cm=n==='hammer'?this.heavy(m):comX(m);const p=new THREE.Group();p.add(m);m.position.x=-m.cm;p.m=m;p.visible=false;this.st.add(p);this.it[i]=p}
  heavy(m){let a=m.dim.x/2;const hs=[0,0];for(const q of meshes(m)){const p=q.geometry.attributes.position,v=new V3;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(q.matrixWorld);if(Math.abs(v.z)>m.dim.z*.3||Math.abs(v.y-m.dim.y/2)>m.dim.y*.45)hs[v.x>0?1:0]++}}return(hs[1]>hs[0]?1:-1)*a*.62}
  begin(r){this.it.forEach(p=>p.visible=false);const o=this.o=this.it[r()*PUSH.length|0];o.visible=true;o.rotation.set(0,0,0);const flip=r()<.5;o.m.rotation.y=flip?Math.PI:0;o.m.position.x=flip?o.m.cm:-o.m.cm;this.back=o.m.dim.x/2+(flip?-o.m.cm:o.m.cm);this.L=Math.max(1.5,o.m.dim.x/2+.3)*1.15;this.x=0;this.v=0;this.t=0;this.fv=null;this.step(0,false,1)}
  step(dt,on,k){this.t+=dt;this.v=ease(this.v,on?1.05*k*(this.L/2):0,dt,on?.18:.035);this.x+=this.v*dt;this.p=this.x/this.L;const o=this.o,w=ss(.9,1,this.p);o.position.set(this.x-this.L,0,0);o.rotation.z=-w*.035*(1+Math.sin(this.t*14)*.5);const e=o.position.x-this.back;this.tip.position.set(e-.11,.36,0);this.rod.position.set(e-1.4,.4,0);return !on&&this.v<.02}
  over(dt,t){if(!this.fv){this.fv=new V3(.5,0,0);this.w=.4}const o=this.o;if(o.rotation.z>-1.05){this.w+=7*dt;o.rotation.z-=this.w*dt;o.position.x+=.7*dt}else{this.fv.y-=15*dt;this.fv.x=1.1;o.position.addScaledVector(this.fv,dt);o.rotation.z-=this.w*dt*.5}if(o.position.y<FY+.6){o.position.y=FY+.6;if(!this.hit){this.hit=1;this.G.snd(o.m.n==='kettle'||o.m.n==='hammer'?'clang':'thud',.8);this.G.kick(.02)}this.fv.y*=-.2;this.w*=.3}}
  reset(){this.hit=0}
  gap(p){return mm((1-p)*this.L)}
  views(){return[[[[-this.L-3.2,0,0],[2.6,0,0],[-this.L-2.6,2.7,0],[2.4,2.7,0]],this.G.tall?.8:.4,.24],[[[-2.4,2.3,0],[2.4,2.3,0],[-2.2,-.7,1],[2.2,-.7,1]],this.G.tall?.55:.3,.12]]}
  loop=['roll',.45];vol(){return cl(this.v)}rate(){return .5+this.v*.2}};
C.clock=class{async load(G){this.G=G;const st=this.st=new THREE.Group();this.o=await put('clock',4.2,{by:'y'});this.o.position.set(TX,0,0);this.sh=new THREE.Group();this.sh.add(this.o);st.add(this.sh);st.updateMatrixWorld(true);const hs={};meshes(this.o).forEach(m=>{let n=m.name+' '+(m.parent?.name||'');if(/second_hand/.test(n))hs.s=m;else if(/minute_hand/.test(n))hs.m=m;else if(/houd_hand|hour/.test(n))hs.h=m;if(m.material.name.includes('Glass')){m.material.transparent=true;m.material.opacity=.08;m.castShadow=false}});
    // 針は根元を中心に回す。根元は3本の針が重なるところ
    const bx=m=>new THREE.Box3().setFromObject(m,true),a=bx(hs.s),b=bx(hs.m),c=bx(hs.h),ct=a.getCenter(new V3());for(const n of['x','y'])ct[n]=(Math.max(a.min[n],b.min[n],c.min[n])+Math.min(a.max[n],b.max[n],c.max[n]))/2;this.c=ct;
    this.H={};for(const k in hs){const m=hs[k],g=new THREE.Group(),v=new V3;g.position.copy(ct);st.add(g);g.updateMatrixWorld(true);g.attach(m);m.updateMatrixWorld(true);let far=0,an=0;const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).sub(ct);const d=Math.hypot(v.x,v.y);if(d>far){far=d;an=Math.atan2(v.x,v.y)}}g.a0=an;this.H[k]=g;g.far=far;this.sh.attach(g)}
    const sg=this.H.s,rm=std({color:'#d42a18',roughness:.4});sg.children[0].visible=false;sg.a0=0;const hd=new THREE.Mesh(new THREE.BoxGeometry(.045,this.H.m.far*1.28,.02),rm);hd.position.set(0,this.H.m.far*.44,.05);const kn=new THREE.Mesh(new THREE.CylinderGeometry(.085,.085,.05,24),rm);kn.rotation.x=Math.PI/2;kn.position.z=.05;sg.add(hd,kn);[hd,kn].forEach(m=>m.castShadow=true);this.R=this.H.m.far}
  set(k,a){this.H[k].rotation.z=this.H[k].a0-a}
  begin(r){this.a0=mix(.22,.5,r())*Math.PI*2;this.a=this.a0;this.v=0;this.t=0;this.n=0;const h=r()*12;this.set('h',h/12*6.283);this.set('m',(h%1)*6.283);this.sh.rotation.set(0,0,0);this.sh.position.set(0,0,0);this.step(0,false,1)}
  step(dt,on,k){this.t+=dt;this.v=ease(this.v,on?1.75*k:0,dt,on?.1:.018);this.a+=this.v*dt;this.p=(this.a-this.a0)/(Math.PI*2-this.a0);this.set('s',this.a);const n=Math.floor(this.a/(Math.PI/30)*.5);if(n!==this.n){this.n=n;if(on)this.G.snd('tick',.7,1)}return !on&&this.v<.03}
  over(dt,t){if(!this.rg){this.rg=1;this.G.snd('ring',.8)}const j=Math.exp(-t*.8)*.05;this.sh.position.set(Math.sin(t*90)*j,Math.abs(Math.sin(t*70))*j*1.2,0)}
  reset(){this.rg=0}
  gap(p){return ((1-p)*(Math.PI*2-this.a0)/(Math.PI*2)*60).toFixed(2)+'秒'}
  views(){const y=this.o.dim.y,c=this.c,R=this.R*1.5;return[[[[TX-1.7,0,0],[TX+1.7,0,0],[TX-1.7,y,0],[TX+1.7,y,0]],-.22,.1],[[[c.x-R*.7,c.y-R*.2,c.z],[c.x+R*.7,c.y-R*.2,c.z],[c.x-R*.7,c.y+R*.95,c.z],[c.x+R*.7,c.y+R*.95,c.z]],-.06,.04]]}};
const VX=9;
const VASE=[['vase',3.1],['jug',2.6],['bust',3]];
C.vase=class{async load(G){this.G=G;const st=this.st=new THREE.Group();this.it=[];const rm=std({color:'#b99a6b',roughness:.95,map:canvasTex(16,64,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.strokeStyle='#8b7450';x.lineWidth=5;for(let i=-16;i<80;i+=11){x.beginPath();x.moveTo(-4,i);x.lineTo(20,i+14);x.stroke()}})});rm.map.wrapS=rm.map.wrapT=THREE.RepeatWrapping;rm.map.repeat.set(2,60);this.rope=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,30,10),rm);this.rope.castShadow=true;st.add(this.rope);this.kn=new THREE.Mesh(new THREE.TorusGeometry(.2,.06,10,24),rm);this.kn.castShadow=true;st.add(this.kn)}
  async prep(r){const i=r()*3|0;if(this.it[i])return;const[n,s]=VASE[i],o=await put(n,s,{ry:n==='bust'?0:.5});o.visible=false;o.n=n;this.st.add(o);this.it[i]=o}
  begin(r){this.it.forEach(o=>o.visible=false);this.o=this.it[r()*3|0];this.o.visible=true;this.Hh=4.3;this.y=0;this.v=0;this.t=0;this.bits=null;this.rope.visible=this.kn.visible=true;this.step(0,false,1)}
  step(dt,on,k){this.t+=dt;if(on)this.v=Math.min(3.7*k,this.v+3*k*k*dt);else this.v=ease(this.v,0,dt,.018);this.y+=this.v*dt;this.p=this.y/this.Hh;const y=FY+this.Hh-this.y,o=this.o,s=on?0:Math.sin(this.t*26)*.02*Math.exp(-(this.st0=(this.st0||0)+dt)*4);if(on)this.st0=0;o.position.set(VX,y+s,0);this.rope.position.set(VX,y+o.dim.y+15.3,0);this.kn.position.set(VX,y+o.dim.y+.12,0);return !on&&this.v<.03}
  over(dt,t){if(!this.bits){this.G.snd('glass',1);this.G.snd('thud',.6);this.G.kick(.03);this.o.position.y=FY;this.bits=shatter(this.st,this.o,34,{up:3.2,out:3,floor:FY});this.kn.position.y=this.rope.position.y-15}flyBits(this.bits,dt)}
  reset(){this.bits?.forEach(b=>{b.removeFromParent();b.geometry.dispose()});this.bits=null}
  gap(p){return mm((1-p)*this.Hh)}
  views(){return[[[[VX-1.9,FY,0],[VX+1.9,FY,0],[VX-1.7,FY+this.Hh+3.1,0],[VX+1.7,FY+this.Hh+3.1,0]],-.3,.09],[[[VX-1.7,FY-.15,.8],[VX+1.7,FY-.15,.8],[VX-1.6,FY+2.1,0],[VX+1.6,FY+2.1,0]],-.3,.05]]}
  loop=['roll',.5];vol(){return cl(this.v/4)}rate(){return .9+this.v*.2}};
C.croissant=class{async load(G){this.G=G;const st=this.st=new THREE.Group();this.pan=await put('pan',5.4,{ry:Math.PI/2+.5});this.pan.position.set(TX+.9,0,-.35);st.add(this.pan);st.updateMatrixWorld(true);this.o=await put('croissant',2.7);st.add(this.o);const rc=new THREE.Raycaster(),ms=meshes(this.pan),x=TX-.05;let best=[TX,0,9];const bx=new THREE.Box3().setFromObject(this.pan,true);for(let a=bx.min.x;a<bx.max.x;a+=.15)for(let b=bx.min.z;b<bx.max.z;b+=.15){rc.set(new V3(a,5,b),new V3(0,-1,0));const h=rc.intersectObjects(ms,false)[0];if(h&&h.point.y<.35){let ok=9;for(let i=0;i<12;i++){const d=new V3(Math.cos(i*.5236),0,Math.sin(i*.5236));rc.set(new V3(a,h.point.y+.12,b),d);const q=rc.intersectObjects(ms,false)[0];ok=Math.min(ok,q?q.distance:0)}if(ok>(this.ok||0)){this.ok=ok;best=[a,h.point.y,b]}}}this.at=new V3(...best);this.at.y+=.22;this.o.position.copy(this.at);this.o.rotation.y=.35;this.mt=meshes(this.o)[0].material;this.sm=new Smoke(st,26)}
  begin(r){this.v=0;this.f=0;this.t=0;this.step(0,false,1)}
  col(p){const s=[[0,1.5,2.0,2.7],[.45,1.35,1.45,1.5],[.75,1.05,.9,.7],[.92,.62,.42,.28],[1,.36,.22,.14],[1.4,.04,.035,.03]];let i=0;while(i<s.length-2&&p>s[i+1][0])i++;const a=s[i],b=s[i+1],t=cl((p-a[0])/(b[0]-a[0]));this.mt.color.setRGB(mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t));const g=mix(.86,1.04,ss(0,.7,p));this.o.scale.set(g,g*mix(.82,1.06,ss(0,.7,p)),g)}
  step(dt,on,k){this.t+=dt;this.f=ease(this.f,on?1:0,dt,on?.15:.05);this.v+=this.f*.35*k*dt;this.p=this.v;this.col(this.p);this.sm.tick(dt,this.f*mix(3,20,ss(.6,1,this.p)),new V3(this.at.x,this.at.y+.8,this.at.z),this.p>.88?0xb5aca2:0xffffff,1.4);return !on&&this.f<.02}
  over(dt,t){this.p=Math.min(1.4,this.p+dt*.6);this.col(this.p);if(!this.b){this.b=1;this.G.snd('soft',.8)}this.sm.tick(dt,26,new V3(this.at.x,this.at.y+.8,this.at.z),0x3a3634,1.6)}
  reset(){this.b=0}
  gap(p){return ((1-p)/.35).toFixed(2)+'秒'}
  views(){const a=this.at;return[[[[a.x-2.3,0,a.z+2],[a.x+3.2,0,a.z],[a.x-2,1.6,a.z-1],[a.x+2,2.2,a.z]],-.1,.9],[[[a.x-1.5,.1,a.z+.8],[a.x+1.5,.1,a.z+.8],[a.x-1.4,1.3,a.z],[a.x+1.4,1.3,a.z]],-.1,.95]]}
  loop=['fry',.8];vol(){return this.f*mix(.5,1,this.p)}rate(){return .9+.25*this.p}};
C.chest=class{async load(G){this.G=G;const st=this.st=new THREE.Group();this.d=await put('duck',1.7,{by:'y',ry:G.dbg?.duck??-.6});this.d.position.set(TX,0,0);this.o=await put('chest',3.5,{by:'x'});st.add(this.d,this.o);const cm=std({color:'#6d6a66',metalness:.9,roughness:.4});this.ch=new THREE.Group();const g=new THREE.TorusGeometry(.13,.04,8,16);const im=new THREE.InstancedMesh(g,cm,60),M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler();for(let i=0;i<60;i++){E.set(0,i%2?Math.PI/2:0,0);M.compose(new V3(0,i*.2,0),Q.setFromEuler(E),new V3(.8,1.15,.8));im.setMatrixAt(i,M)}im.castShadow=true;im.frustumCulled=false;this.ch.add(im);st.add(this.ch);const sl=std({color:'#54504b',metalness:.7,roughness:.5});this.sl=new THREE.Group();for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,2.1,8),sl);m.position.set(s*.8,.55,0);m.rotation.z=s*.98;m.castShadow=true;this.sl.add(m)}st.add(this.sl);this.top=this.d.dim.y}
  begin(r){this.Hh=3.7;this.y=0;this.v=0;this.t=0;this.ph=r()*6.28;this.sp=mix(2.4,4,r());this.d.scale.set(1,1,1);this.hit=0;this.c=0;this.step(0,false,1)}
  pose(y){const s=Math.sin(this.t*1.6)*.012;this.o.position.set(TX,y,0);this.o.rotation.z=s;this.sl.position.set(TX,y+this.o.dim.y,0);this.ch.position.set(TX,y+this.o.dim.y+1.2,0)}
  step(dt,on,k){this.t+=dt;this.v=ease(this.v,on?1.35*k*(1+.6*Math.sin(this.t*this.sp+this.ph)):0,dt,on?.12:.05);this.y+=this.v*dt;this.p=this.y/this.Hh;this.pose(this.top+this.Hh-this.y);if(this.v>.1){this.c-=dt*this.v;if(this.c<0){this.c=.32;this.G.snd('chain',.4,1.1)}}return !on&&this.v<.03}
  over(dt,t){if(!this.hit){this.hit=1;this.vy=2.5;this.py=this.top;this.G.snd('quack',1)}if(this.hit<3){this.vy+=16*dt;this.py-=this.vy*dt;const m=this.top*.22;if(this.py<m){this.py=m;this.vy*=-.22;if(this.hit===1){this.hit=2;this.G.snd('thud',1);this.G.kick(.03)}else if(Math.abs(this.vy)<.5)this.hit=3}}const q=cl(this.py/this.top);this.d.scale.set(1+.55*(1-q),q,1+.55*(1-q));this.pose(this.py)}
  reset(){this.d.scale.set(1,1,1)}
  gap(p){return mm((1-p)*this.Hh)}
  views(){const y=this.top;return[[[[TX-2.2,0,0],[TX+2.2,0,0],[TX-2,y+6.6,0],[TX+2,y+6.6,0]],-.35,.1],[[[TX-1.7,0,.6],[TX+1.7,0,.6],[TX-1.6,y+1.3,0],[TX+1.6,y+1.3,0]],-.3,.04]]}};
// ---- 舞台
const GRP={vase:'floor'};
export class Game{
  constructor(c){this.c=c;this.el=c.el;this.lite=c.S.quality!=='high';this.dbg=c.dbg;this.snd=c.snd;const s=this.s=new Stage(c.el,{env:'room',quality:c.S.quality,exposure:1.05,motion:c.S.camMove==='full'});this.s.inset=[150,16,110,16];s.ready.then(t=>{if(t){s.scene.background=t;s.scene.backgroundBlurriness=.16;s.scene.backgroundIntensity=.62}});s.scene.environmentIntensity=.95;s.scene.environmentRotation.y=s.scene.backgroundRotation.y=(this.dbg?.rot??4.1);s.cam.fov=30;
    this.sunA=s.sun([TX+5,11,7],{i:2.6,c:'#fff0d8',ext:9.5,far:30,soft:5,t:[TX+2,-1,0]});this.sunB=s.sun([VX+4,FY+11,7],{i:2.6,c:'#fff0d8',ext:6,far:26,soft:5,t:[VX,FY+1,0]});
    const wm=phy({map:tex('wood',2.4,1),normalMap:tex('wood_n',2.4,1,false),roughnessMap:tex('wood_r',2.4,1,false),color:'#dba765',roughness:.7,clearcoat:.25,clearcoatRoughness:.35});this.table=s.add(new RoundedBoxGeometry(18,.55,9,5,.09),wm,-9,-.275,0);const lg=new RoundedBoxGeometry(.7,7,.7,3,.06);[[-.8,3.7],[-.8,-3.7]].forEach(([x,z])=>s.add(lg,wm,x,-4.05,z));
    const fm=std({map:tex('floor',7,7),normalMap:tex('floor_n',7,7,false),roughnessMap:tex('floor_r',7,7,false),roughness:.9,transparent:true,alphaMap:canvasTex(256,256,(x,w)=>{const g=x.createRadialGradient(128,128,40,128,128,127);g.addColorStop(0,'#fff');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(0,0,w,w)},false)});const f=s.add(new THREE.PlaneGeometry(52,52),fm,4,FY,0,{cast:false});f.rotation.x=-Math.PI/2;
    this.o={};this.cur=null;s.tick=dt=>this.tick(dt);s.onSize=()=>this.frame()}
  async get(k){return this.o[k]??=(async()=>{const o=new C[k]();await o.load(this);o.st.visible=false;this.s.scene.add(o.st);o.k=k;return o})().catch(e=>{delete this.o[k];throw e})}
  // 次のお題を先に用意する(読み込みと描画の準備)
  async ready(k,seed){const o=await this.get(k);await o.prep?.(rng(seed));if(this.dead)return o;if(!o.cp||o.prep){o.cp=1;await this.s.ready;await this.s.r.compileAsync?.(o.st,this.s.cam,this.s.scene).catch(()=>{})}return o}
  kick(a){this.s.kick(a);this.c.vibe?.(40)}
  async show(k,seed){const r=rng(seed),o=await this.ready(k,seed);if(this.dead)return null;if(this.cur&&this.cur!==o)this.cur.st.visible=false;this.cur?.reset();o.reset();o.begin(r);o.st.visible=true;this.cur=o;this.zo=0;this.sunA.visible=GRP[k]!=='floor';this.sunB.visible=!this.sunA.visible;this.frame();this.s.cut(this.vw[0]);this.state='ready';return o}
  frame(){if(!this.cur||!this.s.w)return;this.tall=this.s.w<this.s.h;const v=this.cur.views();this.vw=v.map(([p,a,e])=>this.s.shot(p,a,e))}
  tick(dt){const o=this.cur;if(!o)return;this.c.tick?.(dt);const z=this.state==='run'?ss(.15,1,o.p)*.8:this.state==='ready'?0:this.state==='over'?.45:1,[a,b]=this.vw,g={};for(const k in a)g[k]=mix(a[k],b[k],z);this.s.follow(g,dt,this.state==='run'?.3:.5)}
  destroy(){this.dead=true;this.s.destroy()}
}
// ホームにいるあいだに読んでおく物
export const warm=()=>{for(const n of['tea','car','chest','duck'])glb(n).catch(()=>{});for(const n of['wood','wood_n','wood_r','floor','floor_n','floor_r'])new Image().src=`tex/${n}.webp`;fetch('tex/room.hdr').catch(()=>{})};
