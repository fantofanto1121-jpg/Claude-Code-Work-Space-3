// のびのびスネーク: ドーナツを食べて伸びる
import {boot,rnd,irnd,pick,clamp,lerp,sprite,sfx,vibrate,text,TAU,store} from '../core.js';
const N=13,CELL=52,OX=(720-N*CELL)/2;
const SK=['gold','jade','copper','onyx'],images={bg:'img/bg.webp',board:'img/board.webp',crown:'img/crown.webp',rock:'img/rock.webp'};for(const k of SK)for(const p of['seg','head'])images[k+p]=`img/${k}-${p}.webp`;for(let i=0;i<4;i++)images['g'+i]=`img/g${i}.webp`;
const DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
let body,prev,dir,queue,food,gold,rocks,acc,eaten,dead,ang,OY;
const step=()=>clamp(.2-eaten*.0032,.095,.2);
function free(){let p,n=0;do{p=[irnd(0,N-1),irnd(0,N-1)];n++}while(n<300&&(body.some(q=>q[0]===p[0]&&q[1]===p[1])||rocks.some(q=>q[0]===p[0]&&q[1]===p[1])||(food&&food.x===p[0]&&food.y===p[1])||Math.abs(p[0]-body[0][0])+Math.abs(p[1]-body[0][1])<4));return p}
function donut(){const[x,y]=free();return{x,y,g:irnd(0,3)}}
function die(G){dead=true;G.shake=14;sfx('hurt');sfx('impact');vibrate(150);G.over({stats:[['食べた数',eaten],['長さ',body.length]],delay:900})}
function tick(G){if(queue.length)dir=queue.shift();const h=[body[0][0]+DIR[dir][0],body[0][1]+DIR[dir][1]];
  const grow=food.x===h[0]&&food.y===h[1],gg=gold&&gold.x===h[0]&&gold.y===h[1];
  if(h[0]<0||h[1]<0||h[0]>=N||h[1]>=N||rocks.some(q=>q[0]===h[0]&&q[1]===h[1])||body.some((q,i)=>(grow||i<body.length-1)&&q[0]===h[0]&&q[1]===h[1]))return die(G);
  prev=body.map(q=>q.slice());body.unshift(h);if(!grow)body.pop();else prev.push(prev[prev.length-1]);
  const px=OX+h[0]*CELL+CELL/2,py=OY+h[1]*CELL+CELL/2;
  if(grow){eaten++;G.setScore(G.score+10);sfx('gem',1+Math.min(eaten,30)*.012,.6);const gc=['#ff3a55','#4a8cff','#37d68a','#b566ff'][food.g];G.fx.burst(px,py,gc,12,360,16);G.fx.spark(px,py,14,520,gc);G.fx.ring(px,py,80,gc);food=donut();
    if(eaten%5===0&&!gold){const[x,y]=free();gold={x,y,t:6}}if(eaten%7===0&&rocks.length<9){const r=free();rocks.push(r)}}
  if(gg){gold=null;G.setScore(G.score+50);sfx('fanfare');G.fx.spark(px,py,40,900);G.fx.glow(px,py,190);G.fx.pop(px,py-30,'+50','#ffd15a',60)}}
export default boot({id:'snake',name:'GOLD SERPENT',lead:'宝石を食べて、黄金の大蛇になる',how:'スワイプか矢印キーで向きを変えます。壁、岩、自分の体にぶつかると終わりです',unit:'点',images,repeatSwipe:true,
homeExtra:()=>'<button data-a="skin">蛇を変える</button>',action(G,a){if(a==='skin')store.set('snake:skin',(store.get('snake:skin',0)+1)%4)},
reset(G){OY=Math.max(150,(G.H-N*CELL)/2);body=[[5,6],[4,6],[3,6]];prev=body.map(q=>q.slice());dir='right';queue=[];rocks=[];food=null;food=donut();gold=null;acc=0;eaten=0;dead=false;ang=Math.PI/2},
swipe(G,d){const last=queue.length?queue[queue.length-1]:dir;const[a,b]=DIR[d],[x,y]=DIR[last];if((a===-x&&b===-y)||d===last||queue.length>1)return;queue.push(d);sfx('tap',1.6,.25)},
update(G,dt,playing){if(!playing||dead)return;acc+=dt;const s=step();while(acc>=s&&!dead){acc-=s;tick(G)}if(gold){gold.t-=dt;if(gold.t<0)gold=null}G.sub(`長さ ${body.length}`)},
draw(G,c){const bg=G.img.bg;c.drawImage(bg,0,(G.H-1600)/2,720,1600);const B=720*(N*CELL)/(720*13/13.9);c.fillStyle='rgba(0,0,0,.5)';c.fillRect(0,OY-22,720,N*CELL+60);const bs=N*CELL*13.9/13;c.drawImage(G.img.board,360-bs/2,OY+N*CELL/2-bs/2,bs,bs);
  const P=q=>[OX+q[0]*CELL+CELL/2,OY+q[1]*CELL+CELL/2],sh=(x,y,r)=>{c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(x+5,y+9,r,r*.8,0,0,TAU);c.fill()};
  for(const r of rocks){const[x,y]=P(r);sh(x,y,28);sprite(c,G.img.rock,x,y-5,60)}
  const bob=Math.sin(G.t*4)*3,[fx,fy]=P([food.x,food.y]),gc=['255,60,90','80,150,255','60,220,140','190,110,255'][food.g];c.globalCompositeOperation='lighter';const gl=c.createRadialGradient(fx,fy,4,fx,fy,62);gl.addColorStop(0,`rgba(${gc},.5)`);gl.addColorStop(1,`rgba(${gc},0)`);c.fillStyle=gl;c.fillRect(fx-62,fy-62,124,124);c.globalCompositeOperation='source-over';sh(fx,fy+6,18);sprite(c,G.img['g'+food.g],fx,fy+bob-4,58,58,Math.sin(G.t*1.5)*.25);
  if(gold&&(gold.t>2||Math.floor(gold.t*8)%2)){const[x,y]=P([gold.x,gold.y]);sh(x,y+8,22);sprite(c,G.img.crown,x,y-bob-6,70)}
  const k=dead||G.state!=='play'?1:clamp(acc/step(),0,1),pts=body.map((q,i)=>{const a=P(prev[i]||q),b=P(q);return[lerp(a[0],b[0],k),lerp(a[1],b[1],k)]});
  // 体は細かく並べた節で描く
  const S=[];for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],n=3;for(let m=0;m<n;m++)S.push([lerp(a[0],b[0],m/n),lerp(a[1],b[1],m/n)])}S.push(pts[pts.length-1]);
  const sk=SK[store.get('snake:skin',0)%4],L=S.length,z=i=>i>L-7?.52+.48*(L-1-i)/7:1;for(let i=L-1;i>=1;i--)sh(S[i][0],S[i][1],23*z(i));
  for(let i=L-1;i>=2;i--){const d=Math.atan2(S[i-1][1]-S[i][1],S[i-1][0]-S[i][0]);sprite(c,G.img[sk+'seg'],S[i][0],S[i][1],63*z(i),63*z(i),0)}
  const ta=Math.atan2(DIR[dir][1],DIR[dir][0])+Math.PI/2;let da=ta-ang;da=Math.atan2(Math.sin(da),Math.cos(da));ang+=da*.3;const[hx,hy]=S[0];sh(hx,hy,30);c.globalAlpha=dead?.75:1;sprite(c,G.img[sk+'head'],hx,hy,120,120,ang);c.globalAlpha=1}});
