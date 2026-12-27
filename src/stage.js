// 4種目で共有する3Dの舞台(描画・光・質感・カメラ合わせ)
import * as THREE from 'three';
import {HDRLoader as RGBELoader} from 'three/examples/jsm/loaders/HDRLoader.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
export {THREE};
let R=null;const texC={},envC={},glbC={};
const TL=new THREE.TextureLoader();
export function tex(n,rx=1,ry=rx,srgb=true,rot=0){const k=[n,rx,ry,srgb,rot].join();if(texC[k])return texC[k];const t=TL.load('tex/'+n+'.webp');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.rotation=rot;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return texC[k]=t}
export function canvasTex(w,h,f,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
export const std=o=>new THREE.MeshStandardMaterial(o),phy=o=>new THREE.MeshPhysicalMaterial(o);
export const cloth=(c,rx,ry,k=1)=>std({color:c,map:tex('wool',rx,ry),bumpMap:tex('wool',rx,ry,false),bumpScale:k,roughness:.95,envMapIntensity:.5});
export const wood=(c='#c08a62',rx=1,ry=1,rot=0)=>phy({color:c,map:tex('walnut',rx,ry,true,rot),roughness:.42,clearcoat:.55,clearcoatRoughness:.25});
const model=n=>glbC[n]??=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(`tex/${n}.glb`).then(g=>g.scene);
export class Stage{
  constructor(el,{env='room',quality='high',exposure=1}={}){
    if(!R){R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NeutralToneMapping;R.domElement.className='cv'}
    this.r=R;this.el=el;this.q=quality;R.toneMappingExposure=exposure;el.prepend(R.domElement);this.canvas=R.domElement;
    this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(32,1,.05,200);this.inset=[0,0,0,0];this.on=true;this.fit=null;
    this.ready=(envC[env]??=new RGBELoader().loadAsync(`tex/${env}.hdr`).then(t=>{const p=new THREE.PMREMGenerator(R);const e=p.fromEquirectangular(t).texture;t.dispose();p.dispose();return e})).then(t=>{this.scene.environment=t;return t}).catch(()=>{});
    this.ro=new ResizeObserver(()=>this.size());this.ro.observe(el);this.size();
    this.last=0;const f=t=>{if(!this.on)return;this.raf=requestAnimationFrame(f);const dt=Math.min(.05,(t-this.last)/1000||0);this.last=t;if(!this.pause)this.tick?.(dt);this.r.render(this.scene,this.cam)};this.raf=requestAnimationFrame(f);
  }
  size(){const w=this.el.clientWidth||1,h=this.el.clientHeight||1;R.setPixelRatio(Math.min(devicePixelRatio||1,this.q==='high'?2:1.2));R.setSize(w,h,false);this.w=w;this.h=h;this.cam.aspect=w/h;this.cam.updateProjectionMatrix();this.onSize?.()}
  sun(p,{i=3,c='#fff1de',ext=3,far=20,soft=4,t=[0,0,0]}={}){const l=new THREE.DirectionalLight(c,i);l.position.set(...p);l.target.position.set(...t);l.castShadow=true;const m=this.q==='high'?2048:1024;l.shadow.mapSize.set(m,m);Object.assign(l.shadow.camera,{left:-ext,right:ext,top:ext,bottom:-ext,near:.1,far});l.shadow.radius=soft;l.shadow.bias=-.0004;l.shadow.normalBias=.012*ext/2;this.scene.add(l,l.target);return l}
  add(geo,mat,x=0,y=0,z=0,{cast=true,recv=true,parent}={}){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=recv;(parent||this.scene).add(m);return m}
  // 部屋: 床と壁
  room(y=-.78,s=1,wallC='#5d6b66'){const f=this.add(new THREE.PlaneGeometry(14*s,14*s),std({color:'#8a7f75',map:tex('floor',9,9),bumpMap:tex('floor',9,9,false),bumpScale:.6,roughness:.55,envMapIntensity:.7}),0,y,0,{cast:false});f.rotation.x=-Math.PI/2;
    const wm=std({color:wallC,map:tex('plaster',5,2),roughness:.95,envMapIntensity:.55}),pm=wood('#8a5f45',10,1);for(let i=0;i<4;i++){const g=new THREE.Group();g.rotation.y=i*Math.PI/2;this.scene.add(g);this.add(new THREE.PlaneGeometry(14*s,4.4*s),wm,0,y+2.2*s,-7*s,{cast:false,parent:g});this.add(new THREE.BoxGeometry(14*s,.95*s,.06*s),pm,0,y+.47*s,-6.97*s,{cast:false,parent:g});this.add(new THREE.BoxGeometry(14*s,.05*s,.1*s),pm,0,y+.96*s,-6.95*s,{cast:false,parent:g})}
    this.scene.background=new THREE.Color('#1b2321')}
  model(n,p,s=1,ry=0,cb){model(n).then(g=>{if(!this.on)return;const o=g.clone();o.position.set(...p);o.scale.setScalar(s);o.rotation.y=ry;o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});(this.scene).add(o);cb?.(o)}).catch(()=>{})}
  // 点の集まりが画面(余白を除く)に収まるカメラ位置を求める
  frame(pts,dir,up=[0,1,0]){const c=this.cam,[t,r,b,l]=this.inset,w=this.w,h=this.h,D=new THREE.Vector3(...dir).normalize(),tg=new THREE.Vector3(),v=new THREE.Vector3();pts.forEach(p=>tg.add(v.set(...p)));tg.divideScalar(pts.length);let d=10;
    const c0=c.position.clone(),q0=c.quaternion.clone(),X=new THREE.Vector3(),Y=new THREE.Vector3(),x0=-1+2*l/w,x1=1-2*r/w,y0=-1+2*b/h,y1=1-2*t/h,k=Math.tan(c.fov*Math.PI/360);c.up.set(...up);
    for(let i=0;i<26;i++){c.position.copy(tg).addScaledVector(D,d);c.lookAt(tg);c.updateMatrixWorld();let a=9,e=-9,f=9,g=-9;for(const p of pts){v.set(...p).project(c);a=Math.min(a,v.x);e=Math.max(e,v.x);f=Math.min(f,v.y);g=Math.max(g,v.y)}
      X.setFromMatrixColumn(c.matrixWorld,0);Y.setFromMatrixColumn(c.matrixWorld,1);tg.addScaledVector(X,((a+e)/2-(x0+x1)/2)*d*k*c.aspect).addScaledVector(Y,((f+g)/2-(y0+y1)/2)*d*k);d*=1+(Math.max((e-a)/(x1-x0),(g-f)/(y1-y0))-1)*.8}
    const o={p:tg.clone().addScaledVector(D,d),q:null,t:tg.clone()};c.position.copy(o.p);c.lookAt(tg);o.q=c.quaternion.clone();c.position.copy(c0);c.quaternion.copy(q0);return o}
  jump(o){this.cam.position.copy(o.p);this.cam.quaternion.copy(o.q)}
  ease(o,dt,k=4){const a=1-Math.exp(-k*dt);this.cam.position.lerp(o.p,a);this.cam.quaternion.slerp(o.q,a)}
  ray(e,y=0){const b=this.canvas.getBoundingClientRect(),v=new THREE.Vector3((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2,.5).unproject(this.cam).sub(this.cam.position).normalize(),p=this.cam.position,t=(y-p.y)/v.y;return t>0?[p.x+v.x*t,p.z+v.z*t]:null}
  destroy(){this.on=false;cancelAnimationFrame(this.raf);this.ro.disconnect();this.scene.traverse(o=>{if(o.geometry&&!o.isSprite)o.geometry.dispose?.();if(o.material)[].concat(o.material).forEach(m=>m.dispose?.());o.shadow?.map?.dispose()});R.domElement.remove()}
}
// 回転体。断面の角を丸める
export function lathe(p,r=.004,seg=64){const o=[new THREE.Vector2(...p[0])];for(let i=1;i<p.length-1;i++){const b=new THREE.Vector2(...p[i]),u=new THREE.Vector2(...p[i-1]).sub(b),w=new THREE.Vector2(...p[i+1]).sub(b),k=Math.min(r,u.length()*.45,w.length()*.45),s=b.clone().add(u.setLength(k)),e=b.clone().add(w.setLength(k));for(let j=0;j<5;j++){const t=j/4;o.push(new THREE.Vector2((1-t)**2*s.x+2*t*(1-t)*b.x+t*t*e.x,(1-t)**2*s.y+2*t*(1-t)*b.y+t*t*e.y))}}o.push(new THREE.Vector2(...p[p.length-1]));const g=new THREE.LatheGeometry(o,seg);return g}
