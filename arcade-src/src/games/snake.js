// のびのびスネーク: ドーナツを食べて伸びる
import {boot,rnd,irnd,pick,clamp,lerp,sprite,sfx,vibrate,text,TAU,store} from '../core.js';
const N=13,CELL=52,OX=(720-N*CELL)/2;
const images={};for(let i=1;i<4;i++)images['d'+i]=`img/donut_${i}.png`;for(let i=1;i<7;i++)images['g'+i]=`img/glazing_${i}.png`;for(let i=1;i<4;i++)images['s'+i]=`img/sprinkles_${i}.png`;
const DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},SKIN=[['#3b82c4','#5aa0de'],['#e8553d','#f47d66'],['#8a63c9','#a783e0'],['#f2a007','#f9bb3a']];
let body,prev,dir,queue,food,gold,rocks,acc,eaten,dead,flowers,OY;
const step=()=>clamp(.2-eaten*.0032,.095,.2);
function free(){let p,n=0;do{p=[irnd(0,N-1),irnd(0,N-1)];n++}while(n<300&&(body.some(q=>q[0]===p[0]&&q[1]===p[1])||rocks.some(q=>q[0]===p[0]&&q[1]===p[1])||(food&&food.x===p[0]&&food.y===p[1])||Math.abs(p[0]-body[0][0])+Math.abs(p[1]-body[0][1])<4));return p}
function donut(){const[x,y]=free();return{x,y,d:irnd(1,3),g:irnd(1,6),s:Math.random()<.7?irnd(1,3):0}}
function drawDonut(G,c,f,x,y,s){sprite(c,G.img['d'+f.d],x,y,s,s);sprite(c,G.img['g'+f.g],x,y,s*.86,s*.86);if(f.s)sprite(c,G.img['s'+f.s],x,y,s*.74,s*.79)}
function die(G){dead=true;G.shake=14;sfx('hurt');sfx('impact');vibrate(150);G.over({stats:[['食べた数',eaten],['長さ',body.length]],delay:900})}
function tick(G){if(queue.length)dir=queue.shift();const h=[body[0][0]+DIR[dir][0],body[0][1]+DIR[dir][1]];
  const grow=food.x===h[0]&&food.y===h[1],gg=gold&&gold.x===h[0]&&gold.y===h[1];
  if(h[0]<0||h[1]<0||h[0]>=N||h[1]>=N||rocks.some(q=>q[0]===h[0]&&q[1]===h[1])||body.some((q,i)=>(grow||i<body.length-1)&&q[0]===h[0]&&q[1]===h[1]))return die(G);
  prev=body.map(q=>q.slice());body.unshift(h);if(!grow)body.pop();else prev.push(prev[prev.length-1]);
  const px=OX+h[0]*CELL+CELL/2,py=OY+h[1]*CELL+CELL/2;
  if(grow){eaten++;G.setScore(G.score+10);sfx('coin',1+Math.min(eaten,30)*.012,.7);G.fx.burst(px,py,'#f9bb3a',10,260,10);food=donut();
    if(eaten%5===0&&!gold){const[x,y]=free();gold={x,y,t:6}}if(eaten%7===0&&rocks.length<9){const r=free();rocks.push(r)}}
  if(gg){gold=null;G.setScore(G.score+50);sfx('gem');G.fx.pop(px,py-30,'+50','#f2b705')}}
export default boot({id:'snake',name:'のびのびスネーク',lead:'ドーナツを食べて、どんどん長く',how:'スワイプか矢印キーで向きを変えます。壁、岩、自分の体にぶつかると終わりです',unit:'点',images,repeatSwipe:true,
homeExtra:()=>'<button data-a="skin">体の色を変える</button>',action(G,a){if(a==='skin')store.set('snake:skin',(store.get('snake:skin',0)+1)%4)},
reset(G){OY=Math.max(150,(G.H-N*CELL)/2);body=[[5,6],[4,6],[3,6]];prev=body.map(q=>q.slice());dir='right';queue=[];rocks=[];food=null;food=donut();gold=null;acc=0;eaten=0;dead=false;flowers=Array.from({length:40},()=>[rnd(0,720),rnd(0,1600),pick(['#fff','#ffd66b','#ff9fb6'])])},
swipe(G,d){const last=queue.length?queue[queue.length-1]:dir;const[a,b]=DIR[d],[x,y]=DIR[last];if((a===-x&&b===-y)||d===last||queue.length>1)return;queue.push(d);sfx('tap',1.6,.25)},
update(G,dt,playing){if(!playing||dead)return;acc+=dt;const s=step();while(acc>=s&&!dead){acc-=s;tick(G)}if(gold){gold.t-=dt;if(gold.t<0)gold=null}G.sub(`長さ ${body.length}`)},
draw(G,c){c.fillStyle='#6db04a';c.fillRect(0,0,720,G.H);for(const[x,y,col]of flowers){if(y>G.H||(y>OY-14&&y<OY+N*CELL+14&&x>6&&x<714))continue;c.fillStyle=col;for(let i=0;i<5;i++){c.beginPath();c.arc(x+Math.cos(i*1.257)*6,y+Math.sin(i*1.257)*6,4.5,0,TAU);c.fill()}c.fillStyle='#e89a1c';c.beginPath();c.arc(x,y,4,0,TAU);c.fill()}
  c.fillStyle='#4f8c34';c.beginPath();c.roundRect(OX-14,OY-14,N*CELL+28,N*CELL+36,26);c.fill();c.fillStyle='#8a5a33';c.beginPath();c.roundRect(OX-10,OY-10,N*CELL+20,N*CELL+20,20);c.fill();
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){c.fillStyle=(x+y)%2?'#b7de78':'#c3e686';c.fillRect(OX+x*CELL,OY+y*CELL,CELL,CELL)}
  const P=q=>[OX+q[0]*CELL+CELL/2,OY+q[1]*CELL+CELL/2];
  for(const r of rocks){const[x,y]=P(r);c.fillStyle='rgba(40,70,20,.25)';c.beginPath();c.ellipse(x,y+16,24,9,0,0,TAU);c.fill();c.fillStyle='#8d93a5';c.beginPath();c.moveTo(x-23,y+15);c.lineTo(x-18,y-8);c.lineTo(x-3,y-21);c.lineTo(x+17,y-12);c.lineTo(x+23,y+15);c.fill();c.fillStyle='#a9afc0';c.beginPath();c.moveTo(x-18,y-8);c.lineTo(x-3,y-21);c.lineTo(x+3,y-2);c.fill()}
  const bob=Math.sin(G.t*5)*3,[fx,fy]=P([food.x,food.y]);c.fillStyle='rgba(40,70,20,.22)';c.beginPath();c.ellipse(fx,fy+22,19,6,0,0,TAU);c.fill();drawDonut(G,c,food,fx,fy+bob-3,50);
  if(gold&&(gold.t>2||Math.floor(gold.t*8)%2)){const[x,y]=P([gold.x,gold.y]);drawDonut(G,c,{d:1,g:6,s:1},x,y-bob-3,58)}
  const k=dead||G.state!=='play'?1:clamp(acc/step(),0,1),pts=body.map((q,i)=>{const a=P(prev[i]||q),b=P(q);return[lerp(a[0],b[0],k),lerp(a[1],b[1],k)]});
  const [base,hi]=SKIN[store.get('snake:skin',0)%4];c.lineCap=c.lineJoin='round';
  const path=(dy)=>{c.beginPath();c.moveTo(pts[0][0],pts[0][1]+dy);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]+dy);c.stroke()};
  c.strokeStyle='rgba(40,70,20,.25)';c.lineWidth=40;path(10);c.strokeStyle=base;c.lineWidth=42;path(0);c.strokeStyle=hi;c.lineWidth=20;path(-5);
  c.fillStyle='rgba(255,255,255,.55)';for(let i=2;i<pts.length;i+=2){c.beginPath();c.arc(pts[i][0],pts[i][1]-3,6,0,TAU);c.fill()}
  const[hx,hy]=pts[0],[dx,dy]=DIR[dir];c.fillStyle=base;c.beginPath();c.arc(hx,hy,29,0,TAU);c.fill();c.fillStyle=hi;c.beginPath();c.arc(hx-4,hy-7,17,0,TAU);c.fill();
  for(const s of[-1,1]){const ex=hx+dx*9+(-dy)*s*13,ey=hy+dy*9+dx*s*13-2;c.fillStyle='#fff';c.beginPath();c.arc(ex,ey,10,0,TAU);c.fill();if(dead){c.strokeStyle='#222c45';c.lineWidth=3.5;c.beginPath();c.moveTo(ex-5,ey-5);c.lineTo(ex+5,ey+5);c.moveTo(ex+5,ey-5);c.lineTo(ex-5,ey+5);c.stroke()}else{c.fillStyle='#222c45';c.beginPath();c.arc(ex+dx*3,ey+dy*3,5.5,0,TAU);c.fill()}}
  if(G.state==='play'&&eaten===0)text(c,'スワイプで向きを変える',360,OY+N*CELL+60,30,{font:'Seed'})}});
