import * as THREE from 'three';
import {loadModels} from './models.js';
import {makeWorld,makeCar,makeBlock,place,THEMES} from './scene.js';
import {hint,occupancy} from './solver.js';
import LEVELS from './levels.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KEY='parkout-v1',CH=['初級','中級','上級','達人'],CHS=['朝の駐車場','昼の駐車場','夕方の駐車場','雨上がりの駐車場'];
let save={best:{},stars:{},bgm:60,se:80,vib:true,lite:false,last:0};
try{Object.assign(save,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch{}};
const unlocked=()=>{let n=0;while(n<LEVELS.length-1&&save.stars[n])n++;return n};

// 音
let ac,buf={},seg,bg;
const SE=['tap1','wall1','cup1','point1','win1','start1','push'];
function audio(){
  if(ac){if(ac.state==='suspended')ac.resume();return}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();seg=ac.createGain();seg.gain.value=save.se/100;seg.connect(ac.destination);
  for(const n of SE)fetch(`snd/${n}.mp3`).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(d=>buf[n]=d).catch(()=>{});
  bg=new Audio('snd/bgm.mp3');bg.loop=true;bg.volume=save.bgm/100*.55;bg.play().catch(()=>{});
}
const play=(n,rate=1)=>{if(!ac||!buf[n])return;const s=ac.createBufferSource();s.buffer=buf[n];s.playbackRate.value=rate;s.connect(seg);s.start()};
const buzz=t=>{if(save.vib)navigator.vibrate?.(t)};
document.addEventListener('visibilitychange',()=>{if(!bg)return;if(document.hidden){bg.pause();ac.suspend()}else{bg.play().catch(()=>{});ac.resume()}});
addEventListener('pointerdown',audio,{capture:true});

// 3D
let R;
try{R=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance'})}
catch(e){$('#load p').textContent='このブラウザでは3D表示ができません。別のブラウザで開いてください。';$('#load u').hidden=true;throw e}
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NeutralToneMapping;
const cam=new THREE.PerspectiveCamera(28,1,1,100);
let M,W,theme=-1,lvl=0,cars=[],fix=[],pos=[],meshes=[],blocks=[],moves=0,hist=[],mode='home',busy=false,tweens=[],ghost,confetti,shownHint=false;
const quality=()=>{R.setPixelRatio(Math.min(devicePixelRatio,save.lite?1.25:2));R.shadowMap.enabled=!save.lite;W?.S.traverse(o=>{if(o.material)o.material.needsUpdate=true});resize()};
function resize(){
  const w=innerWidth,h=innerHeight;R.setSize(w,h);cam.aspect=w/h;
  // 盤面を、上下の表示を除いた領域の中央に大きく収める
  const top=mode==='game'?118:h*.27,bot=mode==='game'?112:h*.33,side=w>h*1.1?(mode==='game'?20:w*.42):0;
  const vw=w-side,vh=w>h*1.1&&mode!=='game'?h*.9:Math.max(160,h-top-bot),cx=w>h*1.1&&mode!=='game'?w-vw/2:w/2,cy=w>h*1.1&&mode!=='game'?h/2:top+vh/2;
  const px=Math.min(vw/7.5,vh/7.1);           // 1マスの画面上の大きさ
  const dist=h/(2*Math.tan(14*Math.PI/180)*px);
  cam.position.set(0,dist*.906,dist*.423);cam.lookAt(0,0,0);
  cam.setViewOffset(w,h,w/2-cx,h/2-cy,w,h);cam.updateProjectionMatrix();
  if(W){W.S.fog.near=dist+9;W.S.fog.far=dist+40}
}
addEventListener('resize',resize);
function load(i){
  lvl=i;const L=LEVELS[i],t=Math.floor(i/15);
  if(t!==theme){theme=t;W=makeWorld(M,t);meshes=[];blocks=[]}
  [...meshes,...blocks].forEach(m=>W.S.remove(m));clearHint();clearConfetti();tweens=[];busy=false;
  cars=L.c.map(([h,len,line,p])=>({h,len,line,pos:p}));fix=L.w;pos=cars.map(c=>c.pos);
  let k2=i*3,k3=i;meshes=cars.map((c,j)=>{const m=makeCar(M,c.len,j===0?0:c.len===2?k2++:k3++,c.h,j===0);place(m,c,c.pos);m.userData.i=j;W.S.add(m);return m});
  blocks=fix.map(f=>{const b=makeBlock(M);b.position.set(f%6-2.5,0,(f/6|0)-2.5);W.S.add(b);return b});
  W.gate.rotation.x=0;moves=0;hist=[];resize();hud();
}
const tween=(ms,f)=>new Promise(res=>tweens.push({t0:performance.now(),ms,f,res}));
const ease=k=>k<.5?4*k*k*k:1-(-2*k+2)**3/2;
function moveMesh(j,to,ms=180){const c=cars[j],a=meshes[j].position.clone(),m=new THREE.Object3D();place(m,c,to);return tween(ms,k=>meshes[j].position.lerpVectors(a,m.position,ease(k)))}

// 操作
const ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.3),pt=new THREE.Vector3();
let drag=null;
const at=e=>{ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);return ray.ray.intersectPlane(plane,pt)};
$('#c').addEventListener('pointerdown',e=>{
  if(mode!=='game'||busy||drag||!at(e))return;
  const x=Math.floor(pt.x+3),z=Math.floor(pt.z+3);if(x<0||x>5||z<0||z>5)return;
  const j=cars.findIndex((c,i)=>c.h?z===c.line&&x>=pos[i]&&x<pos[i]+c.len:x===c.line&&z>=pos[i]&&z<pos[i]+c.len);if(j<0)return;
  const c=cars[j],occ=occupancy(cars,fix,pos),free=p=>!occ[c.h?c.line*6+p:p*6+c.line];
  let lo=pos[j],hi=pos[j];while(lo>0&&free(lo-1))lo--;while(hi+c.len<6&&free(hi+c.len))hi++;
  drag={j,lo,hi,s:c.h?pt.x:pt.z,p:pos[j],id:e.pointerId,bumped:false};$('#c').setPointerCapture(e.pointerId);play('tap1');meshes[j].position.y=.06;
});
$('#c').addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id||!at(e))return;const c=cars[drag.j],want=pos[drag.j]+(c.h?pt.x:pt.z)-drag.s,p=Math.max(drag.lo,Math.min(drag.hi,want));
  const over=want-p;if(Math.abs(over)>.25&&!drag.bumped){drag.bumped=true;play('wall1',1.2);buzz(15)}else if(Math.abs(over)<.05)drag.bumped=false;
  drag.p=p;place(meshes[drag.j],c,p);meshes[drag.j].position.y=.06;
});
const up=e=>{
  if(!drag||e.pointerId!==drag.id)return;const{j,p,lo,hi}=drag;drag=null;meshes[j].position.y=0;
  // 少しだけ引いた向きにも1マス進める
  const d=p-pos[j],to=Math.max(lo,Math.min(hi,Math.abs(d)>.22&&Math.abs(d)<.5?pos[j]+Math.sign(d):Math.round(p)));
  place(meshes[j],cars[j],p);commit(j,to);
};
$('#c').addEventListener('pointerup',up);$('#c').addEventListener('pointercancel',up);
async function commit(j,to){
  const from=pos[j];moveMesh(j,to,110);if(to===from)return;
  clearHint();const last=hist[hist.length-1];
  if(last&&last.j===j){if(last.from===to){hist.pop();moves--}}else{hist.push({j,from});moves++}  // 同じ車を続けて動かすのは1手
  pos[j]=to;play('cup1',.85+Math.random()*.2);buzz(8);hud();
  if(j===0&&to===4)win();
}
async function win(){
  busy=true;const i=lvl,opt=LEVELS[i].p,st=moves<=opt?3:moves<=Math.ceil(opt*1.5)?2:1,first=!save.best[i];
  const newBest=first||moves<save.best[i];if(newBest)save.best[i]=moves;save.stars[i]=Math.max(st,save.stars[i]||0);save.last=Math.min(i+1,LEVELS.length-1);store();
  await tween(160,()=>{});play('start1');tween(450,k=>W.gate.rotation.x=-ease(k)*1.45);await tween(380,()=>{});if(lvl!==i||mode!=='game')return;
  play('push',1.1);const m=meshes[0],x0=m.position.x;
  const path=new THREE.CurvePath(),V=(x,z)=>new THREE.Vector3(x,0,z);
  path.add(new THREE.LineCurve3(V(x0,-.5),V(4.2,-.5)));path.add(new THREE.QuadraticBezierCurve3(V(4.2,-.5),V(5.6,-.5),V(5.6,1)));path.add(new THREE.LineCurve3(V(5.6,1),V(5.6,13)));
  await tween(1500,k=>{const u=k*k*.55+k*.45,p=path.getPointAt(u),t=path.getTangentAt(u);m.position.copy(p);m.rotation.y=Math.atan2(t.x,t.z)});
  if(lvl!==i||mode!=='game')return;
  play('win1');buzz([30,40,60]);burst();
  $('#res h2').textContent=st===3?'お見事':'脱出成功';
  $$('#res .stars i').forEach((e,k)=>e.classList.toggle('on',k<st));
  $('#rm').textContent=moves;$('#ro').textContent=opt;
  $('#rn').textContent=i===LEVELS.length-1?'全60ステージの最後です':st<3?`${opt}手で出せると星3つです`:newBest&&!first?'自己ベストを更新しました':'最少手数で出せました';
  $('#next').hidden=i===LEVELS.length-1;$('#res').hidden=false;
}
function burst(){
  const n=90,g=new THREE.PlaneGeometry(.1,.16),ms=['#d2493a','#f0b943','#3f78b8','#f4f1ea','#5b9a6a'].map(c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));
  confetti=new THREE.Group();for(let i=0;i<n;i++){const m=new THREE.Mesh(g,ms[i%5]);m.position.set((Math.random()-.5)*7,3+Math.random()*3,(Math.random()-.5)*6);m.userData={v:1.2+Math.random()*1.4,r:Math.random()*8-4};confetti.add(m)}W.S.add(confetti);
}
const clearConfetti=()=>{if(confetti){W.S.remove(confetti);confetti=null}};
function clearHint(){if(ghost){W.S.remove(ghost);ghost=null}}
function showHint(){
  if(busy||drag)return;clearHint();const m=hint(cars,fix,pos);if(!m)return;const c=cars[m.car];
  ghost=new THREE.Group();const q=new THREE.Mesh(new THREE.BoxGeometry(c.h?c.len-.1:.88,.5,c.h?.88:c.len-.1),new THREE.MeshBasicMaterial({color:'#ffe08a',transparent:true,opacity:.45,depthWrite:false}));
  place(q,c,m.to);q.position.y=.27;ghost.add(q);
  const a=new THREE.Mesh(new THREE.ConeGeometry(.24,.5,3),new THREE.MeshBasicMaterial({color:'#fff7df'})),d=Math.sign(m.to-pos[m.car]);
  place(a,c,pos[m.car]);a.position.y=1.05;a.rotation.set(c.h?0:d*Math.PI/2,0,c.h?-d*Math.PI/2:0);ghost.add(a);ghost.userData={a,h:c.h,base:a.position.clone(),d};W.S.add(ghost);play('point1');
}
function undo(){if(busy||drag||!hist.length)return;clearHint();const{j,from}=hist.pop();pos[j]=from;moves--;moveMesh(j,from);play('tap1',.8);hud()}

// 画面
function hud(){
  $('#hs').textContent=`ステージ ${lvl+1}`;$('#hc').textContent=`${CH[lvl/15|0]}  最少 ${LEVELS[lvl].p}手`;$('#mv').textContent=moves;$('#bs').textContent=save.best[lvl]??'-';
  $('#undo').disabled=!hist.length;$('#tip').hidden=!(lvl===0&&!moves);
}
function show(m){
  mode=m==='game'?'game':'home';
  for(const id of['home','select','game','set'])$('#'+id).hidden=id!==m;$('#res').hidden=true;
  document.body.dataset.s=m;resize();
}
function home(){show('home');load(Math.min(save.last,unlocked()));const n=Object.keys(save.stars).length;
  $('#start b').textContent=n?'つづきから':'はじめる';$('#start span').textContent=`ステージ ${lvl+1}`;
  $('#prog').textContent=`${n} / ${LEVELS.length} ステージ  星 ${Object.values(save.stars).reduce((a,b)=>a+b,0)}`}
const start=i=>{show('game');load(i);save.last=i;store();play('start1')};
let tab=0;
function select(t=tab){
  tab=t;show('select');$$('#tabs button').forEach((b,i)=>b.setAttribute('aria-selected',i===t));
  $('#chname').textContent=CHS[t];const u=unlocked(),G=$('#grid');G.textContent='';
  for(let i=t*15;i<t*15+15;i++){
    const b=document.createElement('button'),lock=i>u,s=save.stars[i]||0;b.disabled=lock;b.className=i===u?'now':'';
    const cv=document.createElement('canvas');cv.width=cv.height=120;const g=cv.getContext('2d');g.fillStyle='#54575d';g.fillRect(0,0,120,120);
    const cols=['#e0b24a','#5d9b77','#5a7fb8','#d9d6cc','#8d93a3'];
    LEVELS[i].c.forEach(([h,len,line,p],j)=>{g.fillStyle=j?cols[j%5]:'#e0553f';g.beginPath();g.roundRect((h?p:line)*20+2,(h?line:p)*20+2,(h?len:1)*20-4,(h?1:len)*20-4,5);g.fill()});
    g.fillStyle='#8a6446';for(const f of LEVELS[i].w)g.fillRect(f%6*20+3,(f/6|0)*20+3,14,14);
    b.append(cv);b.insertAdjacentHTML('beforeend',`<b>${lock?'<svg viewBox="0 0 24 24" aria-label="未開放"><path d="M7 10V8a5 5 0 0 1 10 0v2h1.500v11h-13V10zm2.500 0h5V8a2.500 2.500 0 0 0-5 0z"/></svg>':''}${i+1}</b><span class="stars">${[0,1,2].map(k=>`<i class="${k<s?'on':''}"></i>`).join('')}</span>`);
    b.onclick=()=>start(i);G.append(b);
  }
}
let back='home';
function settings(){back=document.body.dataset.s;$('#set').hidden=false;$('#bgm').value=save.bgm;$('#se').value=save.se;$('#vib').checked=save.vib;$('#lite').checked=save.lite;$('#reset').textContent='記録を消す';$('#reset').dataset.c=''}
const on=(s,f)=>$$(s).forEach(e=>e.addEventListener('click',()=>{play('tap1');f(e)}));
on('#start',()=>start(lvl));on('#tosel',()=>select(Math.min(save.last,unlocked())/15|0));on('.gear',settings);on('#setx',()=>$('#set').hidden=true);
on('#selx',home);on('#gx',()=>select(lvl/15|0));on('#tabs button',b=>select(+b.dataset.t));
on('#undo',undo);on('#hint',showHint);on('#retry',()=>start(lvl));on('#again',()=>start(lvl));on('#next',()=>start(lvl+1));on('#list',()=>select(lvl/15|0));
on('#reset',b=>{if(!b.dataset.c){b.dataset.c=1;b.textContent='もう一度押すと消えます';return}save.best={};save.stars={};save.last=0;store();$('#set').hidden=true;home()});
$('#bgm').oninput=e=>{save.bgm=+e.target.value;if(bg)bg.volume=save.bgm/100*.55;store()};
$('#se').oninput=e=>{save.se=+e.target.value;if(seg)seg.gain.value=save.se/100;store()};$('#se').onchange=()=>play('cup1');
$('#vib').onchange=e=>{save.vib=e.target.checked;store();buzz(20)};
$('#lite').onchange=e=>{save.lite=e.target.checked;store();quality()};

let prev=performance.now();
function frame(now){
  const dt=Math.min(.05,(now-prev)/1000);prev=now;
  tweens=tweens.filter(t=>{const k=Math.min(1,(now-t.t0)/t.ms);t.f(k);if(k<1)return true;t.res();return false});
  if(ghost){const{a,h,base,d}=ghost.userData,o=(Math.sin(now/180)*.5+.5)*.25*d;a.position.copy(base);a.position[h?'x':'z']+=o}
  if(confetti)for(const m of confetti.children){if(m.position.y>.05){m.position.y-=m.userData.v*dt;m.rotation.x+=m.userData.r*dt;m.rotation.y+=dt*2}else m.rotation.set(-Math.PI/2,0,m.rotation.z)}
  R.render(W.S,cam);requestAnimationFrame(frame);
}
(async()=>{
  try{M=await loadModels('models/',k=>$('#load i').style.width=k*100+'%');await document.fonts.ready}
  catch(e){$('#load p').textContent='読み込めませんでした。通信を確かめて、開き直してください。';throw e}
  home();quality();requestAnimationFrame(frame);$('#load').hidden=true;
  window.po={start,select,solve:()=>hint(cars,fix,pos),commit,get state(){return{pos,moves,lvl,busy}},screen:(x,z)=>{const v=new THREE.Vector3(x,.3,z).project(cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]},cars:()=>cars};
})();
