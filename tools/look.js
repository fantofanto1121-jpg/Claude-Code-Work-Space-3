import * as THREE from 'three';
import {loadModels,NAMES} from '../src/models.js';
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(1200,800);document.body.appendChild(R.domElement);
const S=new THREE.Scene();S.background=new THREE.Color('#888');S.add(new THREE.HemisphereLight(0xffffff,0x555555,1.8));const d=new THREE.DirectionalLight(0xffffff,2);d.position.set(3,6,2);S.add(d);
const M=await loadModels('models/');
NAMES.forEach((n,i)=>{const o=M[n].clone();o.position.set((i%6)*3.6-9,0,Math.floor(i/6)*4-6);o.rotation.y=.7;S.add(o);const b=new THREE.Box3().setFromObject(M[n]);console.log(n,b.getSize(new THREE.Vector3()).toArray().map(v=>v.toFixed(2)).join(' '))});
const C=new THREE.PerspectiveCamera(35,1.5,.1,100);C.position.set(0,18,18);C.lookAt(0,0,0);R.render(S,C);window.done=1;
