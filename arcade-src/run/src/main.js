// DOWNTOWN DASH: 街を駆け抜けて警官から逃げるランゲーム
import * as THREE from 'three';
import {clone as skClone} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {World,U,load,bake,rnd,irnd,pick,clamp,lerp,glowTex,bendHook} from './world.js';
import {K,T,mirror} from './track.js';
import {Save,CH,PW,COST,BOARD,st} from './data.js';
import {audio,sfx,music,stop,muffle,rate,vib,hush,set,saveSet} from './sound.js';
import {UI} from './ui.js';
const LANE=2.75,GRAV=36,JV=12.1,$=s=>document.querySelector(s);
const cv=$('#cv'),W=new World(cv),save=new Save(),M={},mixers=[];
const G=window.__run={state:'load',t:0,ts:1,W,save};
let hero,cop,run,obs=[],coins=[],items=[],walls=[],next=0,shake=0,fovK=0,camY=0,camX=0,slow=0,last,orbit=.5;
// ---- 人物
const clips={};
class Actor{constructor(id,male){this.g=new THREE.Group();const o=skClone(M[id].scene);o.rotation.y=Math.PI;this.body=new THREE.Group();this.body.add(o);this.g.add(this.body);o.traverse(m=>{if(m.isMesh||m.isSkinnedMesh){m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;const f=q=>{q.onBeforeCompile=bendHook;q.envMapIntensity=.55;q.roughness=.72;if(/opacity/i.test(q.name)){q.alphaTest=.45;q.transparent=false;q.side=THREE.DoubleSide}};[].concat(m.material).forEach(f)}});
    this.mx=new THREE.AnimationMixer(o);this.a={};{const l=this.a.leap=this.mx.clipAction(clips[male?1:0].find(c=>c.name==='run').clone());l.weight=0}for(const c of clips[male?1:0]){const a=this.a[c.name]=this.mx.clipAction(c);if(['jump','land','roll','flip','knock','death','cheer','ninja','dodgeL','dodgeR'].includes(c.name)){a.setLoop(THREE.LoopOnce);a.clampWhenFinished=true}a.weight=0}this.cur=''}
  play(n,f=.12,sp=1,from=0){const a=this.a[n];if(!a)return;a.timeScale=sp;if(this.cur===n)return;const w=a.isRunning()||a.paused?a.weight:0;a.reset();a.time=from;a.play();a.weight=f>0&&this.cur?w:1;if(!f||!this.cur)for(const k in this.a)if(k!==n){this.a[k].stop();this.a[k].weight=0}this.cur=n;this.f=Math.max(f,.001)}
  again(n,f=.08,sp=1,from=0){if(this.cur===n){const a=this.a[n];a.paused=false;a.enabled=true;a.time=from;a.timeScale=sp;return}this.play(n,f,sp,from)}
  tick(dt){const c=this.a[this.cur];if(c){c.weight=Math.min(1,c.weight+dt/(this.f||.1));let q=0;for(const k in this.a)if(this.a[k]!==c)q+=this.a[k].weight;for(const k in this.a){const a=this.a[k];if(a===c||!a.weight)continue;a.weight*=(1-c.weight)/q;if(a.weight<.004){a.weight=0;a.stop()}}if(!q)c.weight=1}this.mx.update(dt)}}
async function character(id){if(!M[id])M[id]=await load(`m/${id}.glb`);return M[id]}
async function setHero(id){await character(id);if(hero)W.S.remove(hero.g);hero=new Actor(id,CH.find(c=>c.id===id).m);W.S.add(hero.g);hero.play('idle',0);board=M.items.getObjectByName('board').clone();board.visible=false;board.position.y=.16;hero.g.add(board);drone=M.items.getObjectByName('drone').clone();drone.visible=false;drone.scale.setScalar(1.15);drone.position.y=2.55;hero.g.add(drone)}
let board,drone;
// ---- 車体の色違い
const PAINT=['#d9dde2','#23262c','#8c1f1b','#1f3f6e','#6d7a83','#e3dccb','#2d5a45','#b5552a'],pm={};
function paint(o,k){const c=k==='taxi'?'#f2b01c':k==='police'?'#f1f3f5':k==='bus'?pick(['#e9ebee','#f0e6d2']):k==='truck'?pick(['#e9ebee','#d8dce2']):pick(PAINT),c2=k==='bus'?pick(['#1f5fa8','#1f7a52','#b3261e']):pick(['#2b5fa8','#a5281f','#2c3e50','#d98a1f']);const f=(m,c)=>{const q=m.name+c;if(!pm[q]){const n=pm[q]=m.clone();n.onBeforeCompile=bendHook;n.color.set(c);n.envMapIntensity=1.1}return pm[q]};o.traverse(m=>{if(m.isMesh){if(m.material.name==='Paint')m.material=f(m.material,c);else if(m.material.name==='Paint2')m.material=f(m.material,c2)}})}
const pool={};
function take(k){const p=pool[k]||=[];let o=p.pop();if(!o){const src=(M.veh.getObjectByName(k)||M.items.getObjectByName(k));o=src.clone();o.traverse(m=>{if(m.isMesh){m.castShadow=!/^(coin|L_)/.test(k);m.receiveShadow=true}});if(K[k]&&!K[k].ramp&&!['low','high','stack'].includes(k))paint(o,k);o.userData.k=k}W.root.add(o);o.visible=true;return o}
const give=o=>{W.root.remove(o);pool[o.userData.k].push(o)};
// ---- コイン(まとめて描く)
let CI=[];const NC=220,cs=Array(NC).fill(null),mt=new THREE.Object3D();
function initCoins(){M.items.getObjectByName('coin').traverse(m=>{if(m.isMesh){const i=new THREE.InstancedMesh(m.geometry,m.material,NC);i.frustumCulled=false;i.castShadow=true;W.root.add(i);CI.push(i)}})}
function coin(x,y,s){const i=cs.indexOf(null);if(i>=0)cs[i]={x,y,s,m:0}}
// ---- 粒
const PN=260,pp=[],pg=new THREE.BufferGeometry(),pa=new Float32Array(PN*3),pc=new Float32Array(PN*3),pz=new Float32Array(PN);pg.setAttribute('position',new THREE.BufferAttribute(pa,3));pg.setAttribute('color',new THREE.BufferAttribute(pc,3));pg.setAttribute('sz',new THREE.BufferAttribute(pz,1));for(let i=0;i<PN;i++)pp.push({t:0});
const pmat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{m:{value:glowTex},h:{value:800}},vertexShader:'attribute float sz;attribute vec3 color;varying vec3 c;uniform float h;void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=sz*h/max(.5,-p.z);}',fragmentShader:'uniform sampler2D m;varying vec3 c;void main(){gl_FragColor=vec4(c,1.)*texture2D(m,gl_PointCoord).a;}'});
const pts=new THREE.Points(pg,pmat);pts.frustumCulled=false;W.S.add(pts);const cc=new THREE.Color();
function spark(x,y,z,n,sp,c='#ffb14a',sz=.16,g=14){cc.set(c);for(let i=0;i<n;i++){const p=pp.find(p=>p.t<=0);if(!p)return;Object.assign(p,{t:rnd(.25,.65),x,y,z,vx:rnd(-1,1)*sp,vy:rnd(-.2,1.2)*sp,vz:rnd(-1,1)*sp,s:sz*rnd(.5,1.2),r:cc.r,g:cc.g,b:cc.b,gr:g});p.l=p.t}}
function parts(dt){for(let i=0;i<PN;i++){const p=pp[i];if(p.t>0){p.t-=dt;p.vy-=p.gr*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.04&&p.gr){p.y=.04;p.vy*=-.35}const k=Math.max(0,p.t/p.l);pa.set([p.x,p.y,p.z],i*3);pc.set([p.r*k,p.g*k,p.b*k],i*3);pz[i]=p.s}else pz[i]=0}pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=pg.attributes.sz.needsUpdate=true}
// ---- 風の線
const WN=46,wl=[],wg=new THREE.PlaneGeometry(.022,1).rotateX(-Math.PI/2),wm=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,fog:false}),wind=new THREE.InstancedMesh(wg,wm,WN);wind.frustumCulled=false;W.S.add(wind);for(let i=0;i<WN;i++)wl.push({x:0,y:0,z:99,l:1});const wo=new THREE.Object3D();
function windy(dt){const v=G.state==='play'&&run&&!run.dead?run.speed*(run.fly>0?1.4:1):0;wm.opacity=clamp((v-15)/24,0,1)*.34;wind.visible=v>0;if(!v)return;for(let i=0;i<WN;i++){const w=wl[i];w.z+=v*1.9*dt;if(w.z>6){const a=rnd(-.25,Math.PI+.25),q=rnd(3.1,6.5);w.x=Math.cos(a)*q;w.y=Math.max(.25,1.7+Math.sin(a)*q*.75);w.z=-rnd(12,70);w.l=rnd(2,5)*(v/22)}wo.position.set(w.x+camX*.7,w.y+camY,w.z);wo.scale.set(1,1,w.l);wo.rotation.z=Math.atan2(w.y-1.7,w.x)+Math.PI/2;wo.updateMatrix();wind.setMatrixAt(i,wo.matrix)}wind.instanceMatrix.needsUpdate=true}
// ---- コースを作る
let bag=[],lastP;
function addPattern(){const tier=run.dist<220?0:run.dist<700?(Math.random()<.3?0:1):run.dist<1500?(Math.random()<.35?1:2):(Math.random()<.3?2:3);let p;do p=pick(T[tier]);while(p===lastP&&T[tier].length>1);lastP=p;if(Math.random()<.5)p=mirror(p);
  const v=run.speed,k=clamp(v/16.5,1,2.1),b=next;let end=0;
  // 間隔だけを速さに合わせて広げる(車の長さは変えない)
  const at=s=>b+s*k;for(const[ks,l,s]of p.o){let q=at(s);for(let n of ks.split(',')){const mv=n.endsWith('!');n=n.replace('!','');const d=K[n],o=take(n),x=(l-1)*LANE,back=ks.includes('ramp')||n==='truck'&&!mv||(!mv&&Math.random()<.55);o.rotation.y=n==='ramp'?0:back&&!['low','high','stack'].includes(n)?Math.PI:0;if(mv)o.rotation.y=0;const e={o,k:n,d,l,x,s:mv?q+1020/(v+8.5):q,len:d.len,mv,near:0};o.position.set(x,0,-(e.s+d.len/2));obs.push(e);q+=d.len+(ks.includes(',')?.25:0)}end=Math.max(end,q-b)}
  for(const[l,s,n,sh,y]of p.c){const q=at(s);for(let i=0;i<n;i++){const t=n>1?i/(n-1):.5;if(sh==='arc')coin((l-1)*LANE,.9+Math.sin(t*Math.PI)*1.75,q+(t*2.6-1.3)*v*.23+3);else if(sh==='ramp')coin((l-1)*LANE,.9+t*2.9,b+s*k-1+t*8);else if(sh==='wall')coin(l<0?-4.35:4.35,y,q+i*1.7);else coin((l-1)*LANE,(y||0)+.85,(y?b+(s-p.o.find(o=>o[1]===l&&o[0].includes('ramp'))?.[2]||0)+(p.o.find(o=>o[1]===l&&o[0].includes('ramp'))?.[2]||0)*k:q)+i*1.7)}}
  for(const[sd,s,L]of p.w||[]){const q=at(s),n=Math.ceil(L*k/4),w={sd,s:q,e:q+n*4,o:[]};for(let i=0;i<n;i++){const o=take('panel');o.position.set(sd*4.72,0,-(q+i*4+2));w.o.push(o)}walls.push(w);end=Math.max(end,q+n*4-b)}
  next=b+Math.max(p.n*k,end+v*.6);
  // アイテム
  run.gap=(run.gap||0)+next-b;if(run.gap>150&&!run.fly){run.gap=rnd(-40,40);const ps=next-v*.35,kd=pick(['magnet','double','shoes','drone','magnet','double','shoes']);drop(kd,irnd(0,2),ps)}
  if(save.daily()<6&&run.dist>(run.let||150)){run.let=run.dist+260;drop('L_'+'LAPBIT'[save.d.let],irnd(0,2),next-v*.55)}
  next+=2}
function drop(k,l,s){const o=take(k);o.position.set((l-1)*LANE,1.1,-s);items.push({o,k,x:(l-1)*LANE,s,y:1.1})}
function clearAll(){obs.forEach(e=>give(e.o));items.forEach(e=>give(e.o));walls.forEach(w=>w.o.forEach(give));obs=[];items=[];walls=[];cs.fill(null)}
// ---- 走り始め
G.start=()=>{audio();clearAll();W.reset();run={dist:0,speed:18,time:0,lane:1,prev:1,x:0,y:0,vy:0,slide:0,wall:0,stum:0,cop:2.2,coin:0,score:0,style:0,combo:0,ct:0,near:0,roof:0,wallm:0,jump:0,slides:0,power:0,maxc:0,pow:{},board:0,fly:0,inv:0,cont:0,laneT:-9,air:0,buf:null};next=24;while(next<150)addPattern();G.state='play';G.ts=1;camY=0;camX=0;last=null;hero.g.position.set(0,0,0);hero.g.rotation.set(0,0,0);hero.body.rotation.set(0,0,0);hero.play('run',.2);cop.g.visible=true;cop.play('run',0);board.visible=drone.visible=false;ui.play();music('bgm2');sfx('start');save.d.runs++;if(!st.get('tut',0))run.tut=0;orbit=1};
const mult=()=>save.mult*(run.pow.double>0?2:1);
function style(n,label){run.combo++;run.ct=3.2;run.maxc=Math.max(run.maxc,run.combo);const p=Math.round(n*Math.min(10,1+(run.combo-1)*.5)*save.mult);run.style+=p;ui.style(label,p,run.combo)}
// ---- 操作
function act(d){if(G.state!=='play'||run.dead)return;const r=run;if(r.tut!==undefined)tutAct(d);
  if(d==='left'||d==='right'){const s=d==='left'?-1:1;if(r.fly>0){r.lane=clamp(r.lane+s,0,2);return}
    if(r.wall){if(s===-r.wall)leaveWall(true);return}
    const nl=r.lane+s;if(nl<0||nl>2){const w=walls.find(w=>w.sd===s&&w.s<r.dist+r.speed*.35&&w.e>r.dist+3);if(w){r.wall=s;r.wobj=w;r.vy=0;r.slide=0;hero.play(s<0?'wallL':'wallR',.1,1.15);sfx('whoosh',1,.7,s*.5);style(20,'ウォールラン');vib(12)}else{r.buf=null;shake=Math.max(shake,.12)}return}
    // 直前でかわしたら「ギリギリ回避」
    const o=obs.find(e=>e.l===r.lane&&!e.near&&e.s>r.dist-.2&&e.s-r.dist<r.speed*.42*(e.mv?1.5:1)&&top(e)>r.y+.5);if(o){o.near=1;r.near++;style(25,'ギリギリ回避');slow=.16;sfx('whoosh',1.25,.9,-s*.5);vib(18);spark(r.x-s*.6,r.y+1,-.6,10,3,'#ffe2b0',.09,0)}
    r.prev=r.lane;r.lane=nl;r.laneT=r.time;sfx('dash',1.35,.28,s*.3);}
  else if(d==='up'){if(r.fly>0)return;if(r.wall){leaveWall(false);return}if(r.y<=r.gy+.12&&r.vy<=0||r.time-r.offT<.1){jump()}else r.buf={d,t:.16}}
  else if(d==='down'){if(r.fly>0||r.wall)return;r.slides++;if(r.y>r.gy+.12){r.vy=-19;r.buf={d,t:.3}}else slideNow()}}
function jump(){const r=run,h=r.pow.shoes>0?1.38:1;r.vy=JV*h;r.y=Math.max(r.y,r.gy)+.02;r.slide=0;r.jump++;r.air=0;if(!r.board)h>1?hero.again('ninja',.1,.85,.16):leap();sfx('jump',1,.55);spark(r.x,r.y+.05,0,6,1.6,'#d8cbb8',.12,2)}
const leap=(f=.1)=>hero.again('leap',f,.3,.2);
function slideNow(){const r=run;r.slide=.72;if(!r.board)hero.again('slide',.1,1);sfx('slide',1,.55);r.slT=r.time}
function leaveWall(hop){const r=run,s=r.wall;r.wall=0;r.vy=hop?8.5:JV*1.02;r.lane=s<0?0:2;r.prev=r.lane;if(hop)r.lane=1;r.jump++;leap();sfx('jump',1.1,.55)}
G.board=()=>{if(G.state!=='play'||run.board>0||run.dead||run.fly>0)return;if(save.d.boards<1){ui.toast('ボードがありません');return}save.d.boards--;run.board=22;board.visible=true;hero.play('board',.15);sfx('level_up',1.1,.6);spark(run.x,run.y+.3,0,24,4,'#8fd0ff',.16,2);ui.boards()};
const top=e=>e.d.top;
function profile(e,s){const t=s-e.s;if(e.d.ramp)return clamp(t/e.len,0,1)*e.d.top;if(e.d.len===4.6)return t<1||t>e.len-.9?1.02:e.d.top;return e.d.top}
// ---- ぶつかる
function stumble(from){const r=run;if(r.inv>0)return;if(r.stum>0&&r.cop<4){crash('捕まった');return}r.stum=5.5;r.cop=Math.min(r.cop,5);r.combo=0;r.ct=0;shake=.35;sfx('hit',.9,.8);sfx('siren',1,.35);vib(70);r.lane=from;spark(r.x,r.y+1.1,0,16,3.5);ui.warn(true)}
function crash(why='激突'){const r=run;if(r.inv>0)return;if(r.board>0){r.board=0;board.visible=false;r.inv=2.4;sfx('impact',.9,1);shake=.6;spark(r.x,r.y+.6,0,60,7,'#8fd0ff',.22);G.blast();hero.play('run',.1);ui.toast('ボードが守ってくれた');vib(90);return}
  r.dead=.001;r.why=why;r.slide=0;r.wall=0;sfx('impact');sfx('hurt',1,.8);vib(200);shake=.9;spark(r.x,r.y+1,-.5,60,7);hero.play(why==='捕まった'?'death':'knock',.06,1.05);G.ts=.35;stop();ui.warn(false)}
G.blast=()=>{for(const e of obs.filter(e=>e.s<run.dist+34)){spark(e.x,1,-(e.s-run.dist),10,5,'#ffd9a0');give(e.o)}obs=obs.filter(e=>e.s>=run.dist+34)};
G.cont=()=>{const c=G.contCost();save.d.coins-=c;run.cont++;run.dead=0;G.state='play';G.blast();Object.assign(run,{inv:2.6,y:0,vy:0,stum:0,cop:9,lane:1,wall:0,slide:0});hero.g.position.y=0;hero.play('run',.15);G.ts=1;ui.play();music('bgm2');sfx('level_up')};
G.contCost=()=>200*2**run.cont;
G.end=()=>{G.state='over';const s=Math.floor(run.score),best=s>save.d.best;if(best)save.d.best=s;save.d.far=Math.max(save.d.far,Math.floor(run.dist));save.d.coins+=run.coin;const up=save.nextSet();save.write();ui.account?.record(s,save.d);hero.play(best?'cheer':'talk',.3);cop.g.visible=false;ui.result(best,up);sfx(best?'fanfare':'lose')};
// ---- 説明(最初の1回)
const TU=[['left','right','左右にスワイプで車線を変える'],['up','up','上にスワイプで跳ぶ'],['down','down','下にスワイプでくぐる']];
function tutAct(d){const t=TU[run.tut];if(t&&t.slice(0,2).includes(d)){run.tut++;run.tutT=1.1;ui.tip('');if(run.tut>=3){st.set('tut',1);run.tut=undefined;ui.toast('車の屋根にも乗れます')}}}
// ---- 1コマ
function step(dt){const r=run;r.time+=dt;
  if(r.dead){r.dead+=dt/G.ts;G.ts=Math.min(1,G.ts+dt*1.2);r.y=Math.max(r.gy||0,r.y-9*dt);r.dist-=Math.max(0,(.5-r.dead)*3)*dt;hero.g.position.y=r.y;cop.g.visible=true;const cz=Math.max(.95,3.4-r.dead*2.6);cop.g.position.set(r.x-.95,0,cz-.35);cop.play(cz<=1?'talk':'run',.2);if(r.dead>1.9&&G.state==='play'){if(save.d.coins+0>=G.contCost()&&r.dist>120){G.state='cont';ui.cont()}else G.end()}return}
  if(r.tut!==undefined){r.tutT=(r.tutT??1.4)-dt;if(r.tutT<=0)ui.tip(TU[r.tut][2],TU[r.tut][0])}
  r.speed=18+17*(1-Math.exp(-r.time/75));const v=r.speed*(r.fly>0?1.25:1),mv=v*dt;r.dist+=mv;
  r.score+=mv*mult();if(r.ct>0){r.ct-=dt;if(r.ct<=0)r.combo=0}
  for(const k in r.pow)if(r.pow[k]>0)r.pow[k]-=dt;if(r.board>0){r.board-=dt;if(r.board<=0){board.visible=false;hero.play('run',.15);sfx('ui')}}r.inv-=dt;r.stum=Math.max(0,r.stum-dt);if(r.stum<=0&&r.warned){r.warned=0;ui.warn(false)}if(r.stum>0)r.warned=1;
  while(next<r.dist+165)addPattern();
  // 横
  const tx=r.wall?r.wall*4.18:(r.lane-1)*LANE,ox=r.x;r.x+=(tx-r.x)*Math.min(1,dt*(r.wall?11:14.5));
  // 足もとの高さと当たり
  let gy=0,bl=null;for(const e of obs){if(e.mv&&e.s-r.dist<120){e.s-=8.5*dt;e.o.position.z=-(e.s+e.len/2)}const a=e.s-.28,b=e.s+e.len+.2;if(r.dist<a||r.dist>b||Math.abs(r.x-e.x)>e.d.w/2+.12)continue;
    if(e.k==='high'){if(!(r.slide>0&&r.y<.35)&&r.y<2.3)bl=e;else if(!e.near){e.near=1;if(r.time-r.slT<.34){r.near++;style(15,'すべり込み')}}continue}
    const h=profile(e,r.dist);if(e.d.ramp){if(r.y>=h-.75)gy=Math.max(gy,h);else bl=e}else if(r.y>=h-.55){gy=Math.max(gy,h)}else if(r.vy>0&&r.y>=h-.95)gy=Math.max(gy,0);else bl=e}
  if(bl&&!(r.fly>0)&&!r.wall&&r.inv<=0){const side=r.dist-bl.s>1.0&&r.time-r.laneT<.42&&bl.l===r.lane&&!bl.mv;if(side)stumble(r.prev);else if(bl.k==='low'&&r.y>.45){r.vy=Math.max(r.vy,4)}else{crash();return}}
  // 縦
  if(r.fly>0){r.fly-=dt;r.y+=(7.2-r.y)*Math.min(1,dt*4);r.vy=0;drone.visible=true;hero.play('fly',.25);if(r.fly<=0){drone.visible=false;r.vy=0;r.inv=1.6;leap(.2)}}
  else if(r.wall){r.y+=(1.75-r.y)*Math.min(1,dt*8);r.wallm+=mv;r.score+=mv*mult()*1.5;if(Math.random()<.5)spark(r.wall*4.55,r.y+.1,rnd(-.4,.3),1,2,'#ffc27a',.1);if(r.dist>r.wobj.e-1){leaveWall(false);r.vy=9}}
  else{const wasAir=r.y>r.gyo+.1;if(r.y>gy+.02||r.vy>0){r.vy-=GRAV*dt;r.y+=r.vy*dt;r.air+=dt}else if(gy<r.gyo-.6&&r.y>gy+.1){r.offT=r.time}
    if(r.y<=gy){const hard=r.vy<-9;r.y=gy;if(r.vy<0){r.vy=0;if(r.air>.12){sfx('land',1,hard?.7:.4);spark(r.x,r.y+.04,0,hard?10:5,hard?2.6:1.4,'#cbbda8',.13,2);shake=Math.max(shake,hard?.14:.05);if(!r.slide&&!r.board)hero.play('run',.12,1);if(gy>1.2&&!r.onroof){style(gy>2?20:10,gy>2?'屋根に着地':'ボンネット越え')}}r.air=0}r.offT=-9}else if(r.y>gy+.4&&r.vy<=0&&r.air<.04){r.air+=.05;if(!r.slide&&!r.board)leap(.16)}
    r.onroof=gy>1.2;if(r.onroof&&r.y<gy+.1)r.roof+=mv}
  r.gyo=gy;r.gy=gy;
  if(r.buf){r.buf.t-=dt;if(r.buf.t<=0)r.buf=null;else if(r.y<=gy+.02&&r.vy<=0&&!r.wall){const b=r.buf.d;r.buf=null;b==='up'?jump():slideNow()}}
  if(r.slide>0){r.slide-=dt;if(Math.random()<.6)spark(r.x+rnd(-.2,.2),r.y+.05,.2,1,2.4,'#ffc88a',.09);if(r.slide<=0&&r.y<=gy+.05&&!r.board)hero.play('run',.14)}
  if(r.y<=gy+.05&&!r.slide&&!r.wall&&!r.board&&!(r.fly>0)&&r.air===0){hero.play('run',.14);hero.a.run.timeScale=.85+r.speed*.024;r.stp=(r.stp||0)+dt*(r.speed*.21+1.9);if(r.stp>1){r.stp-=1;sfx('step',rnd(.9,1.1),.16)}}
  // コイン
  const mg=r.pow.magnet>0||r.fly>0,py=r.y+.95;for(let i=0;i<NC;i++){const c=cs[i];if(!c)continue;const dz=c.s-r.dist;if(dz<-6){cs[i]=null;continue}if(dz<(mg?13:3)){const dx=r.x-c.x,dy=py-c.y;if(mg&&dz<13&&Math.abs(dx)<(r.fly>0?4:9)){const k=Math.min(1,dt*10);c.x+=dx*k;c.y+=dy*k;c.s-=dz*k*.55}if(Math.abs(dz)<.85&&Math.abs(dx)<.95&&Math.abs(dy)<1.25){cs[i]=null;r.coin++;r.cp=r.time-(r.ctm||-9)<.5?Math.min(14,(r.cp||0)+1):0;r.ctm=r.time;sfx('coin',1+r.cp*.045,.42);spark(c.x,c.y,-dz,4,2.4,'#ffd45a',.13,0);ui.coin(r.coin)}}}
  // 空の上のコイン
  if(r.fly>1.2&&(r.fs||0)<r.dist+70){r.fs=Math.max(r.fs||0,r.dist+18);const l=irnd(0,2);for(let i=0;i<7;i++)coin((l-1)*LANE,8.1,r.fs+i*2);r.fs+=22}
  for(let i=items.length;i--;){const e=items[i],dz=e.s-r.dist;e.o.rotation.y+=dt*2.6;e.o.position.y=e.y+Math.sin(G.t*3+i)*.12;if(dz<-5){give(e.o);items.splice(i,1);continue}if(Math.abs(dz)<1&&Math.abs(e.x-r.x)<1.2&&Math.abs(e.y-py)<1.7){give(e.o);items.splice(i,1);got(e.k)}}
  for(let i=obs.length;i--;)if(obs[i].s+obs[i].len<r.dist-(obs[i].k==='high'?1.1:9)){give(obs[i].o);obs.splice(i,1)}for(let i=walls.length;i--;)if(walls[i].e<r.dist-9){walls[i].o.forEach(give);walls.splice(i,1)}
  // 警官
  r.cop+=((r.stum>0?2.3:r.time<2.6?2.4:11)-r.cop)*Math.min(1,dt*(r.stum>0?2.4:.9));cop.g.visible=r.cop<8.5;cop.g.position.set(lerp(cop.g.position.x,r.x*.85+.5,Math.min(1,dt*7)),0,r.cop);cop.a.run.timeScale=.85+r.speed*.024;
  // 人物の姿勢
  const hx=hero.g;hx.position.set(r.x,r.y,0);const lean=clamp((tx-r.x)*.16,-.32,.32);hx.rotation.z+=((r.wall?0:-lean)-hx.rotation.z)*Math.min(1,dt*12);hero.body.rotation.y+=((r.board>0?Math.PI*.42:-(tx-r.x)*.2)-hero.body.rotation.y)*Math.min(1,dt*10);hero.body.position.y=r.board>0?.2+Math.sin(G.t*5)*.04:0;board.position.y=.18+Math.sin(G.t*5)*.04;hx.visible=!(r.inv>0&&r.board<=0&&!r.fly&&Math.floor(r.inv*12)%2);
  if(r.board>0&&Math.random()<.5)spark(r.x+rnd(-.2,.2),r.y+.1,.5,1,1.2,'#8fd0ff',.12,3);
  for(const p of[...ui.pr(dt)]){}
  const done=save.track({dist:r.dist,coin:r.coin,near:r.near,roof:r.roof,wall:r.wallm,jump:r.jump,slide:r.slides,power:r.power,combo:r.maxc,score:r.score+r.style,get _0(){return r.m0||0},set _0(v){r.m0=v},get _1(){return r.m1||0},set _1(v){r.m1=v},get _2(){return r.m2||0},set _2(v){r.m2=v}});done.forEach(t=>{ui.mission(t);sfx('level_up',1,.7)});
  ui.hud(r,mult(),v)}
function got(k){const r=run;if(k[0]==='L'){save.d.let++;sfx('gem',1+save.d.let*.06,.8);ui.letter(save.d.let);if(save.d.let>=6){save.d.coins+=500;save.d.boards+=2;ui.toast('LAPBIT 完成 コイン500 ボード2');sfx('fanfare',1,.7)}return}
  r.power++;const t=PW[k].t[save.d.lv[k]];sfx('level_up',1.15,.7);spark(r.x,r.y+1,0,26,4,PW[k].c,.2,3);ui.toast(PW[k].n);if(k==='drone'){r.fly=t;r.slide=0;r.wall=0;r.fs=0}else r.pow[k]=t}
// ---- カメラ
const cp=new THREE.Vector3(),ct=new THREE.Vector3();
function camera(dt){if(G.cam)return G.cam(W.cam,dt);const c=W.cam,p=cv.clientHeight>cv.clientWidth;let f;
  if(G.state==='home'||G.state==='load'){const t=G.t;const a=.42+Math.sin(t*.22)*.16;if(p){cp.set(Math.sin(a)*4.5,1.3,Math.cos(a)*4.5);ct.set(0,1.0,0);f=52}else{cp.set(Math.sin(a)*3.7,1.35,Math.cos(a)*3.7);const q=ui.open?-1:1;ct.set(-Math.cos(a)*.95*q,1.08,Math.sin(a)*.95*q);f=40}c.position.lerp(cp,orbit>=1?1:Math.min(1,dt*4));c.lookAt(ct);orbit=0}
  else{const r=run,s=shake*shake;camY+=((r.fly>0?r.y-1:r.wall?.8:Math.max(r.gy||0,(r.y||0)*.45))-camY)*Math.min(1,dt*5.5);camX+=(r.x*(p?.72:.6)-camX)*Math.min(1,dt*9);const k=clamp((r.speed-18)/16,0,1),st=orbit>0?orbit:0;if(orbit>0)orbit=Math.max(0,orbit-dt*1.1);const D=p?4.9:4.9,H=p?2.85:2.45;cp.set(camX+rnd(-1,1)*s*.5,camY+H+rnd(-1,1)*s*.4,D-k*.35);ct.set(camX*.9+r.x*.1,camY+(p?1.25:1.35),-9);if(st>0){const e=st*st*(3-2*st);cp.lerp(ct.clone().set(2.2,1.5,-3.6),e);const l=ct.clone().lerp(new THREE.Vector3(0,1.1,0),e);ct.copy(l)}if(r.dead){const e=Math.min(1,r.dead*.9);cp.lerp(new THREE.Vector3(r.x+2.2,1.7+r.y,4.1),e);ct.lerp(new THREE.Vector3(r.x,.75+r.y,0),e)}c.position.copy(cp);c.lookAt(ct);c.rotation.z+=(r.wall?r.wall*.075:0)+(((r.lane-1)*LANE-r.x)*-.006);fovK+=((slow>0?-5:r.fly>0?9:0)-fovK)*Math.min(1,dt*9);f=(p?76:64)+k*13+fovK}
  shake=Math.max(0,shake-dt*1.6);if(Math.abs(c.fov-f)>.02){c.fov=f;c.updateProjectionMatrix()}}
// ---- 毎コマ
let fps=60,pr=1,lt=performance.now(),acc=0;
function size(){const w=innerWidth,h=innerHeight;W.resize(w,h,pr);pmat.uniforms.h.value=h*pr*.9;document.body.classList.toggle('land',w>h)}
function loop(now){requestAnimationFrame(loop);const raw=(now-lt)/1000;lt=now;if(raw<=0)return;const real=Math.min(.05,raw);fps=lerp(fps,1/raw,.04);acc+=raw;if(acc>2.5&&set.q==='auto'&&document.visibilityState==='visible'){acc=0;const mx=Math.min(devicePixelRatio||1,1.75);if(fps<44&&pr>.75){pr=Math.max(.7,pr-.18);size()}else if(fps>57&&pr<mx-.05&&!G.lock){pr=Math.min(mx,pr+.1);size()}}
  if(G.state==='pause'||G.state==='load'){if(G.state==='pause')W.R.render(W.S,W.cam);return}
  if(slow>0)slow-=real;const dt=real*G.ts*(slow>0?.42:1);G.t+=dt;
  if(G.state==='play'){const n=Math.max(1,Math.ceil(dt/.0125));for(let i=0;i<n;i++)if(G.state==='play')step(dt/n)}else if(G.state==='home'){hero.g.position.set(0,0,0);hero.g.rotation.set(0,0,0);hero.body.rotation.y+=(Math.PI-hero.body.rotation.y)*Math.min(1,dt*8);hero.body.position.y=0}
  const d=run?.dist||0;W.update(d,dt);windy(dt);const k=G.state==='home'?(G.home||0):d/900;W.time(k);U.uBend.value.x=G.state==='home'?0:Math.sin(d*.0042)*.00085;
  hero.tick(dt);if(cop.g.visible)cop.tick(dt);
  if(G.state!=='home'){const a=G.t*3.4;let n=0;mt.scale.setScalar(1);for(let i=0;i<NC;i++){const c=cs[i];if(!c||c.s-d>105)continue;mt.position.set(c.x,c.y,-c.s);mt.rotation.y=a+c.s*.25;mt.updateMatrix();for(const m of CI)m.setMatrixAt(n,mt.matrix);n++}for(const m of CI){m.count=n;m.instanceMatrix.needsUpdate=true}}
  parts(dt);camera(real);W.R.render(W.S,W.cam)}
G.art={step,obs:()=>obs,K,take,setHero,hero:()=>hero,cop:()=>cop};
G.goHome=()=>{stop();clearAll();run=null;W.reset();G.state='home';G.ts=1;cop.g.visible=false;board.visible=drone.visible=false;hero.g.visible=true;hero.play('idle',.2);W.sun.position;for(const m of CI)m.count=0;cs.fill(null);orbit=1;hero.body.rotation.y=Math.PI;ui.home()};
G.pause=()=>{if(G.state!=='play'||run.dead)return;G.state='pause';muffle(true);ui.pause()};G.resume=()=>{G.state='play';muffle(false);lt=performance.now();ui.play()};
G.setHero=async id=>{await setHero(id);save.d.ch=id;save.write()};G.preview=setHero;G.runData=()=>run;G.act=act;
const ui=G.ui=new UI(G,save);
// ---- 入力
const tc=new Map();let tapT=0;
cv.addEventListener('pointerdown',e=>{audio();if(G.state!=='play')return;tc.set(e.pointerId,{x:e.clientX,y:e.clientY,t:performance.now(),d:0})});
cv.addEventListener('pointermove',e=>{const s=tc.get(e.pointerId);if(!s)return;const dx=e.clientX-s.x,dy=e.clientY-s.y,m=Math.max(18,Math.min(innerWidth,innerHeight)*.055);if(Math.max(Math.abs(dx),Math.abs(dy))>m){act(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):dy>0?'down':'up');s.x=e.clientX;s.y=e.clientY;s.d++;if(s.d>0&&performance.now()-s.t<600)tc.delete(e.pointerId)}});
const upp=e=>{const s=tc.get(e.pointerId);tc.delete(e.pointerId);if(s&&!s.d&&performance.now()-s.t<230){const n=performance.now();if(n-tapT<340){G.board();tapT=0}else tapT=n}};cv.addEventListener('pointerup',upp);cv.addEventListener('pointercancel',e=>tc.delete(e.pointerId));
const KY={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',Space:'up',ArrowDown:'down',KeyS:'down'};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.code==='Escape'||e.code==='KeyP'){G.state==='play'?G.pause():G.state==='pause'&&G.resume();return}if(e.code==='Enter'&&G.state==='home'&&!ui.open){G.start();return}if(e.repeat)return;if(e.code==='ShiftLeft'||e.code==='ShiftRight'||e.code==='KeyE'){G.board();return}if(KY[e.code]){e.preventDefault();act(KY[e.code])}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){G.pause();hush(true)}else hush(false)});addEventListener('resize',size);addEventListener('contextmenu',e=>e.target.tagName!=='INPUT'&&e.preventDefault());
// ---- 読み込み
(async()=>{try{pr=Math.min(devicePixelRatio||1,1.5);size();const F=[['city','city'],['veh','veh'],['items','items'],['am','am'],['af','af'],['cop','cop'],[save.d.ch,save.d.ch]];let n=0;const P=await Promise.all(F.map(async([k,u])=>{const g=await load(`m/${u}.glb`);ui.load(++n/F.length);return[k,g]}));for(const[k,g]of P)M[k]=['city','veh','items'].includes(k)?bake(g.scene):g;M.cop.scene.traverse(m=>{if(m.isMesh&&/pistol/i.test(m.material.name))m.visible=false});const trim=L=>{for(const c of L){const t0=Math.min(...c.tracks.map(t=>t.times[0]));for(const t of c.tracks){t.times=t.times.slice();for(let i=0;i<t.times.length;i++)t.times[i]-=t0}c.resetDuration()}return L};clips[1]=trim(M.am.animations);clips[0]=trim(M.af.animations);
  for(const k of['veh','items'])M[k].traverse(m=>{if(m.isMesh){m.material.onBeforeCompile=bendHook;if(/SirenR|SirenB/.test(m.material.name))G[m.material.name]=m.material}});await W.init(M);initCoins();await setHero(save.d.ch);cop=new Actor('cop',1);cop.g.visible=false;W.S.add(cop.g);ui.connect();
  G.goHome();requestAnimationFrame(t=>{lt=t;loop(t)});document.body.classList.add('ready')}catch(e){console.error(e);ui.fail(e)}})();
