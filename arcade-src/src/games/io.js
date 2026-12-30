// まるのみアリーナ: 小さい相手を食べて大きくなる
import {boot,rnd,irnd,pick,clamp,lerp,sprite,sfx,vibrate,text,TAU,store} from '../core.js';
const ANI=['terra','lava','gas','ice','moon','ring','desert','ocean'];
const images=Object.fromEntries(ANI.map(a=>[a,`img/${a}.webp`]));
const W=2800,NAMES=['ベガ','シリウス','リゲル','アルタイル','カペラ','スピカ','デネブ','アンタレス','ポラリス','ミザール','アルデバラン','カノープス','プロキオン','レグルス','カストル','ミラ','アルゴル','ハダル'];
const DOTS=['255,170,70','120,170,255','255,110,80','150,240,210','230,190,255'];let tile,far;
let me,cells,food,cam,stick,time,maxm,kills,rank;
const R=m=>Math.sqrt(m)*5.2,SP=m=>330*Math.pow(m/30,-.2);
function space(n,seed,stars){const v=document.createElement('canvas');v.width=v.height=n;const c=v.getContext('2d');let q=seed*9301+7;const r=()=>(q=(q*16807)%2147483647)/2147483647;
  if(seed===1){c.fillStyle='#070a16';c.fillRect(0,0,n,n);c.globalCompositeOperation='lighter';for(let i=0;i<46;i++){const x=r()*n,y=r()*n,R=60+r()*190,a=['34,58,150','90,34,110','130,50,40','20,80,120'][Math.floor(r()*4)];for(const dx of[-n,0,n])for(const dy of[-n,0,n]){const g=c.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,R);g.addColorStop(0,`rgba(${a},.2)`);g.addColorStop(1,`rgba(${a},0)`);c.fillStyle=g;c.fillRect(x+dx-R,y+dy-R,R*2,R*2)}}}
  c.fillStyle='#fff';for(let i=0;i<stars;i++){c.globalAlpha=.25+r()*.75;const s=r()<.08?2.4:r()*1.5+.4;c.beginPath();c.arc(r()*n,r()*n,s,0,TAU);c.fill()}return v}
const glows={};function glow(k){if(glows[k])return glows[k];const v=document.createElement('canvas');v.width=v.height=48;const c=v.getContext('2d'),g=c.createRadialGradient(24,24,0,24,24,24);g.addColorStop(0,'#fff');g.addColorStop(.18,`rgba(${k},1)`);g.addColorStop(.45,`rgba(${k},.28)`);g.addColorStop(1,`rgba(${k},0)`);c.fillStyle=g;c.fillRect(0,0,48,48);return glows[k]=v}
function spawn(isMe){const far=()=>{let x,y,n=0;do{x=rnd(100,W-100);y=rnd(100,W-100);n++}while(!isMe&&me&&Math.hypot(x-me.x,y-me.y)<430&&n<30);return[x,y]};const[x,y]=far();
  const m=isMe?30:Math.max(18,Math.pow(Math.random(),2.4)*(me?Math.max(90,me.m*1.5):220));return{x,y,m,vx:0,vy:0,dx:0,dy:0,dash:0,think:0,name:isMe?'あなた':pick(NAMES),face:isMe?ANI[store.get('io:face',0)%ANI.length]:pick(ANI),me:!!isMe,born:0}}
const dot=()=>({x:rnd(30,W-30),y:rnd(30,W-30),c:pick(DOTS)});
function dash(o){if(o.m<40||o.dash>0)return;o.dash=.45;const lose=o.m*.08;o.m-=lose;if(o.me)sfx('dash')}
function think(o){let best=null,bd=520,flee=null,fd=380;for(const e of cells){if(e===o)continue;const d=Math.hypot(e.x-o.x,e.y-o.y)-R(e.m);if(e.m>o.m*1.15&&d<fd){fd=d;flee=e}else if(o.m>e.m*1.15&&d<bd&&!(e.born<2)){bd=d;best=e}}
  let tx,ty;if(flee){tx=o.x-(flee.x-o.x);ty=o.y-(flee.y-o.y);if(fd<150&&Math.random()<.25)dash(o)}else if(best){tx=best.x;ty=best.y;if(bd<180&&o.m>80&&Math.random()<.12)dash(o)}
  else{let f=null,d2=1e9;for(let i=0;i<30;i++){const f2=pick(food),d=(f2.x-o.x)**2+(f2.y-o.y)**2;if(d<d2){d2=d;f=f2}}tx=f.x;ty=f.y}
  tx=clamp(tx,60,W-60);ty=clamp(ty,60,W-60);const l=Math.hypot(tx-o.x,ty-o.y)||1;o.dx=(tx-o.x)/l*.9;o.dy=(ty-o.y)/l*.9}
export default boot({id:'io',name:'GRAVITY',lead:'小さな星をのみこみ、銀河の頂点へ',how:'指をすべらせた方向に進みます。右下のボタン(またはスペース)で質量を少し使って加速。自分より大きい星からは逃げます。相手はコンピューターです',unit:'点',images,always:true,idleAnim:true,
homeExtra:()=>'<button data-a="face">星を変える</button>',action(G,a){if(a==='face'){store.set('io:face',(store.get('io:face',0)+1)%ANI.length);me.face=ANI[store.get('io:face',0)]}},
init(){tile=space(720,1,170);far=space(720,2,60)},
reset(G){me=null;cells=[];food=Array.from({length:520},dot);me=spawn(true);cells.push(me);for(let i=0;i<22;i++)cells.push(spawn());cam={x:me.x,y:me.y,z:1.7};stick=null;time=0;maxm=30;kills=0;rank=1},
down(G,q){if(Math.hypot(q.x-615,q.y-(G.H-125))<85){dash(me);return}if(!stick)stick={id:q.id,x:q.x,y:q.y,cx:q.x,cy:q.y}},
move(G,q){if(stick&&q.id===stick.id){stick.cx=q.x;stick.cy=q.y;const dx=q.x-stick.x,dy=q.y-stick.y,l=Math.hypot(dx,dy);if(l>90){stick.x=q.x-dx/l*90;stick.y=q.y-dy/l*90}if(l>8){me.dx=dx/l*Math.min(1,l/60);me.dy=dy/l*Math.min(1,l/60)}}},
up(G,q){if(stick&&q.id===stick.id)stick=null},key(G,c,d){if(d&&c==='Space')dash(me)},
update(G,dt,playing){const live=playing||G.state==='home';if(!live)return;
  if(playing){time+=dt;let kx=(G.keys.ArrowRight||G.keys.KeyD?1:0)-(G.keys.ArrowLeft||G.keys.KeyA?1:0),ky=(G.keys.ArrowDown||G.keys.KeyS?1:0)-(G.keys.ArrowUp||G.keys.KeyW?1:0);if(kx||ky){const l=Math.hypot(kx,ky);me.dx=kx/l;me.dy=ky/l}}
  for(const o of cells){o.born+=dt;if(!o.me||!playing){o.think-=dt;if(o.think<=0){o.think=rnd(.15,.45);think(o)}}
    o.dash-=dt;const s=SP(o.m)*(o.dash>0?2.3:1);o.vx=lerp(o.vx,o.dx*s,Math.min(1,dt*7));o.vy=lerp(o.vy,o.dy*s,Math.min(1,dt*7));const r=R(o.m)*.7;o.x=clamp(o.x+o.vx*dt,r,W-r);o.y=clamp(o.y+o.vy*dt,r,W-r);
    if(o.m>400)o.m-=(o.m-400)*.006*dt;const rr=R(o.m)**2;for(let i=0;i<food.length;i++){const f=food[i];if((f.x-o.x)**2+(f.y-o.y)**2<rr){o.m+=1.6;food[i]=dot();if(o.me&&playing)sfx('cup',1.6,.18)}}}
  const list=[...cells].sort((a,b)=>b.m-a.m);
  for(const a of list){if(a.gone)continue;for(const b of list){if(a===b||b.gone||a.m<b.m*1.15||b.born<1.2)continue;if(Math.hypot(a.x-b.x,a.y-b.y)<R(a.m)-R(b.m)*.35){b.gone=true;a.m+=b.m*.75;
        if(a.me&&playing){kills++;sfx('kill',1,.8);vibrate(30);G.fx.pop(360,G.H*.38,b.name+'をのみこんだ','#ffd48a',40);G.fx.ring(360,G.H/2,R(a.m)*cam.z*1.6,'#ffc27a',.5);G.fx.spark(360,G.H/2,46,1100,'#ffb35a');G.fx.glow(360,G.H/2,240,'255,160,80',.3);G.shake=8}
        if(b.me&&playing){sfx('downed');vibrate(200);G.shake=14;G.over({title:a.name+'にのまれた',stats:[['最高順位',rank+'位'],['のみこんだ数',kills],['生きた時間',Math.floor(time)+'秒']]})}}}}
  const meGone=me.gone;cells=cells.filter(o=>!o.gone);while(cells.length<(meGone?22:23))cells.push(spawn());
  if(!meGone){cam.x=lerp(cam.x,me.x,Math.min(1,dt*8));cam.y=lerp(cam.y,me.y,Math.min(1,dt*8));cam.z=lerp(cam.z,clamp(1.8*Math.pow(me.m/30,-.25),.5,1.7),dt*2)}
  if(playing){maxm=Math.max(maxm,me.m);G.setScore(maxm);const now=1+cells.filter(o=>o.m>me.m).length;rank=time<1?now:Math.min(rank,now);G.sub(`いま ${now}位`)}},
draw(G,c){const par=(v,f,z)=>{const n=720*z,ox=((-cam.x*f)%n+n)%n,oy=((-cam.y*f)%n+n)%n;for(let x=ox-n;x<720;x+=n)for(let y=oy-n;y<G.H;y+=n)c.drawImage(v,x,y,n+1,n+1)};par(tile,.12,1.5);c.globalAlpha=.8;par(far,.35,1.1);c.globalAlpha=1;
  c.save();c.translate(360,G.H/2);c.scale(cam.z,cam.z);c.translate(-cam.x,-cam.y);
  c.fillStyle='rgba(120,20,10,.35)';const O=1500;c.fillRect(-O,-O,W+O*2,O);c.fillRect(-O,W,W+O*2,O);c.fillRect(-O,0,O,W);c.fillRect(W,0,O,W);c.strokeStyle='rgba(255,110,50,.35)';c.lineWidth=26;c.strokeRect(0,0,W,W);c.strokeStyle='#ffb07a';c.lineWidth=5;c.strokeRect(0,0,W,W);
  const vw=360/cam.z+40,vh=G.H/2/cam.z+40;c.globalCompositeOperation='lighter';for(const f of food){if(Math.abs(f.x-cam.x)>vw||Math.abs(f.y-cam.y)>vh)continue;const s=44+Math.sin(G.t*4+f.x)*6;c.drawImage(glow(f.c),f.x-s/2,f.y-s/2,s,s)}
  for(const o of cells){const r=R(o.m);if(Math.abs(o.x-cam.x)>vw+r*2||Math.abs(o.y-cam.y)>vh+r*2)continue;if(o.dash>0||o.m>120){const L=o.dash>0?1.9:1.45,g=c.createRadialGradient(o.x,o.y,r*.9,o.x,o.y,r*L);const k=o.dash>0?'255,150,60':'120,150,255';g.addColorStop(0,`rgba(${k},.5)`);g.addColorStop(1,`rgba(${k},0)`);c.fillStyle=g;c.fillRect(o.x-r*L,o.y-r*L,r*L*2,r*L*2)}
    if(o.dash>0)for(let i=1;i<7;i++){c.globalAlpha=.5-i*.07;const s=r*(1.9-i*.22);c.drawImage(glow('255,150,60'),o.x-o.vx*.035*i-s/2,o.y-o.vy*.035*i-s/2,s,s)}c.globalAlpha=1}c.globalCompositeOperation='source-over';
  for(const o of [...cells].sort((a,b)=>a.m-b.m)){const r=R(o.m);if(Math.abs(o.x-cam.x)>vw+r||Math.abs(o.y-cam.y)>vh+r)continue;const w=r*2.1*(o.face==='ring'?3.56/2.1:1);c.drawImage(G.img[o.face],o.x-w/2,o.y-r*1.05,w,r*2.1);
    if(o.me){c.strokeStyle='#ffd48a';c.lineWidth=4;for(let i=0;i<3;i++){c.beginPath();c.arc(o.x,o.y,r+11,G.t+i*TAU/3,G.t+i*TAU/3+1.35);c.stroke()}}else if(G.state==='play'){const big=o.m>me.m*1.15,sm=me.m>o.m*1.15;if(big||sm){c.strokeStyle=big?'rgba(255,90,60,.75)':'rgba(120,230,170,.5)';c.lineWidth=3;c.beginPath();c.arc(o.x,o.y,r+7,0,TAU);c.stroke()}}
    text(c,o.name,o.x,o.y+r+24,clamp(r*.34,20,38),{font:'Seed'})}
  c.restore();if(G.state!=='play')return;
  const top=[...cells].sort((a,b)=>b.m-a.m).slice(0,5);c.fillStyle='rgba(10,13,20,.72)';c.fillRect(496,20,206,44+top.length*30);c.fillStyle='#8fb0ff';c.fillRect(496,20,206,3);text(c,'質量 上位',510,44,21,{stroke:null,font:'Seed',fill:'#a9c0ff',align:'left'});top.forEach((o,i)=>{text(c,`${i+1}  ${o.name}`,510,76+i*30,21,{stroke:null,align:'left',font:'Seed',fill:o.me?'#ffd48a':'#fff'});text(c,String(Math.floor(o.m)),690,76+i*30,26,{stroke:null,align:'right',fill:o.me?'#ffd48a':'#fff'})});
  c.fillStyle='rgba(10,13,20,.7)';c.fillRect(20,G.H-190,150,150);c.strokeStyle='rgba(255,255,255,.2)';c.lineWidth=2;c.strokeRect(20,G.H-190,150,150);for(const o of cells){c.fillStyle=o.me?'#ffd15a':'#aebad0';c.beginPath();c.arc(20+o.x/W*150,G.H-190+o.y/W*150,o.me?6:clamp(R(o.m)/30,1.5,5),0,TAU);c.fill()}
  c.globalAlpha=me.m<40?.45:1;const bx=615,by=G.H-125;c.fillStyle='rgba(10,13,20,.75)';c.beginPath();c.arc(bx,by,70,0,TAU);c.fill();c.strokeStyle='#ff9a3a';c.lineWidth=5;c.beginPath();c.arc(bx,by,66,0,TAU);c.stroke();text(c,'加速',bx,by+2,32,{font:'Seed',stroke:null,fill:'#ffc27a'});c.globalAlpha=1;
  if(stick){c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=3;c.beginPath();c.arc(stick.x,stick.y,90,0,TAU);c.stroke();c.fillStyle='rgba(255,255,255,.8)';c.beginPath();c.arc(stick.cx,stick.cy,26,0,TAU);c.fill()}}});
