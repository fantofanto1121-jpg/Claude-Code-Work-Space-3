// アイコンと一覧の絵を、ゲームと同じ器・盆の描画で作る
import * as THREE from 'three';
import {makeScene} from './scene.js';
const q=new URLSearchParams(location.search),kind=q.get('k');
const V=await makeScene(document.querySelector('canvas'));V.quality(false);V.setSize(4);
const {R,S,cam}=V,put=(v,x,y,z,ry=0,rz=0,rx=0,sc=1)=>{const m=V.tile(v);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.scale.setScalar(sc);S.add(m);return m};
const tray=S.children.find(o=>o.isGroup);
if(kind==='icon'){tray.visible=false;
  const floor=S.children.find(o=>o.isMesh&&o.geometry.type==='PlaneGeometry');floor.material.color.set('#6f4a33');floor.position.y=-.55;
  put(64,-.56,-.33,-.56,.13,0,0,1.2);put(512,0,.13,0,0,0,0,1.2);put(2048,.56,.59,.56,-.11,0,0,1.2);
  cam.fov=15.6;cam.position.set(0,11.4,4.2);cam.lookAt(0,.05,.06)}
else{const l=[[2,8,32,2],[0,4,128,16],[0,0,512,64],[0,0,0,0]];l.forEach((r,y)=>r.forEach((v,x)=>v&&put(v,V.px(x),-.12,V.px(y))));
  put(1024,V.px(1),-.12,V.px(3));put(256,V.px(0),-.12,V.px(3));put(8,V.px(0),-.12,V.px(2));put(2048,V.px(2.55),.75,V.px(2.7),-.28,-.2,.16,1.12);
  if(kind==='wide'){cam.fov=26;cam.position.set(-3.2,7.6,7.4);cam.lookAt(.15,-.2,.45)}else{cam.fov=26;cam.position.set(-1.2,10.5,6.2);cam.lookAt(0,-.2,.2)}}
const size=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.clearViewOffset();cam.updateProjectionMatrix();R.render(S,cam)};
R.setPixelRatio(1);size();await new Promise(r=>setTimeout(r,300));size();document.title='ok';
