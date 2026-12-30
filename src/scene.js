import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {EXRLoader} from 'three/examples/jsm/loaders/EXRLoader.js';
import {rng} from './logic.js';

// 器の一覧。値, 釉薬の色, 数字の色, 名前, 金の縁
export const WARE=[
 [2,'#efe8da','#4a4238','白磁',0],[4,'#e6d3ae','#4a3d2a','粉引',0],[8,'#d9a443','#fffaf0','黄瀬戸',0],[16,'#d97b34','#fffaf0','柿釉',0],
 [32,'#bf5a32','#fffaf0','弁柄',0],[64,'#a82f2b','#fffaf0','赤絵',0],[128,'#8fb5a4','#17332b','青磁',1],[256,'#4d7a55','#fbf6e8','織部',1],
 [512,'#2f6390','#fbf6e8','呉須',1],[1024,'#25346b','#f4dfa4','瑠璃',1],[2048,'#f2c96a','#3a2705','金彩',2],[4096,'#1d1b1c','#e9c46a','油滴天目',1],
 [8192,'#4a2346','#f4dfa4','紫金',1],[16384,'#e9eef0','#25346b','月白',1],[32768,'#0f2a2a','#f4dfa4','曜変',1],[65536,'#7a1420','#f4dfa4','辰砂',1],[131072,'#d6ad52','#2a1f0c','大金彩',2]];
export const ware=v=>WARE[Math.log2(v)-1];

const C2=globalThis.CanvasRenderingContext2D?.prototype;if(C2&&!C2.roundRect)C2.roundRect=function(x,y,w,h,r){this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()};
const canvas=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const tex=(c,srgb=true)=>{const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
// 釉薬のむら、鉄の点、縁にたまる濃い色
function glaze(color,v){const c=canvas(256),g=c.getContext('2d'),r=rng(v*977+13);g.fillStyle=color;g.fillRect(0,0,256,256);
  for(let i=0;i<70;i++){const x=r()*256,y=r()*256,s=18+r()*60,gr=g.createRadialGradient(x,y,0,x,y,s),l=r()<.5;gr.addColorStop(0,l?'rgba(255,248,232,.11)':'rgba(40,20,8,.055)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-s,y-s,s*2,s*2)}
  const spots=v===4096||v===32768?420:90;for(let i=0;i<spots;i++){g.fillStyle=v===4096?`rgba(224,180,96,${.2+r()*.6})`:v===32768?`rgba(${90+r()*80|0},${150+r()*90|0},230,${.3+r()*.5})`:`rgba(58,34,18,${.12+r()*.3})`;g.beginPath();g.arc(r()*256,r()*256,.4+r()*(spots>200?2.6:1.3),0,7);g.fill()}
  return tex(c)}
function face(v){const[,,ink,,rim]=ware(v),c=canvas(512),g=c.getContext('2d'),s=String(v),size=[0,270,270,224,178,148,126][s.length];
  if(rim){g.strokeStyle=rim===2?'#6b4a12':'#d9b45e';g.lineWidth=rim===2?9:10;g.beginPath();g.roundRect(36,36,440,440,70);g.stroke();
    if(v>=1024){g.lineWidth=3;g.beginPath();g.roundRect(56,56,400,400,54);g.stroke()}}
  g.fillStyle=ink;g.textAlign='center';g.textBaseline='alphabetic';g.font=`${size}px Num`;const m=g.measureText(s);
  g.fillText(s,256,256+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);return tex(c)}

export async function makeScene(cv,base=''){
  const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NeutralToneMapping;
  const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,1,200),TL=new THREE.TextureLoader();
  const load=(f,srgb)=>TL.loadAsync(base+'tex/'+f).then(t=>{if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t});
  const [oak,oakN,table,env]=await Promise.all([load('oak.webp',1),load('oak_n.webp'),load('table.webp',1),new EXRLoader().loadAsync(base+'tex/room.exr'),document.fonts.load('200px Num')]);
  env.mapping=THREE.EquirectangularReflectionMapping;const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromEquirectangular(env).texture;pm.dispose();env.dispose();
  S.environmentIntensity=.62;S.environmentRotation.set(0,1.9,0);
  const sun=new THREE.DirectionalLight('#ffedd2',2.1);sun.position.set(-5,11,-4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=5;sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;
  Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:30});S.add(sun,new THREE.HemisphereLight('#fff8ec','#a98d6c',.35));
  table.repeat.set(5,5);const floor=new THREE.Mesh(new THREE.PlaneGeometry(90,90),new THREE.MeshStandardMaterial({map:table,color:'#f3e9dc',roughness:.85}));
  floor.rotation.x=-Math.PI/2;floor.position.y=-.62;floor.receiveShadow=true;S.add(floor);

  // 盆
  const trayMat=(color,rx,ry=rx)=>{const m=oak.clone(),n=oakN.clone();m.repeat.set(rx,ry);n.repeat.set(rx,ry);return new THREE.MeshPhysicalMaterial({map:m,normalMap:n,color,roughness:.48,clearcoat:.35,clearcoatRoughness:.4})};
  const tray=new THREE.Group();S.add(tray);let N=0;
  function rounded(w,h,r,hole){const s=new THREE.Shape(),p=(q,w,h,r)=>{const x=-w/2,y=-h/2;q.moveTo(x+r,y);q.lineTo(x+w-r,y);q.quadraticCurveTo(x+w,y,x+w,y+r);q.lineTo(x+w,y+h-r);q.quadraticCurveTo(x+w,y+h,x+w-r,y+h);q.lineTo(x+r,y+h);q.quadraticCurveTo(x,y+h,x,y+h-r);q.lineTo(x,y+r);q.quadraticCurveTo(x,y,x+r,y)};
    p(s,w,h,r);if(hole){const q=new THREE.Path();p(q,...hole);s.holes.push(q)}return s}
  const slab=(shape,depth,bevel,mat,y)=>{const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:4,curveSegments:10});
    const m=new THREE.Mesh(g,mat);m.rotation.x=-Math.PI/2;m.position.y=y;m.castShadow=m.receiveShadow=true;return m};
  function setSize(n){if(n===N)return;N=n;tray.traverse(o=>{o.geometry?.dispose();if(o.material){o.material.map?.dispose();o.material.normalMap?.dispose();o.material.dispose()}});tray.clear();
    const w=n*1.1+.22;tray.add(slab(rounded(w+.5,w+.5,.42),.16,.05,trayMat('#8a6248',.22),-.55));
    tray.add(slab(rounded(w+.56,w+.56,.45,[w,w,.28]),.34,.07,trayMat('#a97c58',.2),-.34));
    const cell=new THREE.MeshStandardMaterial({color:'#2b1608',transparent:true,opacity:.34,roughness:.9}),cg=new THREE.ShapeGeometry(rounded(.98,.98,.17),8);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const m=new THREE.Mesh(cg,cell);m.rotation.x=-Math.PI/2;m.position.set(px(x),-.325,px(y));m.receiveShadow=true;tray.add(m)}}
  const px=i=>(i-(N-1)/2)*1.1;

  // 焼き物タイル
  const tileG=new RoundedBoxGeometry(.98,.4,.98,6,.13),faceG=new THREE.PlaneGeometry(.88,.88),mats=new Map();
  function mat(v){let m=mats.get(v);if(!m){const[,color,,,rim]=ware(v),gold=rim===2;
    m=[new THREE.MeshPhysicalMaterial({map:glaze(color,v),roughness:gold?.24:.34,metalness:gold?.72:0,clearcoat:gold?.3:.75,clearcoatRoughness:.16,envMapIntensity:gold?2.3:1}),
       new THREE.MeshStandardMaterial({map:face(v),transparent:true,roughness:.4,metalness:v===1024||v>=4096&&v!==16384?.25:0,polygonOffset:true,polygonOffsetFactor:-2})];mats.set(v,m)}return m}
  function tile(v){const[a,b]=mat(v),g=new THREE.Group(),body=new THREE.Mesh(tileG,a),f=new THREE.Mesh(faceG,b);body.castShadow=body.receiveShadow=true;f.rotation.x=-Math.PI/2;f.position.y=.2015;g.add(body,f);return g}

  // かけら
  const chipG=new THREE.TetrahedronGeometry(.07),chips=[];
  function burst(x,z,v,n){const m=new THREE.MeshStandardMaterial({color:v>=128?'#e3bd63':ware(v)[1],roughness:.3,metalness:v>=128?.8:0});
    for(let i=0;i<n;i++){const c=new THREE.Mesh(chipG,m),a=Math.random()*7,s=1.2+Math.random()*2.2;c.position.set(px(x)+Math.cos(a)*.4,.2,px(z)+Math.sin(a)*.4);c.scale.setScalar(.5+Math.random());
      chips.push({c,m,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:1.5+Math.random()*2.5,t:0});S.add(c)}}
  function step(dt){for(let i=chips.length;i--;){const p=chips[i];p.t+=dt;p.vy-=11*dt;p.c.position.x+=p.vx*dt;p.c.position.z+=p.vz*dt;p.c.position.y=Math.max(-.25,p.c.position.y+p.vy*dt);p.c.rotation.x+=9*dt;p.c.rotation.y+=7*dt;
    if(p.t>.55)p.c.scale.multiplyScalar(.85);if(p.t>.85){S.remove(p.c);chips.splice(i,1);if(!chips.some(q=>q.m===p.m))p.m.dispose()}}return chips.length}

  // 盤を、指定した画面上の枠の中にぴったり収める
  const TILT=.24;
  function frame(box){const W=innerWidth,H=innerHeight;R.setSize(W,H);cam.aspect=W/H;
    const half=(N*1.1+.22+.6)/2,fov=Math.tan(cam.fov*Math.PI/360),scale=Math.min(box.w,box.h/1.02)/(half*2),d=H/(2*fov*scale);
    cam.position.set(0,d*Math.cos(TILT),d*Math.sin(TILT));cam.lookAt(0,0,0);cam.setViewOffset(W,H,W/2-(box.x+box.w/2),H/2-(box.y+box.h/2),W,H);cam.updateProjectionMatrix()}
  function quality(lite){R.setPixelRatio(Math.min(devicePixelRatio,lite?1.25:2));sun.castShadow=!lite}
  // 図鑑の絵
  function portraits(values,size=240){const c=new THREE.PerspectiveCamera(24,1,1,50);c.position.set(0,5.2,1.9);c.lookAt(0,0,0);
    const s=new THREE.Scene();s.environment=S.environment;s.environmentIntensity=.75;s.environmentRotation.copy(S.environmentRotation);const l=new THREE.DirectionalLight('#ffedd2',1.8);l.position.copy(sun.position);s.add(l);
    const old=R.getSize(new THREE.Vector2()),ratio=R.getPixelRatio();R.setPixelRatio(1);R.setSize(size,size,false);R.setClearColor(0,0);
    const out=values.map(v=>{const t=tile(v);t.scale.setScalar(1.72);s.add(t);R.render(s,c);s.remove(t);return R.domElement.toDataURL('image/png')});
    R.setPixelRatio(ratio);R.setSize(old.x,old.y);return out}
  return{R,S,cam,setSize,tile,px,burst,step,frame,quality,portraits,render:()=>R.render(S,cam)};
}
