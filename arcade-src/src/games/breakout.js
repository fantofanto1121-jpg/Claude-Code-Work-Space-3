// つみきブレイク: ブロック崩し
import {boot,rnd,irnd,pick,clamp,sprite,sfx,vibrate,text,TAU} from '../core.js';
const COLS=['red','orange','yellow','green','blue','pink'];
const images=Object.fromEntries([...COLS,'grey'].map(c=>[c,`img/tile_${c}.png`]));Object.assign(images,{paddle:'img/paddle.png',ball:'img/ball.png',fire:'img/fire.png'});
const SHAPES=[(r,c)=>r<5,(r,c)=>r<7&&Math.abs(c-3.5)<=r*.6+.6,(r,c)=>r<8&&(r+c)%2===0,(r,c)=>Math.abs(c-3.5)+Math.abs(r-4)<=4.6,(r,c)=>r<8&&c%3!==2,(r,c)=>r<9&&(r===0||r===8||c===0||c===7||(r>2&&r<6&&c>1&&c<6)),(r,c)=>r<8&&c>=Math.abs(r-3.5)-.6&&c<=7.6-Math.abs(r-3.5),(r,c)=>r<9&&r%2===0];
const PW={wide:['広','#3b82c4'],multi:['増','#3f9e5c'],slow:['遅','#8a63c9'],fire:['貫','#e8553d'],life:['命','#d9457a']};
let pad,balls,bricks,drops,level,lives,combo,wide,fire,wait,px;
const PY=G=>G.H-190;
function build(){bricks=[];const s=SHAPES[(level-1)%SHAPES.length];for(let r=0;r<10;r++)for(let c=0;c<8;c++)if(s(r,c)){const hard=level>1&&(r+c*3+level)%7===0,steel=level>3&&r===4&&(c===1||c===6);bricks.push({x:20+c*85,y:190+r*44,w:82,h:40,hp:steel?3:hard?2:1,col:COLS[(r+level)%6],hit:0})}}
const speed=()=>620+Math.min(level,12)*28;
function newBall(){balls=[{x:pad.x,y:0,vx:0,vy:0,stuck:true,trail:[]}];wait=true}
function launch(){if(!wait)return;wait=false;for(const b of balls)if(b.stuck){b.stuck=false;const a=rnd(-.45,.45);b.vx=Math.sin(a)*speed();b.vy=-Math.cos(a)*speed();sfx('pong')}}
function power(G,k){sfx('level_up',1.2,.7);if(k==='wide')wide=12;if(k==='fire')fire=7;if(k==='life')lives++;if(k==='slow')balls.forEach(b=>{b.vx*=.75;b.vy*=.75});if(k==='multi'){const add=[];for(const b of balls.slice(0,4))for(const a of[-.5,.5]){const c=Math.cos(a),s=Math.sin(a);add.push({x:b.x,y:b.y,vx:b.vx*c-b.vy*s,vy:b.vx*s+b.vy*c,stuck:false,trail:[]})}balls.push(...add)}}
export default boot({id:'breakout',name:'つみきブレイク',lead:'ボールを返して、つみきを全部くずす',how:'指を左右に動かしてバーを操作し、離すとボールが飛びます。落ちてくる道具を取ると有利になります',unit:'点',images,
reset(G){pad={x:360,w:170};level=1;lives=3;combo=0;wide=0;fire=0;drops=[];build();newBall()},
down(G,q){px=q.x},move(G,q){pad.x=clamp(pad.x+(q.x-px)*1.5,pad.w/2+8,712-pad.w/2);px=q.x},up(){launch()},
key(G,c,d){if(d&&(c==='Space'||c==='ArrowUp'))launch()},
update(G,dt,playing){if(!playing)return;const k=(G.keys.ArrowRight||G.keys.KeyD?1:0)-(G.keys.ArrowLeft||G.keys.KeyA?1:0);
  wide-=dt;fire-=dt;pad.w+=((wide>0?260:170)-pad.w)*Math.min(1,dt*10);pad.x=clamp(pad.x+k*900*dt,pad.w/2+8,712-pad.w/2);const py=PY(G);
  for(const b of balls){if(b.stuck){b.x=pad.x;b.y=py-30;continue}b.trail.push([b.x,b.y]);if(b.trail.length>7)b.trail.shift();
    const steps=3;for(let s=0;s<steps;s++){const h=dt/steps;b.x+=b.vx*h;b.y+=b.vy*h;const R=14;
      if(b.x<R){b.x=R;b.vx=Math.abs(b.vx);sfx('tap',1.3,.3)}if(b.x>720-R){b.x=720-R;b.vx=-Math.abs(b.vx);sfx('tap',1.3,.3)}if(b.y<110+R){b.y=110+R;b.vy=Math.abs(b.vy)}
      if(b.vy>0&&b.y+R>py-18&&b.y-R<py+10&&Math.abs(b.x-pad.x)<pad.w/2+R){const a=clamp((b.x-pad.x)/(pad.w/2),-1,1)*1.05,v=Math.max(speed(),Math.hypot(b.vx,b.vy));b.vx=Math.sin(a)*v;b.vy=-Math.cos(a)*v;b.y=py-18-R;combo=0;sfx('pong')}
      for(const t of bricks){if(t.hp<=0)continue;const nx=clamp(b.x,t.x,t.x+t.w),ny=clamp(b.y,t.y,t.y+t.h);if((b.x-nx)**2+(b.y-ny)**2>R*R)continue;
        t.hp-=fire>0?3:1;t.hit=.15;if(!(fire>0)){const ox=R-Math.abs(b.x-nx),oy=R-Math.abs(b.y-ny);if(b.x<t.x||b.x>t.x+t.w){if(b.y>=t.y&&b.y<=t.y+t.h||ox<oy){b.vx=b.x<t.x?-Math.abs(b.vx):Math.abs(b.vx)}else b.vy*=-1}else b.vy=b.y<t.y+t.h/2?-Math.abs(b.vy):Math.abs(b.vy)}
        if(t.hp<=0){combo++;G.setScore(G.score+10*Math.min(combo,10));sfx('cup',1+Math.min(combo,12)*.05,.6);G.fx.burst(t.x+t.w/2,t.y+t.h/2,{red:'#d24b4b',orange:'#f28c28',yellow:'#f2b705',green:'#6fb52e',blue:'#1ea7e1',pink:'#e56ba6'}[t.col],10);if(combo>2&&combo%3===0)G.fx.pop(t.x+40,t.y,combo+'連続','#fff',34);
          if(Math.random()<.13){const k=pick(['wide','multi','slow','fire','wide','multi','life'].filter(k=>k!=='life'||Math.random()<.4)||['wide']);drops.push({x:t.x+t.w/2,y:t.y,k})}}else sfx('hit',1.4,.4);
        if(!(fire>0))break}}
    const v=Math.hypot(b.vx,b.vy);if(Math.abs(b.vy)<v*.22){b.vy=(b.vy<0?-1:1)*v*.3;b.vx=Math.sign(b.vx)*v*.954}}
  bricks=bricks.filter(t=>t.hp>0);for(const t of bricks)t.hit-=dt;
  balls=balls.filter(b=>b.y<G.H+30);
  for(const d of drops){d.y+=300*dt;if(Math.abs(d.y-py)<34&&Math.abs(d.x-pad.x)<pad.w/2+30){d.got=true;power(G,d.k)}}drops=drops.filter(d=>!d.got&&d.y<G.H+30);
  if(!balls.length){lives--;combo=0;wide=fire=0;drops=[];sfx('hurt');vibrate(120);G.shake=12;if(lives<=0){G.over({stats:[['ステージ',level],['残りのつみき',bricks.length]]});balls=[]}else newBall()}
  if(!bricks.length){G.setScore(G.score+500*level);level++;G.fx.pop(360,G.H*.5,'ステージクリア','#f2b705',60);sfx('fanfare');drops=[];wide=fire=0;build();newBall()}
  G.sub(`ステージ ${level}　残り ${Math.max(0,lives)}`)},
draw(G,c){const g=c.createLinearGradient(0,0,0,G.H);const [a,b]=[['#8fd3f4','#d7f0fb'],['#ffd59e','#fff0d6'],['#b8e0a0','#e6f5d8'],['#c9b8ee','#ece6fb']][(level-1)%4];g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,720,G.H);
  c.fillStyle='rgba(255,255,255,.3)';for(let y=0;y<G.H;y+=80)for(let x=(y/80%2)*40;x<760;x+=80){c.beginPath();c.arc(x,y,12,0,TAU);c.fill()}
  c.fillStyle='rgba(34,44,69,.14)';for(const t of bricks)c.fillRect(t.x+3,t.y+7,t.w,t.h);
  for(const t of bricks){const img=G.img[t.hp===3?'grey':t.col],o=t.hit>0?3:0;c.drawImage(img,t.x-o,t.y-o,t.w+o*2,t.h+o*2);if(t.hp===2){c.strokeStyle='#fff';c.lineWidth=5;c.strokeRect(t.x+9,t.y+9,t.w-18,t.h-18)}}
  for(const d of drops){const [ch,col]=PW[d.k];c.fillStyle='#fdf8ec';c.beginPath();c.arc(d.x,d.y,30,0,TAU);c.fill();c.fillStyle=col;c.beginPath();c.arc(d.x,d.y,24,0,TAU);c.fill();text(c,ch,d.x,d.y+1,26,{stroke:null,font:'Seed'})}
  const py=PY(G);c.fillStyle='rgba(34,44,69,.18)';c.beginPath();c.ellipse(pad.x,py+34,pad.w*.48,10,0,0,TAU);c.fill();c.drawImage(G.img.paddle,pad.x-pad.w/2,py-20,pad.w,44);
  for(const b of balls){b.trail.forEach(([x,y],i)=>{c.globalAlpha=i/22;c.fillStyle=fire>0?'#e8553d':'#fff';c.beginPath();c.arc(x,y,4+i,0,TAU);c.fill()});c.globalAlpha=1;sprite(c,G.img[fire>0?'fire':'ball'],b.x,b.y,32,32)}
  if(wait)text(c,'画面から指を離すと発射',360,py-110,30,{font:'Seed'})}});
