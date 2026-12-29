// 3Dの舞台: 駐車場と街並み、車の置き方(ゲームと絵の描き出しで共通)
import * as THREE from 'three';
import {CARS2,CARS3} from './models.js';
export const THEMES=[
 {sky:'#cfe3ea',grass:'#8fae6b',road:'#56595e',sun:'#fff0d6',si:2.5,hi:1.35,pos:[-5,10,4]},
 {sky:'#bfe0f0',grass:'#7fa862',road:'#515459',sun:'#ffffff',si:2.6,hi:1.45,pos:[3,12,5]},
 {sky:'#f0cfae',grass:'#8fa86a',road:'#55504f',sun:'#ffd4a8',si:2.6,hi:1.35,pos:[-9,7,3]},
 {sky:'#c5ccd4',grass:'#728f70',road:'#484d55',sun:'#e3ecff',si:2.0,hi:1.6,pos:[5,10,-2]}];
const mat=(c,r=.85)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
function box(w,h,d,c,x,y,z,parent){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m}
let rs=7;const rnd=()=>(rs=(rs*48271)%2147483647)/2147483647;
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
function speckle(g,w,h,n){for(let i=0;i<n;i++){g.fillStyle=rnd()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.09)';g.fillRect(rnd()*w,rnd()*h,2+rnd()*2,2+rnd()*2)}}
function ground(w,d,x,y,z,map,parent){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({map,roughness:.95}));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;parent.add(m);return m}

export function makeWorld(M,ti){
  const T=THEMES[ti],S=new THREE.Scene();rs=7+ti*31;
  S.background=new THREE.Color(T.grass);S.fog=new THREE.Fog(T.sky,30,60);
  S.add(new THREE.HemisphereLight(T.sky,'#6d6a58',T.hi));
  const sun=new THREE.DirectionalLight(T.sun,T.si);sun.position.set(...T.pos);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-11,right:11,top:12,bottom:-12,near:1,far:40});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;sun.shadow.radius=4;S.add(sun);
  ground(60,60,0,-.06,0,tex(1024,1024,(g,w,h)=>{g.fillStyle=T.grass;g.fillRect(0,0,w,h);speckle(g,w,h,14000)}),S);
  // 駐車場の舗装
  ground(6.3,6.3,0,0,0,tex(1008,1008,(g,w,h)=>{g.fillStyle=T.road;g.fillRect(0,0,w,h);speckle(g,w,h,9000);
    const u=160,o=24;g.strokeStyle='rgba(245,240,225,.55)';g.lineWidth=5;g.lineCap='round';
    for(let i=0;i<=6;i++)for(let j=0;j<=6;j++){const x=o+i*u,y=o+j*u;g.beginPath();g.moveTo(x-16,y);g.lineTo(x+16,y);g.moveTo(x,y-16);g.lineTo(x,y+16);g.stroke()}
    // 赤い車の通り道と矢印
    g.fillStyle='rgba(232,190,88,.13)';g.fillRect(o,o+2*u+8,6*u,u-16);
    g.fillStyle='rgba(245,206,104,.75)';const ax=o+5.5*u,ay=o+2.5*u;g.beginPath();g.moveTo(ax+44,ay);g.lineTo(ax,ay-38);g.lineTo(ax,ay-15);g.lineTo(ax-44,ay-15);g.lineTo(ax-44,ay+15);g.lineTo(ax,ay+15);g.lineTo(ax,ay+38);g.fill()}),S);
  // 出口の先の道路
  ground(1.3,1.0,3.75,0,-.5,tex(130,100,(g,w,h)=>{g.fillStyle=T.road;g.fillRect(0,0,w,h);speckle(g,w,h,300)}),S);
  const rd=tex(192,2048,(g,w,h)=>{g.fillStyle=T.road;g.fillRect(0,0,w,h);speckle(g,w,h,4000);g.fillStyle='#e9e4d3';for(let y=10;y<h;y+=96)g.fillRect(w/2-3,y,6,48);g.fillRect(8,0,5,h);g.fillRect(w-13,0,5,h)});
  ground(1.7,40,5.2,-.01,0,rd,S);
  // 縁石と壁
  const C='#d9d5ca',wall=(w,d,x,z)=>box(w,.3,d,C,x,.13,z,S);
  wall(6.7,.24,0,-3.27);wall(6.7,.24,0,3.27);wall(.24,6.3,-3.27,0);wall(.24,2.15,3.27,-2.075);wall(.24,3.15,3.27,1.575);
  for(let i=0;i<7;i++)for(const z of[-3.27,3.27])box(.3,.06,.26,'#b9b4a8',-3+i,.3,z,S);
  for(const z of[-1.1,.1]){box(.3,.62,.2,'#f1ede2',3.27,.3,z,S);box(.32,.14,.22,'#d2493a',3.27,.64,z,S)}
  const gate=new THREE.Group();gate.position.set(3.27,.56,-1.04);for(let i=0;i<6;i++)box(.09,.09,.18,i%2?'#f4f1ea':'#d2493a',0,0,.1+i*.18,gate);S.add(gate);
  // 街並み
  const put=(k,x,z,s,ry=0,tint)=>{const o=M[k].clone();if(tint)o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.color.set(tint)}});o.scale.setScalar(s);o.position.set(x,0,z);o.rotation.y=ry;S.add(o)};
  const trees=['tree_oak','tree_fat','tree_pine'];
  for(const [x,z] of[[-4.2,-3.2],[-4.4,-1.4],[-4.1,.7],[-4.5,2.6],[-4.2,4.6],[-2.4,4.5],[-5.8,1.4],[-5.9,-2.4],[7,-3.4],[7.2,.2],[6.9,3.6],[8.2,5.6],[1.2,6.6],[-3.6,6.8],[3.4,7.6],[-6,5]])put(trees[rnd()*3|0],x+rnd()*.3,z+rnd()*.3,1.15+rnd()*.5,rnd()*6);
  for(let i=0;i<44;i++){const x=-3+rnd()*6.6,z=(rnd()<.5?-1:1)*(3.65+rnd()*.3);put(rnd()<.5?'bush':'bush_large',x,z,.9+rnd()*.7,rnd()*6)}
  const walls=['#ffe3c4','#ffd0c0','#d6e6ff','#fff3d0','#dcefd9','#ffffff'];
  [[-4.6,-6,'a'],[-2.2,-5.8,'e'],[.6,-6,'b'],[2.8,-5.9,'d'],[7.6,-6.2,'c'],[-6.8,-4.6,'f'],[-1,-8.4,'f'],[3.6,-8.6,'a'],[-7,7.6,'c'],[7.8,8,'e'],[-.6,9.2,'b'],[8.6,-1.8,'d']].forEach(([x,z,k],i)=>put('building_'+k,x,z,1.7,0,walls[i%walls.length]));
  return {S,gate,sun};
}

// 車1台。原点はそのマス列の中心
export function makeCar(M,len,kind,h,isPlayer){
  const name=isPlayer?'sedan_sports':(len===2?CARS2[kind%CARS2.length]:CARS3[kind%CARS3.length]);
  const o=M[name].clone(),b=new THREE.Box3().setFromObject(o),sz=b.getSize(new THREE.Vector3()),sx=.82/sz.x,sl=(len-.12)/sz.z;
  o.scale.set(sx,(sx+Math.min(sl,sx*1.25))/2,sl);const g=new THREE.Group();g.add(o);
  g.rotation.y=h?Math.PI/2:0;
  if(isPlayer){const r=new THREE.Mesh(new THREE.PlaneGeometry(.94,len-.04),new THREE.MeshBasicMaterial({color:'#ffd36b',transparent:true,opacity:.5,depthWrite:false}));r.rotation.x=-Math.PI/2;r.position.y=.008;g.add(r)}
  return g;
}
export const place=(g,c,pos)=>{const m=pos+c.len/2-3;g.position.set(c.h?m:c.line-2.5,0,c.h?c.line-2.5:m)};
export function makeBlock(M){const g=new THREE.Group();box(.82,.22,.82,'#a9764f',0,.11,0,g);box(.7,.04,.7,'#5c4632',0,.23,0,g);for(const[x,z]of[[-.18,-.15],[.17,.1],[-.1,.2],[.18,-.2]]){const b=M.bush.clone();b.scale.setScalar(1);b.position.set(x,.24,z);g.add(b)}return g}
