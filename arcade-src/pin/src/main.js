import * as THREE from 'three';
import {World,Boom,rnd,clamp,lerp,X,Z} from './world.js';
import {Table,bot,BR,HOLE,KR,CH,BUMP,TGT,CX,FL} from './core.js';
import {Save,SK,st} from './data.js';
import {audio,sfx,music,stop,vib,rate} from './sound.js';
import {UI} from './ui.js';
const cv=document.querySelector('#cv'),G=window.__run={state:'load',t:0},save=G.save=new Save(),d=save.d,WD=G.W=new World(cv),S=WD.S,cam=WD.cam;
let T=null,run=null,land=false,boom,shake=0,fl=0,fc=new THREE.Color(),pw=0,hold=0,cy=10,ch=[],hitstop=0,bm={},kf=0,lid=0,shown=0,tr=[],armK=0;
const mk=()=>{T=G.table=new Table(d.up);tr=[]};
const add=(k,v)=>save.add(k,v).forEach(t=>{ui.mission(t);sfx('level_up',1,.6)});
Object.assign(G,{runData:()=>run,start(){audio();sfx('start',1,.6);mk();run={t:0};shown=0;G.state='play';ui.play();music('bgm');rate(1);pw=hold=0;WD.skin(d.sk);if(!d.tut)ui.tip(matchMedia('(hover:hover) and (pointer:fine)').matches?'スペースか下キーを長押しして打ち出す。左右キーで羽根を動かす':'画面を長押しして離すと打ち出し。左右をたたくと羽根が動く')},
  pause(){if(G.state!=='play')return;G.state='pause';stop();ui.pause();T.fl.forEach(f=>f.on=0);hold=0},resume(){if(G.state!=='pause')return;G.state='play';lt=performance.now();ui.play(1);music('bgm')},quit(){end(1)},goHome(){stop();run=null;demo();G.state='home';ui.home();rec()},preview(i){WD.skin(+i)}});
const rec=()=>ui.account?.record(d.best,d);function demo(){T=G.table=new Table({});T.demo=1;bm={}}
function end(q){if(G.state==='over')return;G.state='over';stop();rate(1);const s=T.score,c=Math.round((s/1500+T.st.kra*15)*(1+.12*d.up.coin));run.score=s;run.coin=c;run.st=T.st;run.best=s>d.best;d.coins+=c;if(run.best)d.best=s;add('pt',s);for(const k in T.st)add(k,T.st[k]);const up=save.nextSet();save.write();rec();sfx(run.best?'fanfare':'lose',1,.8);ui.result(run,up)}
// ---- 起きたこと
const P3=new THREE.Vector3();G.proj=(x,y,h=.4)=>{P3.set(X(x),h,Z(y)).project(cam);return[(P3.x*.5+.5)*innerWidth,(.5-P3.y*.5)*innerHeight]};
const spark=(x,y,n,c,p=1)=>{for(let i=0;i<n;i++)ch.push({x:X(x),y:.4,z:Z(y),vx:rnd(-3,3)*p,vy:rnd(2,6)*p,vz:rnd(-3,3)*p,t:rnd(.4,.8),c})};
const flash=(x,y,c,k=30)=>{WD.fl.position.set(X(x),1.6,Z(y));WD.fl.color.set(c);fl=k};
const lt_=(k,v=1)=>{const l=WD.LT[WD.LK[k]];if(l)l.bl=v};
function events(){const m=G.state==='play';for(const e of T.ev){const[k,a,b,c,q]=e,s=(...z)=>m&&sfx(...z);if(k==='pt'){if(m&&(q||a>=500))ui.pop3(a,b,c,q)}else if(k==='wall'){if(a>6)s('clack',rnd(.85,1.15),Math.min(.5,a*.022))}else if(k==='flip')s('clack',.7,.3);
  else if(k==='bump'){const p=BUMP[a];WD.bu[a].k=1;flash(p[0],p[1],'#ffc070',26);s('bump'+a,rnd(.98,1.03),.75);m&&vib(12);spark(p[0],p[1],5,'#ffd27a');shake=Math.max(shake,.16)}
  else if(k==='sling'){s('sling',rnd(.95,1.1),.6);m&&vib(10);spark(a?7.1:2.2,5,3,'#ff8a6a')}
  else if(k==='lane'){s('coin',1+a*.12,.6);lt_('lane'+a,1.2)}else if(k==='tide'){s('gem',1,.8);for(let i=0;i<3;i++)lt_('lane'+i,2);m&&ui.band(`倍率 ×${a}`,'潮がそろった')}
  else if(k==='tgt'){s('hit',1.1,.6);WD.tt[a].h=1;lt_('tg'+a);spark(TGT[a].x,TGT[a].y,4,'#ff7a8a')}
  else if(k==='krup'){s('roar',.9,1);s('splash',.8,.9);shake=.9;m&&vib(140);m&&ui.band('クラーケン出現','船の真ん中をねらえ','r');for(let i=0;i<22;i++)drop(KR[0],KR[1],1.3)}
  else if(k==='krhit'){s('impact',1,.9);s('splash',1.4,.35);shake=.5;kf=1;m&&vib(40);flash(KR[0],KR[1],'#ff6a8a',40);for(let i=0;i<8;i++)drop(KR[0],KR[1],.9)}
  else if(k==='krdie'){s('roar',.6,1);s('big_kill',1,.9);s('splash',.7,1);shake=1.2;m&&vib(260);hitstop=.22;for(let i=0;i<40;i++)drop(KR[0],KR[1],1.6);spark(KR[0],KR[1],24,'#ffd27a',1.6);m&&ui.band('クラーケンを沈めた',`${a}体目`)}
  else if(k==='lock'){s('dash',.7,.7);m&&ui.band(a<3?`砲弾 ${a}/3`:'砲弾 3/3',a<3?'あと'+(3-a)+'つで海戦':'')}
  else if(k==='multi'){s('siren',1,.5);m&&ui.band('海戦開始','玉が3つ、得点2倍','r');rate(1.12)}else if(k==='mend'){rate(1)}
  else if(k==='jack'){s('fanfare',1.2,.5);m&&ui.band('砲撃命中',`${a}連続`)}
  else if(k==='cannon'){s('boom',rnd(.95,1.1),.9);shake=.6;m&&vib(60);flash(HOLE[0]-.6,HOLE[1],'#ffb050',60);for(let i=0;i<9;i++)boom.add(X(HOLE[0]-.8-i*.12),rnd(.6,1.1),Z(HOLE[1]-.1),rnd(.4,.8),rnd(.5,.9),i%3?1:0,-rnd(1,3),.6,.75);WD.can.rk=1}
  else if(k==='rin'){s('rail',rnd(.95,1.05),.5)}else if(k==='ramp'){s('gem',1+Math.min(7,a)*.07,.7);lt_('ra'+c);if(m&&a>1)ui.band(`${a}連続`,'坂')}
  else if(k==='chest'){s('coin',.8,.9);s('level_up',1.1,.6);lid=2.2;m&&ui.band('宝箱が開いた','');for(let i=0;i<20;i++)ch.push({x:X(8.75),y:1,z:Z(20),vx:rnd(-4,2),vy:rnd(4,9),vz:rnd(0,6),t:1.2,c:'#ffc24a',k:1})}
  else if(k==='saved'){s('dash',1,.6);m&&ui.band('救命ボート','もう一度')}else if(k==='kick'){s('slide',1.2,.7);s('sling',.8,.6);lt_('kick',2);m&&ui.band('もどし綱','')}
  else if(k==='launch'){s('shoot',.7+a*.3,.7);s('slide',1,.4);m&&vib(20);ui.tip('');d.tut=1}else if(k==='drain'){s('splash',.9,.9);s('hurt',.9,.5);m&&vib(120);rate(1);if(m&&a>0)ui.band('玉が海へ落ちた',`残り ${a}`,'r')}
  else if(k==='over'){if(m)setTimeout(()=>G.state==='play'&&end(),900)}}T.ev.length=0}
const drop=(x,y,p)=>ch.push({x:X(x)+rnd(-.6,.6),y:.2,z:Z(y)+rnd(-.6,.6),vx:rnd(-2.4,2.4)*p,vy:rnd(3,8)*p*.8,vz:rnd(-2.4,2.4)*p,t:rnd(.5,1),c:'#bdeef4'});
// ---- 操作
const KY={ArrowLeft:0,KeyZ:0,KeyA:0,ShiftLeft:0,ArrowRight:1,KeyM:1,KeyL:1,Slash:1,ShiftRight:1},dn=new Set(),tp=new Map();const inLane=()=>T&&T.balls.some(b=>b.lane&&b.y<1.6&&Math.abs(b.vy)<2);
const flp=()=>{if(!T||T.demo)return;const o=T.fl.map(f=>f.on);T.fl[0].on=T.fl[1].on=0;for(const k of dn)if(KY[k]!==undefined)T.fl[KY[k]].on=1;for(const[,v]of tp)T.fl[v.s].on=1;T.fl.forEach((f,i)=>{if(f.on&&!o[i]){sfx('flip',rnd(.95,1.05),.7);vib(6)}})};
const charge=()=>{if(inLane()&&!hold){hold=1;pw=0}},rel=()=>{if(hold){hold=0;if(inLane()){T.plunge(pw);ui.power(0)}}};
cv.addEventListener('pointerdown',e=>{audio();if(G.state!=='play')return;tp.set(e.pointerId,{s:e.clientX<innerWidth/2?0:1,x:e.clientX,y:e.clientY,t:e.timeStamp});charge();flp();cv.setPointerCapture?.(e.pointerId)});
addEventListener('pointermove',e=>{const q=tp.get(e.pointerId);if(!q||q.n||G.state!=='play')return;if(q.y-e.clientY>46&&e.timeStamp-q.t<220){q.n=1;nudge(Math.sign(e.clientX-q.x)*.6)}});const upf=e=>{if(!tp.delete(e.pointerId))return;if(!tp.size)rel();flp()};addEventListener('pointerup',upf);addEventListener('pointercancel',upf);
const nudge=dx=>{if(T.nudge(dx)){shake=Math.max(shake,.55);sfx('land',.8,.7);vib(30)}};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if((e.code==='Escape'||e.code==='KeyP')&&!e.repeat){if(G.state==='play')G.pause();else if(G.state==='pause')G.resume();else if(ui.sheetOn)ui.close();return}if(G.state==='home'&&!ui.open&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();G.start();return}if(G.state!=='play')return;if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Space','Slash'].includes(e.code))e.preventDefault();if(e.repeat)return;if(e.code==='Space'||e.code==='ArrowDown'||e.code==='Enter'){charge();return}if(e.code==='ArrowUp'||e.code==='KeyW'){nudge(0);return}dn.add(e.code);flp()});addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='ArrowDown'||e.code==='Enter')rel();if(dn.delete(e.code)&&G.state==='play')flp()});
addEventListener('blur',()=>{dn.clear();tp.clear();G.pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden)G.pause()});cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());
// ---- 描く
let IC,IM;const o3=new THREE.Object3D(),cc=new THREE.Color();
function draw(dt){const t=G.t,W=WD;W.sea.material.uniforms.t.value=t;W.wh.material.uniforms.t.value=t;const K=T.kr;W.wh.material.uniforms.k.value=clamp(K.z*1.6,0,1);W.sea.material.uniforms.k.value=0;
  W.kr.visible=K.z>.02;if(W.kr.visible){kf=Math.max(0,kf-dt*3.5);W.kr.position.y=lerp(-2.6,.05,K.z)+Math.sin(t*2.2)*.06;W.kr.rotation.y=Math.sin(t*.9)*.22+(kf>0?Math.sin(t*50)*.08*kf:0);const s=1+kf*.13;W.kr.scale.set(s,1/s,s);W.ka.forEach((a,i)=>{a.rotation.z=Math.sin(t*2.3+i*1.7)*.22-.1;a.rotation.x=Math.cos(t*1.9+i)*.18});for(const m of W.km){m.emissive.set('#ff5a6a');m.emissiveIntensity=kf*.9}}
  W.tt.forEach((q,i)=>{q.h=Math.max(0,(q.h||0)-dt*3);const on=T.tg[i]||K.up;q.z=lerp(q.z,on?0:1,1-Math.exp(-dt*7));q.o.position.y=lerp(-1.15,-.06,q.z);q.o.rotation.z=(Math.sin(t*2+i*1.3)*.13+q.h*.5)*(q.s>0?1:-1)*1;q.o.visible=q.z>.04});
  armK=lerp(armK,K.up?1:0,1-Math.exp(-dt*2));W.arm.forEach(a=>{a.o.rotation.y=a.r+Math.sin(t*(.6+armK*1.2)+a.i*2)*.10*(1+armK);a.o.rotation.z=Math.sin(t*(.8+armK)+a.i)*.06*(1+armK*1.5);a.o.position.y=Math.sin(t*.7+a.i*1.3)*.22-.25+armK*.35});
  W.bu.forEach((b,i)=>{b.k=Math.max(0,(b.k||0)-dt*5);const s=1+b.k*.12;b.a.scale.set(s,1-b.k*.16,s);b.b.scale.copy(b.a.scale);b.m.emissiveIntensity=.55+b.k*5+.25*Math.sin(t*3+i*2)});
  T.fl.forEach((f,i)=>{const o=W.fp[i];o.position.set(X(f.x),0,Z(f.y));o.rotation.y=f.s>0?f.a:Math.PI-f.a});W.can.rk=Math.max(0,(W.can.rk||0)-dt*3.5);W.can.position.x=X(HOLE[0]+.95)+W.can.rk*.35;
  lid=Math.max(0,lid-dt);const lo=clamp(Math.min(lid*3,(2.2-lid)*6+.0),0,1);W.lid.rotation.set(0,-.55,0);W.lid.rotateX(-lo*1.5);
  W.B.forEach((m,i)=>{const b=T.balls[i];m.visible=!!b&&!b.held;if(!b)return;const px=m.position.x,pz=m.position.z;m.position.set(X(b.x),BR+b.z,Z(b.y));const dx=m.position.x-px,dz=m.position.z-pz,l=Math.hypot(dx,dz);if(l>0&&l<2){o3.position.set(0,0,0);m.rotateOnWorldAxis(P3.set(dz/l,0,-dx/l),l/BR)}if(dt>0&&!b.lane&&l<2.5)tr.push([m.position.x,m.position.y,m.position.z,.26])});
  // 灯り
  const L=W.LK,set=(k,v)=>{W.LT[L[k]].on=v},bk=(f,o=0)=>Math.sin(t*f+o)>0?1:.12;for(let i=0;i<3;i++){set('lane'+i,T.tide[i]?1:0);set('lo'+i,T.multi?bk(9,i):i<T.lock?1:i===T.lock?bk(4):0)}TGT.forEach((_,i)=>set('tg'+i,K.up?0:T.tg[i]?1:bk(3,i)*.6));for(let i=0;i<2;i++)set('ra'+i,T.combo?bk(8):.75+.25*Math.sin(t*3+i*3));for(let i=0;i<5;i++){set('ch'+i,i<T.chest?1:0);set('x'+i,T.x>=i+2?1:0)}for(let i=0;i<12;i++)set('kr'+i,K.up?(i/12<K.hp/K.mx?1:.0):((t*5|0)%12===i?.8:.05));set('kick',T.kick>0?1:0);set('save',T.save>0?bk(T.save<3?14:6):0);W.LT.forEach((l,i)=>{l.bl=Math.max(0,(l.bl||0)-dt*2.2);const v=l.bl>0?Math.abs(Math.sin(l.bl*16)):l.on;l.v=lerp(l.v,v,1-Math.exp(-dt*22));W.lv.array[i]=l.v});W.lv.needsUpdate=true;
  fl=lerp(fl,0,1-Math.exp(-dt*9));W.fl.intensity=fl;W.pl.forEach((l,i)=>l.intensity=15*(.92+.08*Math.sin(t*9+i*3)+.05*Math.sin(t*17+i)));
  // 火花としぶき、玉の跡
  let n=0;const put=(x,y,z,s,c)=>{if(n>=220)return;o3.position.set(x,y,z);o3.rotation.set(t*4+n,n,0);o3.scale.setScalar(s);o3.updateMatrix();IM.setMatrixAt(n,o3.matrix);IM.setColorAt(n,cc.set(c));n++};for(let i=ch.length;i--;){const c=ch[i];c.t-=dt;c.vy-=16*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;if(c.t<=0||c.y<-1.4){ch.splice(i,1);continue}put(c.x,c.y,c.z,(c.k?.12:.075)*Math.min(1,c.t*4),c.c)}for(let i=tr.length;i--;){const q=tr[i];q[3]-=dt;if(q[3]<=0){tr.splice(i,1);continue}put(q[0],q[1],q[2],q[3]*.42,'#8fd8e8')}if(tr.length>70)tr.splice(0,tr.length-70);IM.count=n;IM.instanceMatrix.needsUpdate=true;if(IM.instanceColor)IM.instanceColor.needsUpdate=true;boom.tick(dt)}
function camera(dt){if(G.cam)return G.cam(cam);shake=Math.max(0,shake-dt*2.6);const s=shake*shake*.22,sw=Math.sin(G.t*.55)*.05,home=G.state==='home',shp=document.body.classList.contains('shp');let by=10;if(T){const b=T.balls.filter(b=>!b.held);by=b.length?Math.min(...b.map(b=>b.y)):T.hold?HOLE[1]:3}const asp=cam.aspect,f=Math.tan(cam.fov*Math.PI/360);
  if(!land){const E=1.03,w=5.75,D=Math.max(w/(f*asp)*.995,10.8/f*.80*(1)),y0=9.05;const dy=G.top0??.55;cam.position.set(rnd(-s,s)+sw,Math.sin(E)*D+rnd(-s,s),Z(y0)+Math.cos(E)*D+dy*0);cam.lookAt(sw*.5,0,Z(y0)-.35)}
  else{const E=1.0,vh=11.4,D=vh/2/f;const ty=clamp(by*.62+2.6,5.6,14.6);cy=lerp(cy,ty,1-Math.exp(-dt*4.2));cam.position.set(rnd(-s,s)+sw,Math.sin(E)*D+rnd(-s,s),Z(cy)+Math.cos(E)*D);cam.lookAt(sw*.5+(shp?3.4:home?-2.8:0),0,Z(cy))}cam.updateMatrixWorld()}
let pr=1,lt=performance.now(),fps=60,acc=0;function size(){const w=innerWidth,h=innerHeight;land=w>h*.92;WD.R.setPixelRatio(pr);WD.R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();document.body.classList.toggle('land',land)}
function step(dt){if(hitstop>0){hitstop-=dt;dt*=.12}G.t+=dt;if(G.state==='home'){bot(T,.9,bm);if(T.over||T.t>200)demo();T.kr.up||(T.demo&&T.t>4&&!T.kr.n&&(T.kr.up=1,T.kr.hp=5));T.step(dt);events()}else if(G.state==='play'){if(hold){pw=Math.min(1,pw+dt*1.05);ui.power(pw)}if(!T.over)T.step(dt);events();run.t+=dt;shown=lerp(shown,T.score,1-Math.exp(-dt*9));if(T.score-shown<12)shown=T.score;ui.hud(T,shown,inLane())}return dt}
function loop(now){requestAnimationFrame(loop);const raw=(now-lt)/1000;lt=now;if(raw<=0||G.state==='load')return;const dt=Math.min(.05,raw);fps=lerp(fps,1/raw,.04);acc+=raw;if(acc>2.5&&document.visibilityState==='visible'){acc=0;if(fps<50&&!G.lock){if(pr>.85){pr=Math.max(.8,pr-.25);size()}else if(WD.sun.shadow.mapSize.x>1024){WD.sun.shadow.mapSize.set(1024,1024);WD.sun.shadow.map?.dispose();WD.sun.shadow.map=null}fps=60}}
  const on=G.state==='play'||G.state==='home';const q=on?step(dt):0;camera(dt);draw(q);WD.R.render(S,cam)}
Object.assign(G,{step,render(q=.001){camera(.01);draw(q);WD.R.render(S,cam)},flp,charge,rel,events,setLid(v){lid=v}});
const ui=G.ui=new UI(G,save);
(async()=>{try{pr=Math.min(devicePixelRatio||1,1.8);await Promise.all([document.fonts.load('40px N'),document.fonts.load('40px H','あ')]).catch(()=>{});let n=0;const ok=()=>ui.load(++n/3);await WD.init(ok);ok();boom=new Boom(S,WD.nz);{const m=boom.me.material;m.fragmentShader=m.fragmentShader.replace('vec3(q.w)*l','vec3(.95,.92,.86)*q.w*l');m.needsUpdate=true}IM=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial(),220);IM.setColorAt(0,cc.set('#fff'));IM.frustumCulled=false;S.add(IM);demo();WD.skin(d.sk);ui.home();size();addEventListener('resize',size);G.state='home';camera(1);draw(.01);await WD.R.compileAsync(S,cam);WD.R.render(S,cam);ok();document.body.classList.add('ready');lt=performance.now();requestAnimationFrame(loop);ui.connect()}catch(e){console.error(e);ui.fail(e)}})();
