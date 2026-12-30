import * as THREE from 'three';
import {World,clamp,lerp,rnd,sst,TH} from './world.js';
import {City,Cat,VEH,XM,TL} from './core.js';
import {Save,SK} from './data.js';
import {audio,sfx,music,stop,vib} from './sound.js';
import {UI} from './ui.js';
const cv=document.querySelector('#cv'),G=window.__run={state:'load',t:0},save=G.save=new Save(),d=save.d,W=G.W=new World(cv),cam=W.cam,V3=THREE.Vector3,{sin,cos,abs,min,max,PI,round,floor}=Math;
let C=null,c=null,run=null,cz=0,cx=0,land=false,pr=1,face=0,squ=1,dieT=0,q=null,wn=new Set(),vp=new V3(0,9,8),lp=new V3(),hn=0;
const add=(k,v)=>save.add(k,v).forEach(t=>{ui.mission(t);sfx('level_up',1,.5)}),rec=()=>ui.account?.record(d.best,d),YS={s:0,r:-.10,t:-.10,w:-.34};
function fresh(seed){C=new City(seed);c=new Cat(C);cz=0;G.C=C;G.c=c}
Object.assign(G,{runData:()=>run,
  start(){audio();sfx('start',1,.35);fresh();run=G.run={n:0,fish:0,life:1,mx:1,t:0,why:''};G.state='play';dieT=0;face=0;wn.clear();ui.play();music('bgm')},
  again(){G.start()},goHome(){stop();G.state='home';run=null;fresh(77);C.t=3;ui.home();rec()},
  pause(){if(G.state==='play'){G.state='pause';stop();ui.pause()}},resume(){G.state='play';lt=performance.now();ui.play(1);music('bgm')},quit(){end('')},
  preview(i){G.pv=i},go(k){if(G.state==='play')c.move(k)}});
function end(why){if(G.state==='over')return;G.state='over';stop();run.why=why;run.rec=run.n>d.best;d.best=max(d.best,run.n);run.coin=run.n+run.fish*5;d.coins+=run.coin;add('ds',run.n);add('gm',1);const u=save.nextSet();save.write();rec();sfx(run.rec?'fanfare':'lose',1,.5);ui.result(u)}
const WHY={car:'車にはねられた',tram:'電車にぶつかった',water:'水に落ちた',out:'舟に流された',back:'置いていかれた'};
function events(){for(const e of c.ev){const k=e[0],X=c.X,Z=-c.Z;if(k==='hop'){sfx('hop',rnd(.92,1.08),.4);squ=1.25;d.tut=1;ui.tip('')}else if(k==='bonk')sfx('tap',.8,.3);else if(k==='dock'){sfx('thud',1.3,.25);add('bo',1);W.burst(X,-.15,Z,6,[.7,.85,.9],{v:1,u:1.4,s:.08})}
    else if(k==='adv'){if(e[1]-3>run.n){run.n=e[1]-3;add('rw',1);if(C.rows[e[1]].t==='t')add('tr',1);if(run.n%50===0){ui.call(`${run.n}列`);sfx('fanfare',1.2,.3)}}}
    else if(k==='get'){if(e[1]==='fish'){run.fish++;add('fi',1);sfx('coin',1+(run.fish%10)*.04,.4);W.burst(X,.4,Z,8,[1,.85,.4],{v:1.2,u:2.2,s:.07});if(run.fish%10===0)life()}else life()}
    else if(k==='die'){dieT=.0001;vib(90);sfx('meow',rnd(.95,1.05),.7);if(e[1]==='water'||e[1]==='out'){sfx('spl',1,.7);W.burst(X,-.2,Z,34,[.65,.85,.92],{v:1.8,u:4.2,s:.13})}else{sfx('thud',.8,.8);W.sh=.3;W.burst(X,.3,Z,16,[1,.95,.8],{v:2.6,u:2.4,s:.10})}c.kd=e[2]||1}}c.ev.length=0}
function life(){if(run.life<9){run.life++;run.mx=max(run.mx,run.life);add('lf',run.life);sfx('bell',1,.5);sfx('mew',1,.5);ui.call('命がひとつ増えた')}else{run.fish+=5}ui.hud(run)}
function tick(dt){G.t+=dt;C.t+=dt;const play=G.state==='play';if(play){run.t+=dt;c.step(dt);events();if(dieT>0){dieT+=dt;if(dieT>1.05){if(run.life>1){run.life--;dieT=0;c.safe(floor(cz)+1);W.burst(c.x,.2,-c.z,18,[1,1,1],{v:1.6,u:1.6,s:.12});sfx('mew',1,.5);ui.call(`のこり ${run.life}`)}else{run.life=0;end(WHY[c.dead]||'')}}}
      const df=min(1,run.n/240);if(!dieT){cz=max(cz+(run.t>2?.40+df*.55:0)*dt,cz+(c.Z-4.6-cz)*(1-Math.exp(-dt*(c.Z-4.6>cz?3.2:0))));if(c.Z<cz-2.6&&c.inv<=0){c.die('back');events()}}
      // 音: 電車の鐘、警笛
      for(let z=round(c.Z)-1;z<c.Z+7;z++){const r=C.rows[z];if(!r)continue;if(r.t==='t'){const t=C.tr(r);if(t.warn&&!wn.has(r)){wn.add(r);sfx('chin',1,.45);r.w1=G.t}else if(!t.warn)wn.delete(r);if(t.warn&&G.t-(r.w1||0)>.5&&t.x===null){r.w1=G.t;sfx('chin',1.06,.35)}}else if(r.t==='r'&&abs(z-c.Z)<1.2&&G.t-hn>1.6)for(const o of r.L){const u=(c.X-C.px(r,o))*r.dir;if(u>0&&u<2.4&&o.k!=='bike'&&o.k!=='rick'&&o.k!=='cart'){hn=G.t;sfx(Math.random()<.5?'horn':'horn2',rnd(.95,1.05),.35);break}}}
      ui.hud(run)}
  else if(G.state==='home'){cz=lerp(cz,-.6,.1)}
  squ=lerp(squ,1,1-Math.exp(-dt*14));const fa=[PI/2,0,-PI/2,PI][c.dir];let u=fa-face;while(u>PI)u-=2*PI;while(u<-PI)u+=2*PI;face+=u*(1-Math.exp(-dt*22));
  W.sky(G.state==='home'||G.th!=null?(G.th??0):(run.n+4)/55);W.tick(dt,cz+3);scene();view(dt)}
// ---- 置く
const M=new THREE.Matrix4(),N=new THREE.Matrix4(),E=new THREE.Euler(),Q=new THREE.Quaternion(),S=new V3(),P=new V3();
const part=(k,B,x,y,z,rx,ry,rz,al)=>{const m=W.N[k];if(!m||m.count>=m.cap)return;E.set(rx,ry,rz,'YXZ');N.compose(P.set(x,y,z),Q.setFromEuler(E),S.set(1,1,1)).premultiply(B);m.setMatrixAt(m.count,N);m.a.setXYZW(m.count,al||0,0,1,1);m.count++};
function cat(k,X,Y,Z,ry,o={}){const h=o.h??1,s=o.s||1,t=G.t,a=h<1?sin(h*PI):0;E.set(o.rx||0,ry,(o.rz||0)+(h<1?cos(h*PI)*.28:0),'YXZ');M.compose(P.set(X,Y+a*.42,Z),Q.setFromEuler(E),S.set(s*(o.sx||1)*(1+a*.10),s*(o.sy||1)*(1+a*.06),s*(o.sx||1)));const id=h>=1?1:0,fl=o.f||0;part('cb'+k,M,0,id*sin(t*2.4)*.004,0,0,0,0,fl);part('ch'+k,M,.23,.455+id*sin(t*2.4)*.008,0,0,o.look??id*sin(t*.7)*.35,a*-.2,fl);const w=a*1.05;for(const z of[-1,1]){part('cl'+k,M,.12,.215,z*.075,0,0,w,fl);part('cl'+k,M,-.22,.215,z*.08,0,0,-w,fl)}part('ct'+k,M,-.32,.36,0,sin(t*1.9)*.35*(1-a),0,a*.7,fl)}
const HS=['ha','ya','hbb','yb','yc'];
function scene(){W.begin();const z0=max(0,floor(cz)-6),z1=floor(cz)+(land?19:22);C.need(z1);const L=[];for(let z=z0;z<=z1;z++){const r=C.rows[z];if(!r)continue;L.push([z,{s:0,r:1,t:2,w:3}[r.t],r.dir||1,YS[r.t]]);const Z=-z,Y=YS[r.t];
    if(r.t==='s'){for(const o of r.o){W.put(o.k,o.x,0,Z,o.k==='sign'||o.k==='bench'||o.k==='post'?(o.r%2?.12:-.12):o.r*PI/2,o.k==='wil'||o.k==='gin'?1.0:.95);if(o.k==='lamp')W.glow(o.x,.02,Z,4.2);if(o.k==='toro')W.glow(o.x,.02,Z,2.4)}
      const n=C.rows[z+1],f=n&&n.t==='s'&&!(C.rows[z-1]?.t==='s'),g=!f&&C.rows[z-1]?.t!=='s';for(const s of[-1,1]){if(f)for(let i=0;i<3;i++){const k=HS[(z*3+i*2+(s>0?1:0))%5];W.put(k,s*(7.2+i*2.45),0,Z-.52,-PI/2,.80);if(k!=='ha'&&k!=='hbb'||1)W.glow(s*(7.2+i*2.45),.03,Z+.75,2.2,1.4)}else if(g)for(let i=0;i<4;i++){const k=['wil','gin','lamp','crate','wil','bonsai'][(z*5+i*3+(s>0?2:0))%6];W.put(k,s*(6.3+i*1.7),0,Z,i,k==='wil'||k==='gin'?1.1:1);if(k==='lamp')W.glow(s*(6.3+i*1.7),.02,Z,4.2)}}}
    else if(r.t==='r'||r.t==='w')for(const o of r.L){const X=C.px(r,o),w=r.t==='w';if(abs(X)>13)continue;W.put(o.k,X,Y+(w?.10+sin(G.t*2+o.x)*.025-(c.on===o&&c.h>=1?.03:0):0),Z,r.dir>0?0:PI,w?1:.96,{rz:w?sin(G.t*1.6+o.x)*.03:0,rx:0});if(!w&&!['cart','rick','bike'].includes(o.k))W.glow(X+r.dir*(VEH[o.k]/2+1.1),Y+.03,Z,2.6,1.1)}
    else if(r.t==='t'){const t=C.tr(r);for(const s of[-1,1])W.put('sig',s*5.5,-.04,Z+.62,PI/2,1,{f:0});if(t.warn)for(const s of[-1,1])if(floor(G.t*5+(s>0?1:0))%2)W.sig(s*5.5,1.32,Z+.76);if(t.x!==null&&abs(t.x)<22){W.put('tram',t.x,Y,Z,r.dir>0?0:PI,1);W.glow(t.x+r.dir*5,Y+.03,Z,5,1.4);W.glow(t.x,.03,Z,8,2.6)}}
    for(const i of r.it)if(!i.g)W.put(i.k,i.x,.34+sin(G.t*3+i.x)*.05,Z,G.t*1.8+i.x,i.k==='bell'?1.6:1.5,{ns:1,f:.16,rz:.35})}
  W.rows(L);
  if(G.state!=='art0'){const k=G.pv??d.sk,X=c.X,Z=-c.Z,r=C.rows[round(c.Z)],Y=(r?.t==='w'?(c.on?-.10:-.2):YS[r?.t||'s']),yy=c.h<1?lerp(yo(c.fz),yo(c.z),c.h):yo(c.z,1);let o={h:c.h,sy:1/ (.5+.5*squ),sx:.5+.5*squ};if(c.sq>0)o.sy=.86;if(c.dead){const t=dieT;if(c.dead==='water'||c.dead==='out'){if(t<.25)cat(k,X,-.1-t*3,Z,face,o)}else if(c.dead==='tram')cat(k,X+c.kd*t*7,.3+t*5-t*t*4,Z,face+t*14,{rx:t*9,h:1});else if(c.dead==='back')cat(k,X,Y,Z,face,{...o,f:max(0,.6-t)});else cat(k,X+c.kd*min(.5,t*3),YS.r+.02,Z,face,{sy:max(.13,1-t*9),sx:1+min(.45,t*4),h:1,look:.6})}else if(!(c.inv>0&&floor(G.t*11)%2))cat(k,X,yy,Z,G.state==='home'?homeR:face,o)}
  W.end()}
const yo=(z,q)=>{const r=C.rows[z];return r?.t==='w'?(c.on?.0:-.06)-.10+(c.on?.03:0):YS[r?.t||'s']};let homeR=-1.0;
W.sig=(x,y,z)=>{const m=W.PT;m.push({x,y,z,vx:0,vy:0,vz:0,a:0,l:.05,c:[1,.16,.08],s:.42,g:0})};
function view(dt){if(G.cam)return G.cam(cam);const sh=document.body.classList.contains('shp');let px,py,pz,lx,ly,lz;if(G.state==='home'){px=c.x+(land?1.9:1.1);py=sh?1.3:land?1.7:2.0;pz=-c.z+(sh?(land?2.6:3.3):land?3.6:4.6);lx=c.x+(land?(sh?.55:1.05):0);ly=sh?(land?.30:-.35):land?.62:.75;lz=-c.z}else{cx=lerp(cx,clamp(c.X,-3.2,3.2)*(land?.5:.72),1-Math.exp(-dt*4));px=cx+(land?1.4:1.5);py=land?7.9:9.6;pz=-cz+(land?1.6:2.6);lx=cx+.1;ly=0;lz=-cz-(land?5.2:6.0)}
  const k=dt>1?1:1-Math.exp(-dt*(G.state==='home'?6:12));vp.lerp(P.set(px,py,pz),k);lp.lerp(P.set(lx,ly,lz),k);cam.position.copy(vp);if(W.sh>0){cam.position.x+=rnd(-1,1)*W.sh*.3;cam.position.y+=rnd(-1,1)*W.sh*.3}cam.lookAt(lp)}
// ---- 操作
const dirOf=(x,y)=>abs(x)>abs(y)?(x>0?1:3):(y>0?2:0);
cv.addEventListener('pointerdown',e=>{audio();if(G.state!=='play')return;q={id:e.pointerId,x:e.clientX,y:e.clientY,m:0}});addEventListener('pointermove',e=>{if(!q||q.id!==e.pointerId||q.m)return;const x=e.clientX-q.x,y=e.clientY-q.y;if(Math.hypot(x,y)>24){q.m=1;G.go(dirOf(x,y))}});addEventListener('pointerup',e=>{if(!q||q.id!==e.pointerId)return;if(!q.m)G.go(0);q=null});addEventListener('pointercancel',()=>q=null);
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k={ArrowUp:0,KeyW:0,Space:0,ArrowRight:1,KeyD:1,ArrowDown:2,KeyS:2,ArrowLeft:3,KeyA:3}[e.code];if(G.state==='play'&&k!==undefined){e.preventDefault();if(!e.repeat)G.go(k);return}if(e.repeat)return;if(e.code==='Escape'||e.code==='KeyP'){if(G.state==='play')G.pause();else if(G.state==='pause')G.resume();else if(ui.sheetOn)ui.close()}else if(e.code==='Enter'&&G.state==='over')G.again()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)G.pause()});for(const n of['contextmenu','gesturestart'])document.addEventListener(n,e=>e.preventDefault());cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
function size(){const w=innerWidth,h=innerHeight;land=w>h*1.02;W.R.setPixelRatio(pr);W.R.setSize(w,h,false);cam.aspect=w/h;cam.fov=land?34:44;cam.updateProjectionMatrix();W.pk.value=h*pr/(2*Math.tan(cam.fov*PI/360));document.body.classList.toggle('land',land)}
let lt=performance.now(),fps=60,ac=0;function loop(now){requestAnimationFrame(loop);const raw=(now-lt)/1000;lt=now;if(raw<=0||G.state==='load'||document.hidden)return;const dt=min(.05,raw);fps=lerp(fps,1/raw,.04);ac+=raw;if(ac>2.5){ac=0;if(fps<46&&!G.lock){if(pr>1){pr=max(1,pr-.4);size()}else if(W.sun.shadow.mapSize.x>1024){W.sun.shadow.mapSize.set(1024,1024);W.sun.shadow.map?.dispose();W.sun.shadow.map=null}fps=60}}if(!G.hold){if(G.state!=='pause')tick(dt);W.R.render(W.S,cam)}}
Object.assign(G,{tick,size,render(){view(9);W.R.render(W.S,cam)},scene,setZ:v=>{cz=v},cat,TH});
const ui=G.ui=new UI(G,save);
(async()=>{try{pr=min(devicePixelRatio||1,2);land=innerWidth>innerHeight*1.02;let n=0;const ok=()=>ui.load(++n/3);await W.init(ok);fresh(77);C.t=3;G.state='home';ui.home();size();addEventListener('resize',size);tick(.01);view(9);await W.R.compileAsync(W.S,cam);W.R.render(W.S,cam);ok();document.body.classList.add('ready');lt=performance.now();requestAnimationFrame(loop);ui.connect()}catch(e){console.error(e);ui.fail(e)}})();
