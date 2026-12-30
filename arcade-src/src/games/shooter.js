// ほしぞら防衛線: 縦シューティング
import {boot,rnd,irnd,pick,clamp,lerp,sprite,sfx,vibrate,text,TAU,store} from '../core.js';
const images=Object.fromEntries(['bg','red','blue','white','e1','e2','e3','e4','boss','boss2','pP','pS','pH','m1','m2','cloud0','cloud1','cloud2'].map(k=>[k,`img/${k}.webp`])),SHIPS=['red','blue','white'];
let p,shots,foes,es,items,booms,stars,wave,queue,spawnT,boss,drag,kills,combo,comboT,bg;
function nextWave(G){wave++;queue=[];if(wave%5===0){const hp=220+wave*55;boss={x:360,y:-150,hp,max:hp,t:0,fire:1.4,img:wave%10===0?'boss2':'boss'};sfx('boss');G.fx.pop(360,G.H*.4,'大型機が接近','#f2b705',52)}
  else{G.fx.pop(360,G.H*.4,`第${wave}波`,'#fff',56);const n=3+Math.min(wave,9);for(let g=0;g<n;g++){const kind=pick(['e1','e1','e2',...(wave>1?['e2','e3']:[]),...(wave>3?['e4']:[])]),path=irnd(0,2),x=rnd(110,610);for(let i=0;i<(kind==='e4'?1:4);i++)queue.push({at:g*1.15+i*.22,kind,path,x})}for(let i=0;i<Math.min(wave-1,6);i++)queue.push({at:rnd(0,n),kind:'m'})}
  spawnT=0}
function addFoe(q){if(q.kind==='m'){const big=Math.random()<.5;foes.push({k:big?'m1':'m2',x:rnd(60,660),y:-80,vx:rnd(-50,50),vy:rnd(130,230),hp:big?9:4,r:big?48:24,w:big?118:64,rot:0,spin:rnd(-2,2),score:30});return}
  const hp={e1:2,e2:3,e3:6,e4:30}[q.kind]+Math.floor(wave/6);foes.push({k:q.kind,x:q.x,x0:q.x,y:-60,t:0,path:q.path,hp,r:q.kind==='e4'?70:40,w:{e1:104,e2:128,e3:132,e4:230}[q.kind],score:{e1:100,e2:150,e3:250,e4:900}[q.kind],fire:rnd(.8,3)})}
const boom=(x,y,s=1)=>{booms.push({x,y,t:0,s,r:Math.random()*TAU});FX.spark(x,y,Math.round(16*s),700*Math.sqrt(s),'#ffb04a');FX.burst(x,y,'#4a5058',Math.round(5*s),420,16);FX.ring(x,y,110*s,'#ffd9a0',.3)};let FX;
function enemyShot(x,y,a,v=380){es.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,a})}
function hurt(G){if(p.inv>0||p.dead)return;if(p.shield>0){p.shield=0;p.inv=1;sfx('hit');return}p.hp--;p.inv=1.8;p.power=Math.max(1,p.power-1);G.shake=14;sfx('hurt');vibrate(150);if(p.hp<=0){p.dead=true;boom(p.x,p.y,2.4);sfx('big_kill');G.over({stats:[['到達',`第${wave}波`],['撃墜',kills]],delay:1100})}}
function kill(G,f){kills++;combo++;comboT=2;const m=1+Math.min(4,Math.floor(combo/10));G.setScore(G.score+f.score*m);boom(f.x,f.y,f.w/90);sfx('kill',rnd(.9,1.2),.5);if(combo%10===0)G.fx.pop(f.x,f.y,`得点 ${m}倍`,'#f2b705',36);
  if(Math.random()<(f.k==='e4'?1:.07))items.push({x:f.x,y:f.y,k:p.power<5&&Math.random()<.65?'pP':Math.random()<.6?'pS':'pH'})}
export default boot({id:'shooter',name:'STEEL SKY',lead:'洋上の空を守る、最後の一機',how:'指を動かすと自機が動き、弾は自動で出ます。矢印キーでも動きます。5波ごとに大型機が現れます',unit:'点',images,always:true,idleAnim:true,music:()=>'bgm2',
homeExtra:()=>'<button data-a="ship">機体を変える</button>',action(G,a){if(a==='ship')store.set('shooter:ship',(store.get('shooter:ship',0)+1)%3)},
reset(G){FX=G.fx;p={x:360,y:G.H-210,tx:360,ty:G.H-210,hp:3,power:1,shield:0,inv:0,fire:0,dead:false};shots=[];foes=[];es=[];items=[];booms=[];queue=[];boss=null;wave=0;kills=0;combo=0;comboT=0;stars||=Array.from({length:5},(_,i)=>({x:rnd(60,660),y:i*420-300,k:i%3,s:rnd(.8,1.3),f:Math.random()<.5}))},
down(G,q){drag={x:q.x,y:q.y}},move(G,q){if(!drag)return;p.tx=clamp(p.tx+(q.x-drag.x)*1.35,40,680);p.ty=clamp(p.ty+(q.y-drag.y)*1.35,160,G.H-70);drag={x:q.x,y:q.y}},
update(G,dt,playing){for(const s of stars){s.y+=(170+s.s*70)*dt;if(s.y>G.H+260){s.y=-300;s.x=rnd(0,720)}}bg=((bg||0)+75*dt)%3200;
  if(G.state==='home'){p.x=360+Math.sin(G.t)*40;p.y=G.H*.52+Math.sin(G.t*2.3)*10;return}
  for(const b of booms)b.t+=dt;booms=booms.filter(b=>b.t<.7);if(!playing&&G.state!=='over')return;
  if(!p.dead){const kx=(G.keys.ArrowRight||G.keys.KeyD?1:0)-(G.keys.ArrowLeft||G.keys.KeyA?1:0),ky=(G.keys.ArrowDown||G.keys.KeyS?1:0)-(G.keys.ArrowUp||G.keys.KeyW?1:0);if(kx||ky){p.tx=clamp(p.x+kx*80,40,680);p.ty=clamp(p.y+ky*80,160,G.H-70)}
    p.x=lerp(p.x,p.tx,Math.min(1,dt*16));p.y=lerp(p.y,p.ty,Math.min(1,dt*16));p.inv-=dt;p.shield-=dt;p.fire-=dt;
    if(p.fire<=0){p.fire=.14;const P=p.power,sh=(dx,a=0)=>shots.push({x:p.x+dx,y:p.y-40,vx:Math.sin(a)*1100,vy:-Math.cos(a)*1100,a});if(P===1)sh(0);else if(P===2){sh(-18);sh(18)}else if(P===3){sh(0);sh(-24,-.1);sh(24,.1)}else{sh(-14);sh(14);sh(-30,-.14);sh(30,.14);if(P>4){sh(-44,-.3);sh(44,.3)}}sfx('shoot',1.4,.12)}
    if(playing&&!queue.length&&!foes.length&&!boss){if(wave)G.setScore(G.score+wave*100);nextWave(G)}}
  comboT-=dt;if(comboT<0)combo=0;spawnT+=dt;for(let i=queue.length;i--;)if(queue[i].at<=spawnT){addFoe(queue[i]);queue.splice(i,1)}
  for(const s of shots){s.x+=s.vx*dt;s.y+=s.vy*dt}
  const aim=(x,y)=>Math.atan2(p.y-y,p.x-x);
  for(const f of foes){if(f.k[0]==='m'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.rot+=f.spin*dt}else{f.t+=dt;const v=f.k==='e4'?70:190+Math.min(wave,15)*7;f.y+=v*dt*(f.k==='e4'&&f.y>260?.15:1);
        if(f.path===1)f.x=f.x0+Math.sin(f.t*2.6)*150;if(f.path===2)f.x+=(p.x-f.x)*dt*.5;f.x=clamp(f.x,40,680);f.fire-=dt;
        if(f.fire<=0&&f.y>40&&f.y<G.H*.6&&!p.dead){f.fire=rnd(2.2,4)-Math.min(wave,20)*.06;const a=aim(f.x,f.y);if(f.k==='e3'){for(const d of[-.22,0,.22])enemyShot(f.x,f.y+30,a+d)}else if(f.k==='e4'){for(let i=0;i<8;i++)enemyShot(f.x,f.y,i*TAU/8+f.t,300)}else if(f.k!=='e1'||wave>2)enemyShot(f.x,f.y+30,a)}}}
  if(boss){const b=boss;b.t+=dt;b.y=lerp(b.y,250,dt*1.2);b.x=360+Math.sin(b.t*.8)*220;b.fire-=dt;if(b.fire<=0&&b.y>180&&!p.dead){const ph=Math.floor(b.t/4)%3;if(ph===0){b.fire=.9;const a=aim(b.x,b.y);for(let i=-3;i<=3;i++)enemyShot(b.x,b.y+60,a+i*.17,360)}else if(ph===1){b.fire=.12;enemyShot(b.x,b.y+40,b.t*3.4,310);enemyShot(b.x,b.y+40,b.t*3.4+Math.PI,310)}else{b.fire=.6;for(let i=0;i<14;i++)enemyShot(b.x,b.y+40,i*TAU/14+b.t,260)}}
    for(const s of shots)if(!s.dead&&Math.abs(s.x-b.x)<120&&Math.abs(s.y-b.y)<80){s.dead=true;b.hp--;b.flash=.05}
    if(Math.abs(p.x-b.x)<130&&Math.abs(p.y-b.y)<100)hurt(G);
    if(b.hp<=0){for(let i=0;i<9;i++)boom(b.x+rnd(-100,100),b.y+rnd(-70,70),rnd(1,2.2));sfx('big_kill');G.shake=20;G.setScore(G.score+wave*1000);items.push({x:b.x-50,y:b.y,k:'pP'},{x:b.x+50,y:b.y,k:'pH'});boss=null}}
  for(const f of foes){for(const s of shots)if(!s.dead&&Math.hypot(s.x-f.x,s.y-f.y)<f.r+10){s.dead=true;f.hp--;f.flash=.05;if(f.hp<=0){f.dead=true;if(!p.dead)kill(G,f);break}}
    if(!f.dead&&!p.dead&&Math.hypot(p.x-f.x,p.y-f.y)<f.r+26){f.dead=f.k!=='e4';if(f.dead)boom(f.x,f.y);hurt(G)}}
  for(const e of es){e.x+=e.vx*dt;e.y+=e.vy*dt;if(!p.dead&&Math.hypot(e.x-p.x,e.y-p.y)<24){e.dead=true;hurt(G)}}
  for(const it of items){it.y+=170*dt;const d=Math.hypot(it.x-p.x,it.y-p.y);if(d<130){it.x=lerp(it.x,p.x,dt*6);it.y=lerp(it.y,p.y,dt*6)}if(d<55&&!p.dead){it.dead=true;sfx('level_up',1.2,.7);if(it.k==='pP'){p.power=Math.min(5,p.power+1);G.fx.pop(p.x,p.y-60,'火力アップ','#7fd0ff',34)}else if(it.k==='pS'){p.shield=9;G.fx.pop(p.x,p.y-60,'バリア','#9fe27a',34)}else{p.hp=Math.min(5,p.hp+1);G.fx.pop(p.x,p.y-60,'修理','#ff9b9b',34)}}}
  const on=o=>!o.dead&&o.y>-100&&o.y<G.H+100&&o.x>-100&&o.x<820;shots=shots.filter(on);es=es.filter(on);items=items.filter(on);foes=foes.filter(f=>!f.dead&&f.y<G.H+90);
  G.sub(`第${wave}波　機体 ${Math.max(0,p.hp)}`)},
draw(G,c){const im=G.img.bg;for(let k=0,y=G.H-1600+(bg%3200)-3200;y<G.H;y+=1599,k++)if(y>-1600){c.save();c.translate(0,y);if(k%2){c.translate(0,1600);c.scale(1,-1)}c.drawImage(im,0,0,720,1600);c.restore()}
  const cl=(s,a)=>{c.globalAlpha=a;sprite(c,G.img['cloud'+s.k],s.x,s.y,560*s.s,336*s.s,0,s.f)};stars.forEach((s,i)=>i%2&&cl(s,.75));c.globalAlpha=1;
  const glow=(x,y,r,k,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${k},${a})`);g.addColorStop(1,`rgba(${k},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)},flame=(x,y,w,h,up)=>{const L=h*rnd(.75,1.1),g=c.createLinearGradient(0,y,0,y+L*up);g.addColorStop(0,'rgba(255,245,210,1)');g.addColorStop(.25,'rgba(255,170,60,.9)');g.addColorStop(1,'rgba(255,80,20,0)');c.fillStyle=g;c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x,y+L*1.3*up,x+w,y);c.fill()};
  // 海面に落ちる影
  c.fillStyle='rgba(4,20,34,.28)';const shadow=(x,y,r)=>{c.beginPath();c.ellipse(x+46,y+70,r*.62,r*.5,0,0,TAU);c.fill()};
  if(G.state!=='home'){for(const f of foes)shadow(f.x,f.y,f.w/2);if(!p.dead)shadow(p.x,p.y,50);if(boss)shadow(boss.x,boss.y,190);
    for(const f of foes){if(f.k[0]!=='m'){c.globalCompositeOperation='lighter';flame(f.x,f.y-f.w*.36,f.w*.07,f.w*.42,-1);c.globalCompositeOperation='source-over'}sprite(c,G.img[f.k],f.x,f.y,f.w,undefined,f.rot||0);if(f.flash>0){f.flash-=.016;c.globalCompositeOperation='lighter';glow(f.x,f.y,f.w*.55,'255,220,170',.7);c.globalCompositeOperation='source-over'}}
    if(boss){sprite(c,G.img[boss.img],boss.x,boss.y,400);if(boss.flash>0){boss.flash-=.016;c.globalCompositeOperation='lighter';glow(boss.x,boss.y,150,'255,210,150',.4);c.globalCompositeOperation='source-over'}c.fillStyle='rgba(8,10,14,.75)';c.fillRect(140,112,440,20);const h=Math.max(0,boss.hp/boss.max);c.fillStyle='#ff5a2e';c.fillRect(143,115,434*h,14);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(143,115,434*h,5)}
    c.globalCompositeOperation='lighter';c.lineCap='round';for(const s of shots){const dx=s.vx/1100,dy=s.vy/1100;for(const[w,k]of[[13,'rgba(255,120,30,.35)'],[5,'rgba(255,230,170,1)']]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(s.x-dx*20,s.y-dy*20);c.lineTo(s.x+dx*20,s.y+dy*20);c.stroke()}}c.globalCompositeOperation='source-over';
    for(const it of items){c.globalCompositeOperation='lighter';glow(it.x,it.y,70,'255,220,150',.55);c.globalCompositeOperation='source-over';sprite(c,G.img[it.k],it.x,it.y,76+Math.sin(G.t*8)*5)}}
  if(!p.dead&&!(p.inv>0&&Math.floor(p.inv*14)%2)){c.globalCompositeOperation='lighter';for(const s of[-1,1])flame(p.x+s*14,p.y+52,8,60,1);c.globalCompositeOperation='source-over';const bank=clamp(((p.tx??p.x)-p.x)*.0035,-.22,.22);sprite(c,G.img[SHIPS[store.get('shooter:ship',0)%3]],p.x,p.y,128,136,bank);
    if(p.fire>.1&&G.state==='play'){c.globalCompositeOperation='lighter';glow(p.x,p.y-62,34,'255,210,120',.9);c.globalCompositeOperation='source-over'}
    if(p.shield>0&&(p.shield>2||Math.floor(p.shield*8)%2)){const g=c.createRadialGradient(p.x,p.y,50,p.x,p.y,92);g.addColorStop(0,'rgba(120,190,255,0)');g.addColorStop(.85,'rgba(150,210,255,.45)');g.addColorStop(1,'rgba(220,240,255,.8)');c.fillStyle=g;c.beginPath();c.arc(p.x,p.y,92,0,TAU);c.fill()}}
  for(const b of booms){const k=b.t/.7,s=b.s;for(let i=0;i<7;i++){const a=b.r+i*.9,d=(20+k*70)*s,r=(26+k*34)*s;c.globalAlpha=.5*(1-k);c.fillStyle='#2a2522';c.beginPath();c.arc(b.x+Math.cos(a)*d,b.y+Math.sin(a)*d-k*30,r,0,TAU);c.fill()}c.globalAlpha=1;c.globalCompositeOperation='lighter';if(k<.6){const q=k/.6;for(let i=0;i<6;i++){const a=b.r+i*1.05,d=q*46*s;glow(b.x+Math.cos(a)*d,b.y+Math.sin(a)*d,(46+q*30)*s,q<.3?'255,220,150':'255,110,30',.75*(1-q))}glow(b.x,b.y,(70+q*70)*s,'255,190,110',.8*(1-q))}c.globalCompositeOperation='source-over'}
  // 敵弾は一番上に、はっきり見える色で
  for(const e of es){c.fillStyle='#2a0604';c.beginPath();c.arc(e.x,e.y,15,0,TAU);c.fill();c.fillStyle='#ff3a1e';c.beginPath();c.arc(e.x,e.y,12,0,TAU);c.fill();c.fillStyle='#ffe9c4';c.beginPath();c.arc(e.x,e.y,6,0,TAU);c.fill()}
  stars.forEach((s,i)=>i%2||cl(s,.3));c.globalAlpha=1}});
