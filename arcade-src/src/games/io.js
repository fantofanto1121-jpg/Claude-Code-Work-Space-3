// まるのみアリーナ: 小さい相手を食べて大きくなる
import {boot,rnd,irnd,pick,clamp,lerp,sprite,sfx,vibrate,text,TAU,store} from '../core.js';
const ANI=['panda','pig','penguin','frog','chick','bear','monkey','dog','cow','duck','parrot','chicken','crocodile','moose','buffalo'];
const images=Object.fromEntries(ANI.map(a=>[a,`img/${a}.png`]));
const W=2800,NAMES=['そら','はる','ゆず','こはく','むぎ','りん','なぎ','まる','あお','つむぎ','くり','もも','ひなた','すず','かい','こむぎ','れん','めい'];
const DOTS=['#e8553d','#f2a007','#6fb52e','#3b82c4','#8a63c9','#e56ba6'];
let me,cells,food,cam,stick,time,maxm,kills,rank;
const R=m=>Math.sqrt(m)*5.2,SP=m=>330*Math.pow(m/30,-.2);
function spawn(isMe){const far=()=>{let x,y,n=0;do{x=rnd(100,W-100);y=rnd(100,W-100);n++}while(!isMe&&me&&Math.hypot(x-me.x,y-me.y)<430&&n<30);return[x,y]};const[x,y]=far();
  const m=isMe?30:Math.max(18,Math.pow(Math.random(),2.4)*(me?Math.max(90,me.m*1.5):220));return{x,y,m,vx:0,vy:0,dx:0,dy:0,dash:0,think:0,name:isMe?'あなた':pick(NAMES),face:isMe?ANI[store.get('io:face',0)%ANI.length]:pick(ANI),me:!!isMe,born:0}}
const dot=()=>({x:rnd(30,W-30),y:rnd(30,W-30),c:pick(DOTS)});
function dash(o){if(o.m<40||o.dash>0)return;o.dash=.45;const lose=o.m*.08;o.m-=lose;if(o.me)sfx('dash')}
function think(o){let best=null,bd=520,flee=null,fd=380;for(const e of cells){if(e===o)continue;const d=Math.hypot(e.x-o.x,e.y-o.y)-R(e.m);if(e.m>o.m*1.15&&d<fd){fd=d;flee=e}else if(o.m>e.m*1.15&&d<bd&&!(e.born<2)){bd=d;best=e}}
  let tx,ty;if(flee){tx=o.x-(flee.x-o.x);ty=o.y-(flee.y-o.y);if(fd<150&&Math.random()<.25)dash(o)}else if(best){tx=best.x;ty=best.y;if(bd<180&&o.m>80&&Math.random()<.12)dash(o)}
  else{let f=null,d2=1e9;for(let i=0;i<30;i++){const f2=pick(food),d=(f2.x-o.x)**2+(f2.y-o.y)**2;if(d<d2){d2=d;f=f2}}tx=f.x;ty=f.y}
  tx=clamp(tx,60,W-60);ty=clamp(ty,60,W-60);const l=Math.hypot(tx-o.x,ty-o.y)||1;o.dx=(tx-o.x)/l*.9;o.dy=(ty-o.y)/l*.9}
export default boot({id:'io',name:'まるのみアリーナ',title:'まるのみ<br>アリーナ',lead:'小さい相手をのみこんで大きくなる',how:'指をすべらせた方向に進みます。右下のボタン(またはスペース)で体を少し使ってダッシュ。自分より大きい相手からは逃げます。相手はコンピューターです',unit:'点',images,always:true,idleAnim:true,
homeExtra:()=>'<button data-a="face">自分の顔を変える</button>',action(G,a){if(a==='face'){store.set('io:face',(store.get('io:face',0)+1)%ANI.length);me.face=ANI[store.get('io:face',0)]}},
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
        if(a.me&&playing){kills++;sfx('kill',1,.8);vibrate(30);G.fx.pop(360,G.H*.38,b.name+'をのみこんだ','#fff',36)}
        if(b.me&&playing){sfx('downed');vibrate(200);G.shake=14;G.over({title:a.name+'にのまれた',stats:[['最高順位',rank+'位'],['のみこんだ数',kills],['生きた時間',Math.floor(time)+'秒']]})}}}}
  const meGone=me.gone;cells=cells.filter(o=>!o.gone);while(cells.length<(meGone?22:23))cells.push(spawn());
  if(!meGone){cam.x=lerp(cam.x,me.x,Math.min(1,dt*8));cam.y=lerp(cam.y,me.y,Math.min(1,dt*8));cam.z=lerp(cam.z,clamp(1.8*Math.pow(me.m/30,-.25),.5,1.7),dt*2)}
  if(playing){maxm=Math.max(maxm,me.m);G.setScore(maxm);const now=1+cells.filter(o=>o.m>me.m).length;rank=time<1?now:Math.min(rank,now);G.sub(`いま ${now}位`)}},
draw(G,c){c.fillStyle='#8fb4c9';c.fillRect(0,0,720,G.H);c.save();c.translate(360,G.H/2);c.scale(cam.z,cam.z);c.translate(-cam.x,-cam.y);
  c.fillStyle='#f4f0e3';c.fillRect(0,0,W,W);c.strokeStyle='#e4ddc8';c.lineWidth=3;c.beginPath();for(let v=0;v<=W;v+=80){c.moveTo(v,0);c.lineTo(v,W);c.moveTo(0,v);c.lineTo(W,v)}c.stroke();c.strokeStyle='#222c45';c.lineWidth=14;c.strokeRect(0,0,W,W);
  const vw=360/cam.z+40,vh=G.H/2/cam.z+40;for(const f of food){if(Math.abs(f.x-cam.x)>vw||Math.abs(f.y-cam.y)>vh)continue;c.fillStyle=f.c;c.beginPath();c.arc(f.x,f.y,9,0,TAU);c.fill()}
  for(const o of [...cells].sort((a,b)=>a.m-b.m)){const r=R(o.m);if(Math.abs(o.x-cam.x)>vw+r||Math.abs(o.y-cam.y)>vh+r)continue;const sq=clamp(Math.hypot(o.vx,o.vy)/3000,0,.08),a=Math.atan2(o.vy,o.vx);
    c.fillStyle='rgba(34,44,69,.16)';c.beginPath();c.arc(o.x+r*.08,o.y+r*.14,r,0,TAU);c.fill();
    if(o.dash>0){c.globalAlpha=.3;sprite(c,G.img[o.face],o.x-o.vx*.05,o.y-o.vy*.05,r*2,r*2);c.globalAlpha=1}
    c.save();c.translate(o.x,o.y);c.rotate(a);c.scale(1+sq,1-sq);c.rotate(-a);c.drawImage(G.img[o.face],-r,-r,r*2,r*2);c.restore();
    if(o.me){c.strokeStyle='#f2b705';c.lineWidth=8;c.beginPath();c.arc(o.x,o.y,r+6,0,TAU);c.stroke()}
    text(c,o.name,o.x,o.y+r+22,clamp(r*.36,22,40),{font:'Seed'})}
  c.restore();if(G.state!=='play')return;
  const top=[...cells].sort((a,b)=>b.m-a.m).slice(0,5);c.fillStyle='rgba(34,44,69,.6)';c.beginPath();c.roundRect(500,20,200,42+top.length*30,18);c.fill();text(c,'上位',600,42,22,{stroke:null,font:'Seed',fill:'#f2b705'});top.forEach((o,i)=>{text(c,`${i+1}. ${o.name}`,518,74+i*30,22,{stroke:null,align:'left',font:'Seed',fill:o.me?'#f2b705':'#fff'});text(c,String(Math.floor(o.m)),684,74+i*30,22,{stroke:null,align:'right'})});
  c.fillStyle='rgba(34,44,69,.5)';c.beginPath();c.roundRect(20,G.H-200,150,150,16);c.fill();for(const o of cells){c.fillStyle=o.me?'#f2b705':'#fdf8ec';c.beginPath();c.arc(20+o.x/W*150,G.H-200+o.y/W*150,o.me?7:3,0,TAU);c.fill()}
  c.globalAlpha=me.m<40?.45:1;c.fillStyle='#222c45';c.beginPath();c.arc(615,G.H-119,70,0,TAU);c.fill();c.fillStyle='#f2b705';c.beginPath();c.arc(615,G.H-125,70,0,TAU);c.fill();text(c,'ダッシュ',615,G.H-124,26,{font:'Seed',stroke:null,fill:'#222c45'});c.globalAlpha=1;
  if(stick){c.globalAlpha=.4;c.fillStyle='#222c45';c.beginPath();c.arc(stick.x,stick.y,90,0,TAU);c.fill();c.globalAlpha=.85;c.fillStyle='#fdf8ec';c.beginPath();c.arc(stick.cx,stick.cy,36,0,TAU);c.fill();c.globalAlpha=1}}});
