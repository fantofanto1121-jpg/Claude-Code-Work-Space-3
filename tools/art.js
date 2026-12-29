// アイコンと一覧用の絵を3Dで描き出す
import * as THREE from 'three';
import {loadModels} from '../src/models.js';
import {makeWorld,makeCar} from '../src/scene.js';
const M=await loadModels('models/');
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NeutralToneMapping;document.body.appendChild(R.domElement);
window.art=(kind,w,h,cam,look,fov)=>{
  R.setSize(w,h);const W=makeWorld(M,kind==='icon'?1:0),C=new THREE.PerspectiveCamera(fov,w/h,.1,100);C.position.set(...cam);C.lookAt(...look);W.S.fog.near=40;W.S.fog.far=80;
  const add=(len,k,hz,x,z,p)=>{const m=makeCar(M,len,k,hz,p);m.position.set(x,0,z);if(p)m.children.length>1&&(m.children[1].visible=false);W.S.add(m);return m};
  // 開いたゲートへ向かう赤い車と、まわりで詰まっている車
  add(2,0,1,kind==='icon'?2.1:1.6,-.5,true);W.gate.rotation.x=-1.3;
  add(2,0,0,-1.5,-1.5);add(3,0,1,-1,-2.5);add(2,2,0,-2.5,0);add(2,1,1,.5,1.5);add(3,1,0,-.5,1);add(2,4,0,1.5,1.5);add(2,5,1,-2,2.5);add(2,3,0,2.5,1.5);add(2,6,1,1.5,-2.5);
  R.render(W.S,C);return R.domElement.toDataURL();
};
window.done=1;
