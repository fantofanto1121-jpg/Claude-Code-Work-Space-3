import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {Snakes,textures,NS,PN,DS} from './skin.js';
import {Save,SK,PW,NAMES,st} from './data.js';
import {audio,sfx,music,stop,rate,vib,set} from './sound.js';
import {UI} from './ui.js';
const rnd=(a,b)=>a+Math.random()*(b-a),irnd=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,wrap=a=>{while(a>Math.PI)a-=6.28318;while(a<-Math.PI)a+=6.28318;return a};
const R0=105,MAXS=26,G=window.__run={state:'load',t:0,ts:1,mode:'free'},save=G.save=new Save(),cv=document.querySelector('#cv');
// ---- 描画
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,1,400);S.background=new THREE.Color('#b98f5e');S.fog=new THREE.Fog('#c79c69',60,170);
S.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.55;
const hemi=new THREE.HemisphereLight('#dfe9ff','#a07a4c',1.1),sun=new THREE.DirectionalLight('#ffe2b4',3.3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;S.add(hemi,sun,sun.target);
G.R=R;G.S=S;G.cam=null;
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),TL=new THREE.TextureLoader();
const bake=(sc,M)=>{for(const o of[...sc.children]){o.updateMatrixWorld(true);const out=[];o.traverse(m=>{if(!m.isMesh)return;const g=m.geometry.clone();for(const k in g.attributes){const a=g.attributes[k],n=a.itemSize,f=new Float32Array(a.count*n);for(let i=0;i<a.count;i++)for(let c=0;c<n;c++)f[i*n+c]=a.getComponent(i,c);g.setAttribute(k,new THREE.BufferAttribute(f,n))}g.applyMatrix4(m.matrixWorld);out.push([g,m.material])});M[o.name]=out}};
const M={};let SN;
// ---- 地面: 石畳が砂に半分うもれた遺跡。縁の外は色が沈む
const UG={uR:{value:R0},uT:{value:0}};
async function ground(){const L=(n,s)=>TL.loadAsync(`t/${n}.webp`).then(t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(s)t.colorSpace=THREE.SRGBColorSpace;return t});const[cd,cn,sd,sn]=await Promise.all([L('cob_d',1),L('cob_n'),L('sand_d',1),L('sand_n')]);
  const m=new THREE.MeshStandardMaterial({map:cd,normalMap:cn,roughness:.95,envMapIntensity:.4});m.onBeforeCompile=q=>{Object.assign(q.uniforms,UG,{sD:{value:sd},sN:{value:sn}});q.vertexShader='varying vec2 gP;\n'+q.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\ngP=(modelMatrix*vec4(position,1.)).xz;');
    q.fragmentShader=`varying vec2 gP;uniform sampler2D sD,sN;uniform float uR,uT;float gh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}float gM;\n`+q.fragmentShader.replace('#include <map_fragment>',`vec2 cu=gP/15.,su=gP/11.;vec3 cc=texture2D(map,cu).rgb,ss=texture2D(sD,su).rgb*vec3(1.12,.95,.76);float lum=dot(cc,vec3(.33));float q0=gn(gP*.045+3.)*.62+gn(gP*.13)*.26+gn(gP*.5)*.12;gM=smoothstep(.40,.60,q0+(lum-.22)*.5);vec3 gc=mix(ss,cc*vec3(1.,.9,.78),gM);gc*=.86+.28*gn(gP*.02+7.);float rr=length(gP)-uR;gc=mix(gc,gc*vec3(.42,.2,.13),smoothstep(-.5,3.,rr)*.85);gc=mix(gc,vec3(.62,.12,.05),smoothstep(.9,.0,abs(rr))*.75);diffuseColor.rgb*=gc;`)
      .replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;','vec3 mapN=mix(texture2D(sN,gP/11.).xyz*2.-1.,texture2D(normalMap,gP/15.).xyz*2.-1.,gM);')};
  const g=new THREE.PlaneGeometry(600,600).rotateX(-Math.PI/2);g.attributes.uv.array.forEach((v,i,a)=>a[i]=v*40);const o=new THREE.Mesh(g,m);o.receiveShadow=true;S.add(o)}
const inst=(k,n,sh=1)=>M[k].map(([g,m])=>{const i=new THREE.InstancedMesh(g,m,n);i.count=0;i.frustumCulled=false;i.castShadow=!!sh;i.receiveShadow=true;S.add(i);return i});
const SCN=[];function scenery(){const o=new THREE.Object3D(),put=(k,L)=>{const p=inst(k,L.length,!/cliff/.test(k));SCN.push({p,l:L.map(([x,z,s,r])=>{o.position.set(x,-.05,z);o.rotation.set(0,r,0);o.scale.setScalar(s);o.updateMatrix();return{x,z,m:o.matrix.clone()}})});p.forEach(m=>{if(['shrub_03','quiver_tree_02'].includes(k)){m.material.alphaTest=.4;m.material.transparent=false;m.material.side=THREE.DoubleSide}})};
  const ring=(n,r0,r1,s0,s1,off=0)=>Array.from({length:n},(_,i)=>{const a=(i+off+rnd(-.3,.3))/n*6.283,r=R0+rnd(r0,r1);return[Math.cos(a)*r,Math.sin(a)*r,rnd(s0,s1),rnd(0,6.3)]});
  put('namaqualand_boulder_02',ring(20,7,13,.8,1.3));put('namaqualand_boulder_03',ring(22,6,15,.7,1.4,.5));put('namaqualand_boulder_05',ring(26,5,14,.7,1.4,.25));put('namaqualand_boulder_06',ring(18,8,18,.8,1.4,.7));put('namaqualand_cliff_01',ring(16,24,34,1,1.6));
  const sw=(n,r,s,off)=>Array.from({length:n},(_,i)=>{const a=(i+off)/n*6.283;return[Math.cos(a)*(R0+r),Math.sin(a)*(R0+r),s,-a-Math.PI/2]});put('horse_statue_01',sw(4,9,1.5,.12));put('marble_bust_01',sw(6,8,1.35,.4));put('concrete_cat_statue',sw(6,7,1.4,.75));put('quiver_tree_02',ring(14,12,24,.8,1.5,.33));put('shrub_03',[...ring(40,3,12,.8,1.7),...Array.from({length:34},()=>{const a=rnd(0,6.3),r=Math.sqrt(Math.random())*(R0-8);return[Math.cos(a)*r,Math.sin(a)*r,rnd(.35,.6),rnd(0,6)]})])}
// ---- えさ
const FD=[['food_lime_01',1,.62],['food_lychee_01',1,.6],['lemon',1.5,.7],['food_apple_01',2.5,.8],['food_pomegranate_01',5,1],['coin',3,1]],FMAX=1400,food=[],fgrid=new Map(),CELL=6,ck=(x,z)=>(Math.floor(x/CELL)+99)*400+Math.floor(z/CELL)+99;let FI=[],rats=[],vases=[],RI,VI;
const addF=(k,x,z,v=1)=>{if(food.length>=FMAX)return;const f={k,x,z,m:FD[k][1]*v,s:rnd(.9,1.15)*Math.pow(v,.25),r:rnd(0,6),t:0,by:null};food.push(f);const c=ck(x,z);let l=fgrid.get(c);l||fgrid.set(c,l=[]);l.push(f);f.c=c;return f};
const delG=f=>{const l=fgrid.get(f.c);if(l){const i=l.indexOf(f);if(i>=0){l[i]=l.at(-1);l.pop()}}};
const rp=(m=4)=>{const a=rnd(0,6.283),r=Math.sqrt(Math.random())*(G.rad-m);return[Math.cos(a)*r,Math.sin(a)*r]};
const seed=()=>{const[x,z]=rp();const k=pick([0,0,0,1,1,1,2,2,3,4,3].slice(0,11));if(Math.random()<.35){const n=irnd(3,6),a=rnd(0,6);for(let i=0;i<n;i++)addF(k,x+Math.cos(a)*i*1.3,z+Math.sin(a)*i*1.3)}else addF(k,x,z)};
const target=520;
// ---- 粒と文字
const PN2=300,pp=Array.from({length:PN2},()=>({t:0})),pg=new THREE.BufferGeometry(),pa=new Float32Array(PN2*3),pc=new Float32Array(PN2*4),ps=new Float32Array(PN2);pg.setAttribute('position',new THREE.BufferAttribute(pa,3));pg.setAttribute('col',new THREE.BufferAttribute(pc,4));pg.setAttribute('sz',new THREE.BufferAttribute(ps,1));
const pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:800}},vertexShader:'attribute float sz;attribute vec4 col;varying vec4 c;uniform float h;void main(){c=col;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=sz*h/max(.5,-p.z);}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*smoothstep(1.,.15,d));}'}),pts=new THREE.Points(pg,pm);pts.frustumCulled=false;S.add(pts);const cc=new THREE.Color();
function dust(x,z,n,sp,c='#d9bd8c',sz=1,y=.4){cc.set(c);for(let i=0;i<n;i++){const p=pp.find(p=>p.t<=0);if(!p)return;Object.assign(p,{t:rnd(.35,.8),x,y,z,vx:rnd(-1,1)*sp,vy:rnd(.1,.8)*sp,vz:rnd(-1,1)*sp,s:sz*rnd(.5,1.2),r:cc.r,g:cc.g,b:cc.b});p.l=p.t}}
function parts(dt){for(let i=0;i<PN2;i++){const p=pp[i];if(p.t>0){p.t-=dt;const k=Math.exp(-3*dt);p.vx*=k;p.vy*=k;p.vz*=k;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const q=Math.max(0,p.t/p.l);pa.set([p.x,p.y,p.z],i*3);pc.set([p.r,p.g,p.b,q*.6],i*4);ps[i]=p.s*(1.6-q*.6)}else ps[i]=0}for(const k in pg.attributes)pg.attributes[k].needsUpdate=true}
// ---- 蛇
const len=m=>Math.min(150,5.5+Math.pow(m,.70)*1.02),rad=m=>Math.min(1.75,.46+Math.sqrt(m)*.036),SP=11.5,BS=1.9;
let sn=[],me=null,rows=[],grid=new Map();const GC=4,gk=(x,z)=>(Math.floor(x/GC)+99)*500+Math.floor(z/GC)+99;
function spawn(o){const row=rows.pop();if(row===undefined)return null;const s=Object.assign({row,hi:0,e:0,m:10,ph:0,a:0,ta:0,sp:SP,boost:false,pow:{},kills:0,k:1,think:Math.random()*.1,sk:0,x:0,z:0,name:'',inv:1.5,eat:0},o);s.L=len(s.m);s.r=rad(s.m);const d=SN.data,b=row*PN*2;
  // 体は後ろへ、ゆるく曲げて置く
  let x=s.x,z=s.z,a=s.a+Math.PI,cv=rnd(-.05,.05);for(let i=0;i<PN;i++){x+=Math.cos(a)*DS;z+=Math.sin(a)*DS;a+=cv*DS;if(i%40===39)cv=rnd(-.09,.09);const j=b+((PN-i)&(PN-1))*2;d[j]=x;d[j+1]=z}s.hi=0;sn.push(s);return s}
function free(x,z,r=14){for(const s of sn){if(s.dead)continue;if((s.x-x)**2+(s.z-z)**2<r*r*2)return false}return!hitAt(x,z,r*.5,null)}
function bot(big){let x,z,i=0;do[x,z]=rp(16);while(!free(x,z)&&++i<14);const used=sn.map(s=>s.name),q=Math.random();return spawn({x,z,a:rnd(0,6.28),name:pick(NAMES.filter(n=>!used.includes(n))),sk:irnd(0,NS-1),m:big?(q<.5?rnd(12,45):q<.85?rnd(45,190):rnd(190,620)):rnd(10,40),ai:{g:null,brave:rnd(.1,1),wild:rnd(0,1)}})}
const at=(s,d,o)=>{const D=SN.data,b=s.row*PN*2;if(d<s.e){const t=d/Math.max(s.e,1e-4),j=b+(s.hi&(PN-1))*2;o[0]=lerp(s.x,D[j],t);o[1]=lerp(s.z,D[j+1],t)}else{const t=(d-s.e)/DS,k=Math.floor(t),f=t-k,i=b+((s.hi-k)&(PN-1))*2,j=b+((s.hi-k-1)&(PN-1))*2;o[0]=lerp(D[i],D[j],f);o[1]=lerp(D[i+1],D[j+1],f)}return o};
const q2=[0,0];
function rebuild(){grid.clear();for(const s of sn){if(s.dead)continue;const st=Math.max(.6,s.r*.7);for(let d=s.r*1.2;d<s.L-s.r*.6;d+=st){at(s,d,q2);const k=gk(q2[0],q2[1]);let l=grid.get(k);l||grid.set(k,l=[]);const w=d>s.L*.6?Math.pow((s.L-d)/(s.L*.4),.6):1;l.push(q2[0],q2[1],s.r*w*.95,s)}}}
// その場所にある他の蛇の体までの余白(いちばん近いもの)
let hs=null;function gapAt(x,z,not,cut=5){let b=cut;hs=null;const gx=Math.floor(x/GC),gz=Math.floor(z/GC);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const l=grid.get((gx+i+99)*500+gz+j+99);if(l)for(let k=0;k<l.length;k+=4){if(l[k+3]===not)continue;const d=Math.hypot(l[k]-x,l[k+1]-z)-l[k+2];if(d<b){b=d;hs=l[k+3]}}}return b}
const hitAt=(x,z,r,not)=>gapAt(x,z,not)<r;
function brain(s){const A=s.ai,look=7+s.r*5;let gx,gz,w=1;s.boost=false;
  // ねらい
  if(A.hunt&&(A.hunt.dead||A.ht<0||Math.random()<.02))A.hunt=null;if(!A.hunt&&s.m>30&&Math.random()<.03*A.brave){const c=sn.filter(o=>o!==s&&!o.dead&&o.m<s.m*2.5&&(o.x-s.x)**2+(o.z-s.z)**2<900);if(c.length){A.hunt=pick(c);A.ht=rnd(3,7)}}
  if(A.hunt){const o=A.hunt;A.ht-=.1;const d=Math.hypot(o.x-s.x,o.z-s.z),t=clamp(d/12,.5,1.8);gx=o.x+Math.cos(o.a)*(o.sp*t+4);gz=o.z+Math.sin(o.a)*(o.sp*t+4);w=1.4;s.boost=d<17&&s.m>25&&A.brave>.35}
  else{let b=0;A.g=null;const cx=Math.floor(s.x/CELL),cz=Math.floor(s.z/CELL),n=s.m>150?4:3;for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const l=fgrid.get((cx+i+99)*400+cz+j+99);if(!l||!l.length)continue;let m=0,f=l[0];for(const q of l)m+=q.m;const d=Math.hypot(f.x-s.x,f.z-s.z)+4,ang=Math.abs(wrap(Math.atan2(f.z-s.z,f.x-s.x)-s.a)),v=m/(d*(1+ang*.7));if(v>b){b=v;A.g=f}}if(A.g){gx=A.g.x;gz=A.g.z;if(b>3.5&&s.m>25&&A.wild>.3)s.boost=true}else{gx=s.x+Math.cos(s.a+rnd(-1,1))*20;gz=s.z+Math.sin(s.a+rnd(-1,1))*20}}
  const ga=Math.atan2(gz-s.z,gx-s.x);let best=-1e9,ba=s.a,fr=0;for(const o of[0,.35,-.35,.75,-.75,1.25,-1.25,1.9,-1.9,2.7]){const a=s.a+o,c=Math.cos(a),n=Math.sin(a);let d=s.r*1.5;const k=s.r*.9+.7;for(;d<look;d+=1.7){const x=s.x+c*d,z=s.z+n*d;if(x*x+z*z>(G.rad-1.5-s.r)**2||gapAt(x,z,s)<k)break}const f=Math.min(1,d/look);if(!o)fr=f;const v=f*3.2+(f>=1?1.2:0)+Math.cos(a-ga)*w-Math.abs(o)*.1;if(v>best)best=v,ba=a}
  s.ta=ba;if(fr<.45){s.boost=false;if(best<1.7&&s.m>14)s.boost=Math.random()<.4}
  if(Math.hypot(s.x,s.z)>G.rad-9)s.ta=lerp(0,wrap(Math.atan2(-s.z,-s.x)-s.a),.7)+s.a;
  // 弱い相手はときどき判断をまちがえる
  if(Math.random()<.004*(1.2-A.brave))s.ta+=rnd(-1.4,1.4)}
function grow(s,m){s.m+=m*(s.pow.twice>0?2:1);s.gulp=1;if(s===me){run.gain+=m;run.size=Math.max(run.size,Math.floor(s.m))}}
function eatF(s,f,i){f.by=s;f.t=0;delG(f)}
function die(s,by,why){if(s.dead)return;if(s.pow.guard>0||s===me&&G.god){s.pow.guard=0;s.inv=2;s.a+=Math.PI*.8;s.ta=s.a;if(s===me){sfx('impact',1.2,.9);shake=.5;ui.toast('鉄の鱗が守った');vib(80)}dust(s.x,s.z,18,6,'#c9d2da',1.2);return}
  s.dead=.001;const seen=me&&(s.x-me.x)**2+(s.z-me.z)**2<2200;const drop=Math.min(s.m*.72,420),n=clamp(Math.floor(s.L/1.15),6,75),v=drop/n;for(let i=0;i<n;i++){at(s,(i+.5)/n*s.L,q2);const x=q2[0]+rnd(-.6,.6)*s.r,z=q2[1]+rnd(-.6,.6)*s.r;if(x*x+z*z<(G.rad-1)**2){const f=addF(5,x,z,1);if(f){f.m=v;f.s=clamp(.75+v*.07,.8,1.5)}}if(seen&&i%3===0)dust(q2[0],q2[1],2,3,'#dcc394',1.5+s.r)}
  if(seen&&s!==me)sfx('impact',rnd(.85,1.1),.45);
  if(by&&by!==s){by.kills++;if(by===me){run.kill++;run.streak=G.t-run.kt<9?run.streak+1:1;run.kt=G.t;const c=8+Math.min(60,Math.floor(s.m/8));run.coin+=c;ui.kill(s.name,run.streak,c);sfx('level_up',.95+run.streak*.07,.8);slow=.3;shake=.3;vib(60)}else if(s===me)run.by=by.name}
  if(s===me){run.why=why;sfx('hurt',1,.9);sfx('impact',.8,1);vib(220);shake=.9;G.ts=.3;stop()}}
let run=null,shake=0,slow=0,tick=0;const joy={x:0,y:0,on:false,id:null,ox:0,oy:0,b:false,mouse:false};
function step(dt){G.t+=dt;
  if(G.mode==='last'&&G.state==='play'&&run.time>12)G.rad=Math.max(13,G.rad-dt*(.52+run.time*.0012));UG.uR.value=G.rad;
  for(const s of sn){if(s.dead){s.dead+=dt;s.k=Math.max(0,1-s.dead*2.4);s.y=-s.dead*1.6*s.r;continue}
    if(s.ai&&(s.think-=dt)<0){s.think=.09+Math.random()*.05;brain(s)}
    for(const k in s.pow)if(s.pow[k]>0)s.pow[k]-=dt;s.inv-=dt;const bo=s.boost&&(s.m>12||s.pow.wind>0);const v=(SP+Math.min(1.6,s.m*.002))*(bo?BS:1);s.sp+=(v-s.sp)*Math.min(1,dt*(s===me?20:7));
    const tr=s===me?(7.4-Math.min(2.2,(s.r-.5)*1.8))*(bo?.85:1):(5.2-Math.min(2.2,s.r*1.25))*(bo?.86:1),da=wrap(s.ta-s.a);if(s===me){s.w=(s.w||0)+(clamp(da*17,-tr,tr)-(s.w||0))*(1-Math.exp(-dt*34));let q=s.w*dt;if(q*da>0&&Math.abs(q)>Math.abs(da)){q=da;s.w=0}s.a+=q;s.hy=(s.hy||0)+(clamp(da*.6,-.6,.6)-(s.hy||0))*(1-Math.exp(-dt*30))}else s.a+=clamp(da,-tr*dt,tr*dt);
    const mv=s.sp*dt;s.x+=Math.cos(s.a)*mv;s.z+=Math.sin(s.a)*mv;s.ph+=mv*1.35/s.r;s.e+=mv;const D=SN.data,b=s.row*PN*2;while(s.e>=DS){s.e-=DS;s.hi=(s.hi+1)&(PN-1);D[b+s.hi*2]=s.x-Math.cos(s.a)*s.e;D[b+s.hi*2+1]=s.z-Math.sin(s.a)*s.e}
    if(bo&&!(s.pow.wind>0)){s.m=Math.max(10,s.m-dt*(1.6+s.m*.012));s.bd=(s.bd||0)+dt;if(s.bd>.34){s.bd=0;at(s,s.L-.4,q2);const f=addF(0,q2[0],q2[1]);if(f)f.m=.6}}
    if(bo&&Math.random()<dt*22)dust(s.x-Math.cos(s.a)*2*s.r,s.z-Math.sin(s.a)*2*s.r,1,2,'#dcc394',.9+s.r*.7,.2);
    s.L+=(len(s.m)-s.L)*Math.min(1,dt*3);s.r+=(rad(s.m)-s.r)*Math.min(1,dt*3);s.bo=bo;
    // 食べる
    const mg=s.pow.magnet>0,er=s.r*1.55+(mg?8:.75),hx=s.x+Math.cos(s.a)*s.r*1.4,hz=s.z+Math.sin(s.a)*s.r*1.4,n=Math.ceil(er/CELL);const cx=Math.floor(hx/CELL),cz=Math.floor(hz/CELL);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const l=fgrid.get((cx+i+99)*400+cz+j+99);if(l)for(let k=l.length;k--;){const f=l[k];if((f.x-hx)**2+(f.z-hz)**2<er*er)eatF(s,f)}}}
  rebuild();
  // 当たり
  for(const s of sn){if(s.dead)continue;const fx=s.x+Math.cos(s.a)*s.r*1.5,fz=s.z+Math.sin(s.a)*s.r*1.5;if(fx*fx+fz*fz>G.rad*G.rad){die(s,null,G.mode==='last'?'砂嵐にのまれた':'場外に出た');continue}if(s.inv>0)continue;const g=gapAt(fx,fz,s,3),o=hs;if(g<s.r*.5)die(s,o,o?`${o.name||'あなた'}にぶつかった`:'激突');else if(s===me&&g<s.r*.5+.75&&o){me.gz=(me.gz||0)+dt;if(me.gz>.22&&G.t-run.gzt>1.1){run.gzt=G.t;me.gz=0;run.graze++;run.gc=G.t-run.gl<4?run.gc+1:1;run.gl=G.t;grow(me,1+run.gc);ui.style('かすめ',run.gc);sfx('whoosh',1+run.gc*.08,.6)}}else if(s===me)me.gz=0}
  for(let i=sn.length;i--;)if(sn[i].dead>.9&&sn[i]!==me){rows.push(sn[i].row);sn.splice(i,1)}
  // えさの動き
  for(let i=food.length;i--;){const f=food[i];f.t+=dt;if(f.by){const s=f.by;if(s.dead){food[i]=food.at(-1);food.pop();continue}const hx=s.x+Math.cos(s.a)*s.r*2,hz=s.z+Math.sin(s.a)*s.r*2,k=Math.min(1,dt*(9+f.t*50));f.x+=(hx-f.x)*k;f.z+=(hz-f.z)*k;if((f.x-hx)**2+(f.z-hz)**2<s.r*s.r*.7+.1||f.t>.5){grow(s,f.m);if(s===me){run.eat++;run.ec=G.t-run.et<.55?Math.min(16,run.ec+1):0;run.et=G.t;if(f.k===5){run.coin+=.25;sfx('coin',1+run.ec*.04,.4)}else sfx('tap',.9+run.ec*.045,.5)}food[i]=food.at(-1);food.pop()}}}
  while(food.length<target*(G.rad/R0)**2)seed();if(G.mode==='last')for(let i=food.length;i--;){const f=food[i];if(!f.by&&f.x*f.x+f.z*f.z>G.rad*G.rad+30){delG(f);food[i]=food.at(-1);food.pop()}}
  // ネズミと壺
  while(rats.length<7){const[x,z]=rp(12);rats.push({x,z,a:rnd(0,6),t:0,v:0})}for(let i=rats.length;i--;){const r=rats[i];let b=100,n=null;for(const s of sn){if(s.dead)continue;const d=(s.x-r.x)**2+(s.z-r.z)**2;if(d<b)b=d,n=s}r.t-=dt;if(n){const a=Math.atan2(r.z-n.z,r.x-n.x);r.a+=clamp(wrap(a-r.a),-7*dt,7*dt);r.v=lerp(r.v,11.6,dt*5)}else{if(r.t<0){r.t=rnd(.8,2.4);r.b=r.a+rnd(-1.5,1.5);r.g=Math.random()<.6?4:0}r.a+=clamp(wrap((r.b??r.a)-r.a),-3*dt,3*dt);r.v=lerp(r.v,r.g||0,dt*4)}r.x+=Math.cos(r.a)*r.v*dt;r.z+=Math.sin(r.a)*r.v*dt;if(Math.hypot(r.x,r.z)>G.rad-3){r.a=r.b=Math.atan2(-r.z,-r.x);if(Math.hypot(r.x,r.z)>G.rad+1){rats.splice(i,1);continue}}
    if(n&&(n.x+Math.cos(n.a)*n.r*1.5-r.x)**2+(n.z+Math.sin(n.a)*n.r*1.5-r.z)**2<(n.r+.75)**2){grow(n,12+n.m*.02);rats.splice(i,1);if(n===me){run.rat++;ui.style('ネズミ',0,12);sfx('gem',1.1,.8);dust(r.x,r.z,10,3)}}}
  const vm=G.mode==='last'?4:6;while(vases.length<vm){const[x,z]=rp(10);vases.push({x,z,k:pick(['magnet','wind','twice','guard']),r:rnd(0,6)})}for(let i=vases.length;i--;){const v=vases[i];if(v.x*v.x+v.z*v.z>(G.rad-1)**2){vases.splice(i,1);continue}for(const s of sn){if(s.dead)continue;if((s.x+Math.cos(s.a)*s.r*1.3-v.x)**2+(s.z+Math.sin(s.a)*s.r*1.3-v.z)**2<(s.r+1.1)**2){vases.splice(i,1);s.pow[v.k]=PW[v.k].t[s===me?save.d.lv[v.k]:0];dust(v.x,v.z,16,6,'#d9a34a',.8,.8);if(s===me){run.vase++;ui.toast(PW[v.k].n);sfx('impact',1.7,.5);sfx('level_up',1.2,.7)}break}}}
  // 人数
  if(G.mode==='last'){if(G.state==='play'&&!me.dead&&alive()===1&&run.time>2)win()}else if(sn.length<(G.state==='home'?14:23)&&(tick+=dt)>.5){tick=0;bot(false)}}
const alive=()=>sn.reduce((n,s)=>n+(s.dead?0:1),0);
function win(){run.why='最後の1匹';run.win=true;save.d.wins++;run.coin+=120;G.ts=.6;G.state='won';sfx('fanfare');setTimeout(()=>G.end(),1500)}
// ---- 進行
function reset(n,big){for(const s of sn)rows.push(s.row);sn=[];rows=Array.from({length:MAXS},(_,i)=>i);food.length=0;fgrid.clear();rats=[];vases=[];grid.clear();G.rad=R0;me=null;for(let i=0;i<target;i++)seed();for(let i=0;i<n;i++)bot(big)}
G.start=(mode)=>{if(mode)G.mode=mode;audio();const last=G.mode==='last';reset(last?19:0,false);if(!last)for(let i=0;i<22;i++)bot(true);let x,z,i=0;do[x,z]=rp(30);while(!free(x,z,18)&&++i<30);me=spawn({x,z,a:Math.atan2(-z,-x),sk:save.d.sk,m:last?25:save.start,name:'',inv:2.5});me.ta=me.a;if(last)for(const s of sn)if(s.ai)s.m=rnd(18,34);run={time:0,gain:0,size:Math.floor(me.m),kill:0,streak:0,kt:-9,coin:0,eat:0,ec:0,et:0,rat:0,graze:0,gzt:-9,gl:-9,gc:0,vase:0,rankT:0,why:'',by:''};joy.on=joy.b=joy.tap=false;joy.id=joy.b2=null;joy.ut=-999;joy.x=joy.y=0;joy.kb=false;joy.kx=joy.ky=0;dn.clear();G.state='play';G.ts=1;ui.play();music('bgm');sfx('start',1,.7);if(!st.get('tut',0)){const pc=matchMedia('(hover:hover) and (pointer:fine)').matches;ui.tip(pc?'マウスの方向へ進みます。矢印キーでも動かせます':'指を動かした方向へ進みます');setTimeout(()=>G.state==='play'&&ui.tip(pc?'クリックかスペースを押している間は加速':'ボタンか、2回目のタップを押し続けて加速'),4200);setTimeout(()=>{ui.tip('');st.set('tut',1)},9000)}};
G.end=()=>{if(G.state==='over')return;G.state='over';const v=G.mode==='last'?alive()+(me.dead?1:0):0;run.place=v;const best=G.mode==='free'&&run.size>save.d.best;if(best)save.d.best=run.size;run.coin=Math.floor(run.coin)+Math.floor(run.size/12);save.d.coins+=run.coin;const up=save.nextSet();save.write();ui.account?.record(save.d.best,save.d);stop();ui.result(best,up);if(!run.win)sfx(best?'fanfare':'lose')};
G.goHome=()=>{stop();reset(0);for(let i=0;i<13;i++)bot(true);me=null;run=null;const s=spawn({x:0,z:0,a:-2.2,sk:save.d.sk,m:70,name:'',inv:1e9});s.show=true;G.show=s;G.state='home';G.ts=1;ui.home()};
G.preview=i=>{if(G.show)G.show.sk=i};
G.pause=()=>{if(G.state!=='play')return;G.state='pause';stop();ui.pause()};G.resume=()=>{G.state='play';ui.play(1);music('bgm')};G.quit=()=>{G.state='play';G.end()};
G.runData=()=>run;G.art={rat:(x,z,a)=>rats.push({x,z,a,v:0,t:9}),reset,spawn,addF,SN:()=>SN,at,get ct(){return ct},sun};G.me=()=>me;G.sn=()=>sn;G.step=step;
// ---- カメラ
const cp=new THREE.Vector3(0,20,20),ct=new THREE.Vector3(),p3=new THREE.Vector3(),lk=new THREE.Vector3();let zoom=22;
function camera(dt){const land=cv.clientWidth>cv.clientHeight;if(G.cam)return G.cam(cam);
  if(G.state==='home'){const s=G.show,k=land?1.15:1.75,a=G.t*.05+.5;p3.set(s.x+Math.cos(a)*9*k,6.2*k,s.z+Math.sin(a)*9*k);cp.lerp(p3,Math.min(1,dt*3));const q=land?(ui.open?1:-1)*3.4:0;ct.lerp(p3.set(s.x+Math.sin(a)*q,land?.8:(ui.open?-1.6:-.6),s.z-Math.cos(a)*q),Math.min(1,dt*4));cam.fov=40}
  else if(me){const z=(land?23:36)+me.r*(land?11:13)+(me.bo?2:0);zoom+=(z-zoom)*(1-Math.exp(-dt*1.6));const la=joy.mouse||fol()?0:(land?2.2:2.6)*(me.bo?1.5:1),kf=1-Math.exp(-dt*2.6);if(ct.distanceToSquared(p3.set(me.x,0,me.z))>900)lk.set(0,0,0);lk.x+=(Math.cos(me.a)*la-lk.x)*kf;lk.z+=(Math.sin(me.a)*la*1.2-lk.z)*kf;ct.set(me.x+lk.x,0,me.z+lk.z);const s=shake*shake*1.2;cp.set(ct.x+rnd(-s,s),zoom*.93,ct.z+zoom*.5+rnd(-s,s));cam.fov=44}
  shake=Math.max(0,shake-dt*1.6);cam.position.copy(cp);cam.lookAt(ct.x,ct.y,ct.z);cam.updateProjectionMatrix();const v=G.state==='home'?16:zoom*(land?1.25:.95),c=sun.shadow.camera;sun.target.position.set(ct.x,0,ct.z-(G.state==='home'?0:zoom*.1));sun.position.set(ct.x-26,44,ct.z-18);if(Math.abs(c.right-v)>1){c.left=c.bottom=-v;c.right=c.top=v;c.near=1;c.far=110;c.updateProjectionMatrix()}}
const o3=new THREE.Object3D();
function draw(dt){const vx=ct.x,vz=ct.z,vr=(G.state==='home'?55:zoom*1.75)**2,cnt=FD.map(()=>0);for(const f of food){if((f.x-vx)**2+(f.z-vz)**2>vr)continue;const p=FI[f.k],i=cnt[f.k];if(i>=420)continue;const k=f.s*Math.min(1,f.t*5+.05);if(f.k===5){o3.position.set(f.x,.62*k,f.z);o3.rotation.set(0,G.t*2.2+f.r,0)}else{o3.position.set(f.x,FD[f.k][2]*.46*k,f.z);o3.rotation.set(f.r*.7,f.r*3,f.r)}o3.scale.setScalar(k*(f.k===5?1.15:1.35));o3.updateMatrix();for(const m of p)m.setMatrixAt(i,o3.matrix);cnt[f.k]++}FI.forEach((p,k)=>p.forEach(m=>{m.count=cnt[k];m.instanceMatrix.needsUpdate=true}));
  if(Math.hypot(SCN.x-vx,SCN.z-vz)>2.5||SCN.x===undefined||SCN.r!==(vr>3000)){SCN.x=vx;SCN.z=vz;SCN.r=vr>3000;const q=(Math.sqrt(vr)+16)**2;for(const{p,l}of SCN){let i=0;for(const e of l)if((e.x-vx)**2+(e.z-vz)**2<q){for(const m of p)m.setMatrixAt(i,e.m);i++}for(const m of p){m.count=i;m.instanceMatrix.needsUpdate=true}}}
  let n=0;for(const r of rats){o3.position.set(r.x,Math.abs(Math.sin(G.t*20+r.x))*.1*(r.v/8),r.z);o3.rotation.set(0,-r.a+RY,0);o3.scale.setScalar(1.55);o3.updateMatrix();RI.forEach(m=>m.setMatrixAt(n,o3.matrix));n++}RI.forEach(m=>{m.count=n;m.instanceMatrix.needsUpdate=true});
  n=0;for(const v of vases){o3.position.set(v.x,0,v.z);o3.rotation.set(0,v.r+G.t*.6,0);o3.scale.setScalar(.78);o3.updateMatrix();VI.forEach(m=>m.setMatrixAt(n,o3.matrix));n++}VI.forEach(m=>{m.count=n;m.instanceMatrix.needsUpdate=true});
  SN.draw(sn.filter(s=>(s.x-vx)**2+(s.z-vz)**2<(Math.sqrt(vr)+s.L)**2).map(s=>{s.lift=s===me?.25:s.show?.3+.12*Math.sin(G.t*1.3):.08;return s}),G.t);UG.uT.value=G.t}
const RY=Math.PI/2;
let prM=9,pr=1,lt=performance.now(),fps=60,acc=0,hudT=0;
function size(){const w=innerWidth,h=innerHeight;R.setPixelRatio(pr);R.setSize(w,h,false);cam.aspect=w/h;pm.uniforms.h.value=h*pr*1.1;document.body.classList.toggle('land',w>h)}
function loop(now){requestAnimationFrame(loop);const raw=(now-lt)/1000;lt=now;if(raw<=0)return;const real=Math.min(.05,raw);fps=lerp(fps,1/raw,.04);acc+=raw;if(acc>2.5&&document.visibilityState==='visible'){acc=0;const mx=Math.min(devicePixelRatio||1,1.75);if(fps<50&&pr>.75){pr=Math.max(.7,pr-.2);prM=pr;fps=60;size()}else if(fps>57&&pr<Math.min(mx,prM)-.05&&!G.lock){pr=Math.min(mx,pr+.1);size()}}
  if(G.state==='load'||G.state==='pause')return;if(slow>0)slow-=real;const dt=real*G.ts*(slow>0?.45:1);
  if(G.state==='play'&&!me.dead){run.time+=dt;if((joy.mouse&&joy.id===null||fol()&&joy.id!==null)&&!(joy.kx||joy.ky))aim();keys(real);if(set.key==='turn'&&!joy.mouse&&joy.id===null&&joy.kb){const k=(dn.has('ArrowRight')||dn.has('KeyD'))-(dn.has('ArrowLeft')||dn.has('KeyA'));me.ta=me.a+k*.34}else if(joy.kx||joy.ky)me.ta=Math.atan2(joy.ky,joy.kx);else if(joy.x||joy.y)me.ta=Math.atan2(joy.y,joy.x);me.boost=joy.b}else if(me&&!me.dead)me.boost=false;
  const n=Math.max(1,Math.ceil(dt/.022));if(G.state!=='art')for(let i=0;i<n;i++)step(dt/n);
  if(G.show&&G.state==='home'){const s=G.show;s.inv=9;s.ta=s.a+.55+Math.sin(G.t*.5)*.5;s.m=70}
  if(G.state==='play'&&me.dead){G.ts=Math.min(1,G.ts+real*.6);if(me.dead>1.15)G.end()}
  parts(dt);camera(real);draw(dt);R.render(S,cam);
  if(G.state==='play'&&(hudT-=real)<0){hudT=.1;const l=sn.filter(s=>!s.dead).sort((a,b)=>b.m-a.m),rk=l.indexOf(me)+1;if(rk===1)run.rankT+=.1;ui.hud(run,me,l,rk,G);const done=save.track({eat:run.eat,kill:run.kill,size:run.size,rat:run.rat,graze:run.graze,vase:run.vase,time:run.time,multi:run.kill,rank:run.rankT,get _0(){return run.m0||0},set _0(v){run.m0=v},get _1(){return run.m1||0},set _1(v){run.m1=v},get _2(){return run.m2||0},set _2(v){run.m2=v}});done.forEach(t=>{ui.mission(t);sfx('level_up',1,.7)})}}
// ---- 操作
// スティック: ゆっくり動かすと普通のスティック、すばやく払うと軸が指に寄り、短い動きで向きが変わる
const fol=()=>set.ctl==='follow',grab=e=>{joy.mouse=false;joy.id=e.pointerId;joy.dt=e.timeStamp;joy.b2=null;joy.ox=joy.px=e.clientX;joy.oy=joy.py=e.clientY;joy.pt=e.timeStamp;joy.v=0;joy.mx=e.clientX;joy.my=e.clientY;if(!fol())ui.joy(joy.ox,joy.oy,0,0)};
cv.addEventListener('pointerdown',e=>{audio();if(G.state!=='play')return;if(e.pointerType==='mouse'){joy.mx=e.clientX;joy.my=e.clientY;if(!dn.size)joy.mouse=true;joy.b=true;return}if(joy.id===null){if(e.timeStamp-joy.ut<280&&joy.ut-joy.dt<220&&Math.hypot(e.clientX-joy.px,e.clientY-joy.py)<70){joy.b=joy.tap=true}grab(e)}else{joy.b2=e.pointerId;joy.b=true}});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){const d=Math.hypot(e.clientX-(joy.lx??-99),e.clientY-(joy.ly??-99));joy.mx=e.clientX;joy.my=e.clientY;if(d>8){joy.lx=e.clientX;joy.ly=e.clientY;if(!dn.size)joy.mouse=true}return}if(G.state!=='play')return;if(e.pointerId!==joy.id)return;joy.mx=e.clientX;joy.my=e.clientY;if(fol())return;for(const q of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])stick(q.clientX,q.clientY,q.timeStamp);ui.joy(joy.ox,joy.oy,joy.px-joy.ox,joy.py-joy.oy)});
function stick(X,Y,t){const d0=Math.hypot(X-joy.px,Y-joy.py),dt=Math.max(1,t-joy.pt);joy.v+=(d0/dt-joy.v)*Math.min(1,dt/24);joy.px=X;joy.py=Y;joy.pt=t;let x=X-joy.ox,y=Y-joy.oy;const d=Math.hypot(x,y),m=lerp(32,12,clamp((joy.v-.18)/.5,0,1));if(d>m){joy.ox+=x*(1-m/d);joy.oy+=y*(1-m/d);x*=m/d;y*=m/d}if(d>3.5){joy.x=x;joy.y=y*1.13}}G.stick={joy,stick,dn:()=>dn};
// 画面の点を地面に落として、頭から見た本当の方角を求める
const hv=new THREE.Vector3(),aim=()=>{if(joy.mx===undefined||!me)return;hv.set(joy.mx/innerWidth*2-1,1-joy.my/innerHeight*2,.5).unproject(cam).sub(cam.position);if(hv.y>-1e-3)return;const t=(me.r*.8-cam.position.y)/hv.y,x=cam.position.x+hv.x*t-me.x,y=cam.position.z+hv.z*t-me.z;if(Math.hypot(x,y)>me.r*1.3){joy.x=x;joy.y=y}};
const up=e=>{if(e.pointerType==='mouse'){joy.b=false;return}if(e.pointerId===joy.id){joy.id=null;joy.ut=e.timeStamp;if(joy.tap){joy.tap=joy.b=false}ui.joy()}else if(joy.b2===e.pointerId){joy.b2=null;joy.b=false}};addEventListener('pointerup',up);addEventListener('pointercancel',up);
G.boost=on=>{joy.b=on};
const KY={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]},dn=new Set();let kw=0;
// 斜めで進んだあと2つのキーを少しずれて離しても、斜めのまま進む
const kk=()=>{let x=0,y=0;for(const k of dn){x+=KY[k][0];y+=KY[k][1]}x=Math.sign(x);y=Math.sign(y);const less=joy.kx&&joy.ky&&(!x||!y)&&(x===joy.kx||y===joy.ky||!x&&!y);if(less&&!joy.kp){kw=.07;return}joy.kp=false;kw=0;if(!x&&!y&&(joy.kx||joy.ky)){joy.x=joy.kx;joy.y=joy.ky}joy.kx=x;joy.ky=y},keys=dt=>{if(kw>0&&(kw-=dt)<=0){joy.kp=true;kk()}};
addEventListener('blur',()=>{dn.clear();joy.kx=joy.ky=0;kw=0;joy.b=false});cv.addEventListener('contextmenu',e=>e.preventDefault());

addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.code==='Escape'||e.code==='KeyP'){G.state==='play'?G.pause():G.state==='pause'&&G.resume();return}if(e.code==='Enter'&&(G.state==='home'||G.state==='over')&&!ui.sheetOn){G.start();return}if(e.code==='Space'||e.code==='ShiftLeft'){joy.b=true;e.preventDefault()}if(KY[e.code]){if(!e.repeat){joy.mouse=false;joy.kb=true;joy.kp=!!(!dn.size);dn.add(e.code);if(set.key==='turn'&&/Up|KeyW/.test(e.code))joy.b=true;kk()}e.preventDefault()}});
addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='ShiftLeft')joy.b=false;if(dn.delete(e.code)){if(set.key==='turn'&&/Up|KeyW/.test(e.code))joy.b=false;kk()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)G.pause()});addEventListener('resize',size);addEventListener('contextmenu',e=>e.preventDefault());
const ui=G.ui=new UI(G,save);
(async()=>{try{pr=Math.min(devicePixelRatio||1,1.5);size();let n=0;const T=5,ok=x=>(ui.load(++n/T),x);const[,,a]=await Promise.all([ground().then(ok),loader.loadAsync('m/props.glb').then(g=>ok(bake(g.scene,M))),loader.loadAsync('m/food.glb').then(g=>ok(bake(g.scene,M))),loader.loadAsync('m/items.glb').then(g=>ok(bake(g.scene,M)))]);await new Promise(r=>setTimeout(r));SN=G.SN=new Snakes(S,MAXS,textures());ok();
  FI=FD.map(f=>inst(f[0],420,1));RI=inst('street_rat',10);VI=inst('brass_vase_03',8);scenery();G.goHome();for(let i=0;i<10;i++)step(.03);camera(9);draw(0);await R.compileAsync(S,cam);R.render(S,cam);document.body.classList.add('ready');requestAnimationFrame(loop);ui.connect()}catch(e){console.error(e);ui.fail(e)}})();
