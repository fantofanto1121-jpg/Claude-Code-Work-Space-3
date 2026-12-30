// まちなかラン: 3レーンを走る3Dランゲーム
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {boot,rnd,irnd,pick,clamp,sfx,vibrate,store} from '../core.js';
const LANE=1.9,CHARS=['a','f','m','q'];let R,scene,cam,sun,hero,mixer,acts={},act,road,M={},loader=new GLTFLoader();
const P={lane:1,prev:1,x:0,y:0,vy:0,slide:0,stumble:0,dead:0};let speed=14,dist=0,coins=0,rows=[],coinsL=[],scenery=[],nextZ=-35,sceneZ=[0,0],moving=0;
const load=(k,url)=>loader.loadAsync(url).then(g=>{g.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});M[k]=g});
function fit(k,{w,h,d}){const o=clone(M[k].scene),b=new THREE.Box3().setFromObject(o),s=b.getSize(new THREE.Vector3()),f=w?w/s.x:h?h/s.y:d/s.z;o.scale.setScalar(f);const g=new THREE.Group(),c=b.getCenter(new THREE.Vector3());o.position.set(-c.x*f,-b.min.y*f,-c.z*f);g.add(o);g.userData.len=s.z*f;return g}
function canvasTex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
const mat=c=>new THREE.MeshLambertMaterial({color:c}),box=(w,h,d,c,x=0,y=0,z=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=true;return m};
let stripe;
function barrier(){const g=new THREE.Group();stripe||=canvasTex(128,32,c=>{c.fillStyle='#fdf8ec';c.fillRect(0,0,128,32);c.fillStyle='#e8553d';for(let i=-32;i<150;i+=44){c.beginPath();c.moveTo(i,32);c.lineTo(i+22,32);c.lineTo(i+54,0);c.lineTo(i+32,0);c.fill()}});
  const bar=new THREE.Mesh(new THREE.BoxGeometry(1.6,.38,.14),new THREE.MeshLambertMaterial({map:stripe}));bar.position.y=.66;bar.castShadow=true;g.add(bar,box(.12,.85,.3,0x3a4256,-.7,.42),box(.12,.85,.3,0x3a4256,.7,.42));return g}
function gate(){const g=new THREE.Group();const sign=canvasTex(256,128,c=>{c.fillStyle='#f2b705';c.fillRect(0,0,256,128);c.strokeStyle='#222c45';c.lineWidth=12;c.strokeRect(6,6,244,116);c.fillStyle='#222c45';c.beginPath();c.moveTo(68,38);c.lineTo(188,38);c.lineTo(128,100);c.fill()});
  const s=new THREE.Mesh(new THREE.BoxGeometry(1.75,.95,.16),[mat(0x222c45),mat(0x222c45),mat(0x222c45),mat(0x222c45),new THREE.MeshLambertMaterial({map:sign}),mat(0x222c45)]);s.position.y=1.65;s.castShadow=true;g.add(s,box(.1,2.2,.1,0x3a4256,-.9,1.1),box(.1,2.2,.1,0x3a4256,.9,1.1));return g}
function train(cars,front){const g=new THREE.Group();let z=0;const kind=pick(['ta','tb','tc']);for(let i=0;i<cars;i++){const t=fit(kind,{w:1.6});t.position.z=-z-t.userData.len/2;z+=t.userData.len+.12;g.add(t)}g.userData.len=z;return g}
function addRow(){const z=nextZ,d=-z,lanes=[0,1,2].sort(()=>Math.random()-.5),nTrain=Math.random()<(dist<150?.35:.7)?(dist>350&&Math.random()<.4?2:1):0;let longest=0;
  lanes.forEach((l,i)=>{if(i<nTrain){const t=train(irnd(1,3));t.position.set((l-1)*LANE,0,z);scene.add(t);const mv=dist>500&&nTrain===1&&Math.random()<.22?7:0;rows.push({o:t,l,type:'train',len:t.userData.len,mv});longest=Math.max(longest,t.userData.len)}
    else{const r=Math.random();if(i===2&&nTrain===0&&r<.3)return;if(r<.62){const t=r<.36?barrier():gate();t.position.set((l-1)*LANE,0,z);scene.add(t);rows.push({o:t,l,type:r<.36?'low':'high',len:.3});if(r<.36&&Math.random()<.5)coinLine(l,z+2.6,5,true)}else if(Math.random()<.7)coinLine(l,z+3,irnd(4,7))}});
  nextZ=z-longest-clamp(speed*.82,11,21)-rnd(0,4)}
function coinLine(l,z,n,arc){for(let i=0;i<n;i++){const c=fit('coin',{h:.62});c.position.set((l-1)*LANE,arc?.45+Math.sin(i/(n-1)*Math.PI)*1.25:.55,z-i*(arc?1.3:1.5));scene.add(c);coinsL.push(c)}}
const TINT=[0xffd9b8,0xcfe3ff,0xffe9a8,0xd9f0c8,0xffc9c2,0xffffff],tinted=new Map;
function tint(o,c){o.traverse(m=>{if(!m.isMesh)return;const k=m.material.uuid+c;if(!tinted.has(k)){const n=m.material.clone();n.color.setHex(c);tinted.set(k,n)}m.material=tinted.get(k)})}
function addScenery(side){const k=pick(['b0','b1','b2','b3','b4','b5','b6','b7','s0','s1','sk0','sk1']);const tall=k[1]==='k';const o=fit(k,{w:tall?5:rnd(4,5.2)});tint(o,pick(TINT));o.rotation.y=side<0?Math.PI/2:-Math.PI/2;const len=new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()).z;
  o.position.set(side*(tall?11:8.2),0,sceneZ[side<0?0:1]-len/2);scene.add(o);const items=[o];
  if(Math.random()<.6){const t=fit(Math.random()<.55?'tree':'lamp',{h:rnd(2.4,3.2)});if(M.lamp&&side>0)t.rotation.y=Math.PI;t.position.set(side*4.3,0,o.position.z+rnd(-2,2));scene.add(t);items.push(t)}
  sceneZ[side<0?0:1]-=len+rnd(.3,1.2);scenery.push({items,side})}
function play(name,fade=.12){const a=acts[name];if(act===a)return;a.reset().fadeIn(fade).play();act?.fadeOut(fade);act=a}
function setHero(){const k=CHARS[store.get('run:char',0)%CHARS.length];if(hero)scene.remove(hero);const src=M['c'+k];const o=clone(src.scene),b=new THREE.Box3().setFromObject(o),f=1.55/(b.max.y-b.min.y);o.scale.setScalar(f);o.rotation.y=Math.PI;hero=new THREE.Group();hero.add(o);scene.add(hero);mixer=new THREE.AnimationMixer(o);act=null;acts={};for(const n of['idle','sprint','die','sit']){acts[n]=mixer.clipAction(THREE.AnimationClip.findByName(src.animations,n));if(n==='die'){acts[n].setLoop(THREE.LoopOnce);acts[n].clampWhenFinished=true}}play('idle')}
function clear(){rows.forEach(r=>scene.remove(r.o));coinsL.forEach(c=>scene.remove(c));scenery.forEach(s=>s.items.forEach(o=>scene.remove(o)));rows=[];coinsL=[];scenery=[];sceneZ=[14,14];while(sceneZ[0]>-120)addScenery(-1);while(sceneZ[1]>-120)addScenery(1)}
function hit(){P.dead=1;sfx('impact');sfx('hurt');vibrate(180);play('die')}
export default boot({id:'run',name:'まちなかラン',lead:'よけて、跳んで、くぐって走る',how:'左右にスワイプでレーン移動、上でジャンプ、下でスライディング',custom3d:true,always:true,idleAnim:true,unit:'点',music:()=>'bgm2',
homeExtra:()=>'<button data-a="char">走る人を変える</button>',action(G,a){if(a==='char'){store.set('run:char',(store.get('run:char',0)+1)%CHARS.length);setHero()}},
async init(G){R=new THREE.WebGLRenderer({canvas:G.cv,antialias:true});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
  scene=new THREE.Scene();scene.background=canvasTex(4,512,c=>{const g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#5fa8e8');g.addColorStop(.42,'#cfeaf7');g.addColorStop(1,'#cfeaf7');c.fillStyle=g;c.fillRect(0,0,4,512)});scene.fog=new THREE.Fog(0xcfeaf7,45,105);
  cam=new THREE.PerspectiveCamera(68,.56,.1,200);scene.add(new THREE.HemisphereLight(0xffffff,0x8090a8,1.9));sun=new THREE.DirectionalLight(0xfff0d0,1.7);sun.position.set(-7,14,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-9,right:9,top:14,bottom:-14});sun.target.position.set(0,0,-8);scene.add(sun,sun.target);
  road=canvasTex(512,512,c=>{c.fillStyle='#69718a';c.fillRect(0,0,512,512);for(let i=0;i<1400;i++){c.fillStyle=`rgba(${Math.random()<.5?'255,255,255':'20,26,44'},.06)`;c.fillRect(rnd(0,512),rnd(0,512),rnd(2,6),rnd(2,6))}c.fillStyle='#fdf8ec';for(const x of[176,328])for(let y=0;y<512;y+=128)c.fillRect(x,y,8,68);c.fillStyle='#f2b705';c.fillRect(24,0,10,512);c.fillRect(478,0,10,512)});road.repeat.set(1,28);
  const ground=(w,x,y,m)=>{const g=new THREE.Mesh(new THREE.PlaneGeometry(w,170),m);g.rotation.x=-Math.PI/2;g.position.set(x,y,-65);g.receiveShadow=true;scene.add(g)};
  ground(6.6,0,0,new THREE.MeshLambertMaterial({map:road}));ground(3,-4.8,.02,mat(0xd9d2c0));ground(3,4.8,.02,mat(0xd9d2c0));ground(60,0,-.05,mat(0x9fc47c));
  const C='m/city-commercial/',U='m/city-suburban/',T='m/train/',H='m/blocky-characters/';
  await Promise.all([...[...'abcdefgh'].map((l,i)=>load('b'+i,C+`building-${l}.glb`)),load('sk0',C+'building-skyscraper-a.glb'),load('sk1',C+'building-skyscraper-c.glb'),load('s0',U+'building-type-b.glb'),load('s1',U+'building-type-k.glb'),load('tree',U+'tree-large.glb'),load('lamp','m/city-roads/light-curved.glb'),load('ta',T+'train-electric-subway-a.glb'),load('tb',T+'train-electric-city-a.glb'),load('tc',T+'train-diesel-box-a.glb'),load('coin','m/platformer/coin-gold.glb'),...CHARS.map(c=>load('c'+c,H+`character-${c}.glb`))]);
  setHero()},
resize(G,w,h,d){if(!R)return;R.setPixelRatio(d);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()},
reset(G){Object.assign(P,{lane:1,prev:1,x:0,y:0,vy:0,slide:0,stumble:0,dead:0});speed=14;dist=0;coins=0;nextZ=-32;clear();play('idle');G.data={}},
swipe(G,d){if(P.dead)return;if(d==='left'&&P.lane>0){P.prev=P.lane;P.lane--;sfx('dash',1.3,.35)}else if(d==='right'&&P.lane<2){P.prev=P.lane;P.lane++;sfx('dash',1.3,.35)}else if(d==='up'&&P.y<=0){P.vy=9.2;P.slide=0;sfx('jump',1,.6)}else if(d==='down'){P.slide=.7;if(P.y>0)P.vy=-14;sfx('slide',1,.5)}},
key(G,c){if(c==='Space')this.swipe(G,'up')},
update(G,dt,playing){mixer.update(dt*(playing?speed/15:1));
  if(!playing)return;
  if(P.dead){P.dead+=dt;P.y=Math.max(0,P.y-dt*6);hero.position.y=P.y;if(P.dead>1.1)G.over({stats:[['走った距離',Math.floor(dist)+'m'],['コイン',coins]],delay:0});return}
  play('sprint');speed=Math.min(31,speed+dt*.23);const mv=speed*dt;dist+=mv;road.offset.y=(road.offset.y+mv/170*28)%1;
  P.x+=((P.lane-1)*LANE-P.x)*Math.min(1,dt*14);P.vy-=27*dt;P.y=Math.max(0,P.y+P.vy*dt);if(P.y===0&&P.vy<0)P.vy=0;P.slide=Math.max(0,P.slide-dt);P.stumble=Math.max(0,P.stumble-dt);
  hero.position.set(P.x,P.y,0);const inner=hero.children[0];const sl=P.slide>0&&P.y<.4;inner.rotation.x+=((sl?1.25:0)-inner.rotation.x)*Math.min(1,dt*18);inner.position.y=sl?.25:0;hero.rotation.z=((P.lane-1)*LANE-P.x)*-.09;
  nextZ+=mv;while(nextZ>-95)addRow();
  for(const s of[0,1])sceneZ[s]+=mv;
  for(let i=scenery.length;i--;){const s=scenery[i];s.items.forEach(o=>o.position.z+=mv);if(s.items[0].position.z>18){s.items.forEach(o=>scene.remove(o));scenery.splice(i,1)}}
  while(sceneZ[0]>-110)addScenery(-1);while(sceneZ[1]>-110)addScenery(1);
  for(let i=rows.length;i--;){const r=rows[i];r.o.position.z+=mv+(r.mv&&r.o.position.z>-60?r.mv*dt:0);
    const front=r.type==='train'?r.o.position.z:r.o.position.z+.15,back=front-(r.type==='train'?r.len:.3);
    if(front>-.3&&back<.3&&Math.abs(P.x-(r.l-1)*LANE)<1.15){const bad=r.type==='train'||(r.type==='low'&&P.y<.75)||(r.type==='high'&&!(P.slide>0&&P.y<.5));
      if(bad){ if(r.type==='train'&&front>1&&P.prev!==r.l&&P.lane===r.l&&!P.stumble){P.lane=P.prev;P.stumble=4;G.shake=1;sfx('hit');vibrate(80)}else if(!(r.type==='train'&&P.lane!==r.l)){hit();return}}}
    if(back>12){scene.remove(r.o);rows.splice(i,1)}}
  for(let i=coinsL.length;i--;){const c=coinsL[i];c.position.z+=mv;c.rotation.y+=dt*4;if(Math.abs(c.position.z)<.8&&Math.abs(c.position.x-P.x)<.8&&Math.abs(c.position.y-(P.y+.6))<1){coins++;sfx('coin',1+Math.random()*.08,.5);scene.remove(c);coinsL.splice(i,1)}else if(c.position.z>9){scene.remove(c);coinsL.splice(i,1)}}
  G.setScore(dist+coins*10);G.sub(`コイン ${coins}`)},
draw(G){const home=G.state==='home',s=G.shake;G.shake=Math.max(0,s-.06);
  if(home){const t=performance.now()/1000;hero.rotation.y=Math.PI+Math.sin(t*.6)*.35;cam.position.set(0,2.2,4.6);cam.lookAt(0,.8,0)}
  else{hero.rotation.y=0;cam.position.set(P.x*.55+(Math.random()-.5)*s*.3,3.9+P.y*.35,6.4);cam.lookAt(P.x*.6,1.1+P.y*.2,-6)}
  if(window.__art){if(window.__art===1){window.__art=2;G.state='pause';rows.forEach(r=>scene.remove(r.o));coinsL.forEach(c=>scene.remove(c));rows=[];coinsL=[];for(const[l,z,n]of[[0,-4.5,2],[2,-15,3]]){const t=train(n);t.position.set((l-1)*LANE,0,z);scene.add(t)}coinLine(1,-2.5,7)}const w=G.cv.parentElement.clientWidth,h=G.cv.parentElement.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w>h?46:50;w>h?cam.position.set(2.1,2.7,4.6):cam.position.set(1.3,2.4,3.3);cam.lookAt(-.2,1.1,-3);cam.updateProjectionMatrix()}
  R.render(scene,cam)}});
