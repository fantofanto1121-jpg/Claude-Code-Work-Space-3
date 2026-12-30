import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {BIO} from './data.js';
export {Boom} from '../../shooter/src/world.js';
export const rnd=(a,b)=>a+Math.random()*(b-a),irnd=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
export const W=3.5,ROWS=9,TOP=9.75,KH=.78;   // 盤: 横7列、奥9列。手前が f=0
const up=new THREE.Vector3(),q=new THREE.Vector3(),o=new THREE.Object3D();
export class World{
  constructor(cv){const R=this.R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;const S=this.S=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(30,1,1,90);S.fog=new THREE.Fog('#d9c39a',26,60);S.background=new THREE.Color('#d9c39a');
    S.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.42;
    const s=this.sun=new THREE.DirectionalLight('#fff',3);s.position.set(-7,13,-1);s.target.position.set(0,0,-5);s.castShadow=true;s.shadow.mapSize.set(2048,2048);Object.assign(s.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:32});s.shadow.bias=-.0006;s.shadow.normalBias=.025;s.shadow.radius=3;this.hemi=new THREE.HemisphereLight('#fff','#888',1);S.add(s,s.target,this.hemi);this.tl=new THREE.TextureLoader();this.T={}}
  tex(n,srgb=1){const k=n;return this.T[k]||=this.tl.loadAsync(`t/${n}.webp`).then(t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t})}
  pair(n){return Promise.all([this.tex(n),this.tex(n+'n',0)])}
  async init(on){const g=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('m/siege.glb');on();const M=this.M={};
    for(const c of[...g.scene.children]){c.updateMatrixWorld(true);const L=[];c.traverse(m=>{if(!m.isMesh)return;const b=new THREE.BufferGeometry();if(m.geometry.index)b.setIndex(m.geometry.index);for(const k of['position','normal','uv']){const a=m.geometry.attributes[k];if(!a)continue;const f=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let j=0;j<a.itemSize;j++)f[i*a.itemSize+j]=a.getComponent(i,j);b.setAttribute(k,new THREE.BufferAttribute(f,a.itemSize))}b.applyMatrix4(m.matrixWorld);L.push([b,m.material])});M[c.name]=L}
    const[b,gr,me,wo,wa]=await Promise.all([this.pair('b0'),this.pair('g0'),this.pair('metal'),this.pair('wood'),this.pair('wall')]);on();
    this.ms=new THREE.MeshStandardMaterial({map:b[0],normalMap:b[1],roughness:.92,envMapIntensity:.6});this.ms.normalScale.set(1.1,1.1);
    this.mp=new THREE.MeshStandardMaterial({map:me[0],normalMap:me[1],roughness:.46,metalness:.75,color:'#c9ced6'});
    this.mw=new THREE.MeshStandardMaterial({map:wo[0],normalMap:wo[1],roughness:.8,color:'#ffdcae'});
    // 地面: 盤の中は踏み固めた土、外は同じ素材を暗く
    this.gm=new THREE.MeshStandardMaterial({map:gr[0],normalMap:gr[1],roughness:1,envMapIntensity:.3});this.gm.onBeforeCompile=s=>{s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader='varying vec3 vW;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec4 g1=texture2D(map,vMapUv);vec4 g2=texture2D(map,vMapUv*.31+.37);diffuseColor.rgb*=mix(g1.rgb,g2.rgb,.35);
float in_=step(abs(vW.x),3.5)*step(-9.8,vW.z)*step(vW.z,.6);float e=smoothstep(0.,.5,min(3.5-abs(vW.x),min(vW.z+9.9,99.)));vec2 cg=abs(fract(vec2(vW.x+.5,vW.z))-.5);float ln=smoothstep(.485,.5,max(cg.x,cg.y));diffuseColor.rgb*=mix(.86,mix(.62,.92,e)*(1.-ln*.16),in_);`)};
    const pg=new THREE.PlaneGeometry(90,90).rotateX(-Math.PI/2);for(let i=0,u=pg.attributes.uv;i<u.count;i++)u.setXY(i,u.getX(i)*30,u.getY(i)*30);const fl=new THREE.Mesh(pg,this.gm);fl.position.set(0,0,-6);fl.receiveShadow=true;this.S.add(fl);
    this.wm=new THREE.MeshStandardMaterial({map:wa[0],normalMap:wa[1],roughness:.95,envMapIntensity:.5});this.walls();this.props();this.bio=-1;await this.setBio(0);on()}
  box(w,h,d,x,y,z,s=.42){const g=new THREE.BoxGeometry(w,h,d),p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;g.translate(x,y,z);for(let i=0;i<p.count;i++){const a=Math.abs(n.getX(i))>.5?[p.getZ(i),p.getY(i)]:Math.abs(n.getY(i))>.5?[p.getX(i),p.getZ(i)]:[p.getX(i),p.getY(i)];u.setXY(i,a[0]*s,a[1]*s)}const m=new THREE.Mesh(g,this.wm);m.castShadow=m.receiveShadow=true;this.S.add(m);return m}
  walls(){const y=.42;for(const s of[-1,1]){this.box(.62,y*2,11.6,s*(W+.31),y,-4.55);for(let i=0;i<10;i++)this.box(.62,.3,.62,s*(W+.31),y*2+.15,.75-i*1.19)}
    // 奥の城門
    const z=-TOP-.45;this.box(3.2,2.1,.9,-2.32,1.05,z);this.box(3.2,2.1,.9,2.32,1.05,z);this.box(3.2,.55,.9,0,2.0,z);for(let i=-5;i<6;i++)this.box(.42,.34,.42,i*.8,i>=-2&&i<=2?2.44:2.26,z+.2);
    const add=(k,x,y,zz,s,r=0)=>{for(const[g,m]of this.M[k]){const h=new THREE.Mesh(g,m);h.position.set(x,y,zz);h.scale.setScalar(s);h.rotation.y=r;h.castShadow=h.receiveShadow=true;this.S.add(h)}};
    add('door',0,0,z+.42,.72);for(const s of[-1,1]){add('tower',s*4.6,0,z-.4,1.55);for(let i=0;i<4;i++)add('fwall',s*(6.9+i*3.4),0,z-.5,1.35,Math.PI/2)}}
  props(){const add=(k,x,z,s,r,y=0)=>{for(const[g,m]of this.M[k]){const h=new THREE.Mesh(g,m);h.position.set(x,y,z);h.scale.setScalar(s);h.rotation.y=r;h.castShadow=h.receiveShadow=true;this.S.add(h)}};
    add('barrel',-4.75,-.2,.85,.4);add('barrel',-4.6,.75,.85,2);add('barrel',-4.55,1.75,.85,1);add('chest',4.7,.1,.95,-1.2);const w=(x,z,r,y=0,s=.9)=>{const m=new THREE.Mesh(this.M.crate[0][0],this.mw);m.position.set(x,y,z);m.rotation.y=r;m.scale.setScalar(s);m.castShadow=m.receiveShadow=true;this.S.add(m)};w(4.7,1.2,-.3);w(4.65,1.2,.2,.72);w(4.6,2.3,.2);w(-5.6,1.3,.5);
    for(let i=0;i<46;i++){const s=i%2?1:-1,x=s*rnd(4.6,15),z=rnd(-9.5,5),m=new THREE.Mesh(this.M['chunk'+i%3][0][0],this.ms),k=Math.pow(Math.random(),2)*1.1+.14;m.position.set(x,k*.12,z);m.rotation.set(rnd(0,.4),rnd(0,6),rnd(0,.4));m.scale.setScalar(k);m.castShadow=m.receiveShadow=true;this.S.add(m)}}
  async setBio(i){i%=5;if(i===this.bio)return;this.bio=i;const B=BIO[i],[b,g]=await Promise.all([this.pair('b'+i),this.pair('g'+i)]);if(this.bio!==i)return;this.ms.map=b[0];this.ms.normalMap=b[1];this.gm.map=g[0];this.gm.normalMap=g[1];this.sun.color.set(B.sun);this.sun.intensity=B.si;this.hemi.color.set(B.sky);this.hemi.groundColor.set(B.gr);this.hemi.intensity=B.hi;this.S.fog.color.set(B.fog);this.sky(B);this.wm.color.set(B.wall);this.pair('b'+(i+1)%5);this.pair('g'+(i+1)%5)}
  sky(B){const c=this.sc||=document.createElement('canvas');c.width=4;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);const t=new THREE.Color(B.sky);t.lerp(new THREE.Color('#3f78b8'),.62);g.addColorStop(0,'#'+t.getHexString());g.addColorStop(.42,B.sky);g.addColorStop(.62,B.fog);g.addColorStop(1,B.fog);x.fillStyle=g;x.fillRect(0,0,4,256);if(!this.st){this.st=new THREE.CanvasTexture(c);this.st.colorSpace=THREE.SRGBColorSpace}this.st.needsUpdate=true;this.S.background=this.st}
  // 盤がちょうど収まる位置へカメラを置く
  fit(land,w,h,ins){const c=this.cam;c.aspect=w/h;c.fov=30;const t=land?.50:.52,dir=land?q.set(Math.sin(t),Math.cos(t),0).clone():q.set(0,Math.cos(t),Math.sin(t)).clone();c.up.copy(land?up.set(-1,0,0):up.set(0,0,-1));c.updateProjectionMatrix();
    const P=[];for(const x of[-W-.62,W+.62])for(const z of[1.35,-TOP-.2])for(const y of[0,1])P.push(new THREE.Vector3(x,z<0?y*1.4:0,z));let ct=new THREE.Vector3(0,.2,-4.3),d=24;
    for(let k=0;k<30;k++){c.position.copy(ct).addScaledVector(dir,d);c.lookAt(ct);c.updateMatrixWorld();let a=9,b=-9,e=9,g=-9;for(const p of P){q.copy(p).project(c);a=Math.min(a,q.x);b=Math.max(b,q.x);e=Math.min(e,q.y);g=Math.max(g,q.y)}const X0=-1+ins.l*2,X1=1-ins.r*2,Y0=-1+ins.b*2,Y1=1-ins.t*2,s=Math.max((b-a)/(X1-X0),(g-e)/(Y1-Y0));d*=lerp(1,s,.8);const dx=((a+b)-(X0+X1))/2,dy=((e+g)-(Y0+Y1))/2,hh=d*Math.tan(c.fov*Math.PI/360),rx=q.setFromMatrixColumn(c.matrixWorld,0).multiplyScalar(dx*hh*c.aspect);ct.add(rx);ct.add(q.setFromMatrixColumn(c.matrixWorld,1).multiplyScalar(dy*hh).setY(0))}
    this.S.fog.near=d+9;this.S.fog.far=d+46;this.v={p:c.position.clone(),t:ct.clone(),up:c.up.clone()}}
}
