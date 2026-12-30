// ぴょんぴょん登れ: 足場を跳んで上へ
import {boot,rnd,irnd,clamp,sprite,sfx,vibrate} from '../core.js';
const names=['ready','jump','fall','hurt','fly','p-roof','p-girder','p-glass','p-pad','p-meteor','p-broken','spring','cell','cellg','hat','spike','bee0','bee1','bg0','bg1','bg2','bg3','bg4'],KIND=['roof','girder','glass','pad','meteor'];
let p,plats,enemies,cam,top,carrots,best,dirX,height;
const zone=h=>Math.min(4,Math.floor(h/6000));
function add(y){const h=Math.max(0,-y),d=Math.min(1,h/30000),k=KIND[zone(h)===4&&h>31000?irnd(2,4):zone(h)],small=Math.random()<.25+d*.6;const q={x:rnd(100,620),y,w:small?130:200,k,small,vx:0,broken:false,fall:0};
  if(h>2500&&Math.random()<.12+d*.22)q.vx=rnd(90,170)*(Math.random()<.5?-1:1);
  const r=Math.random();if(r<.06)q.spring=true;else if(r<.22)q.carrot=Math.random()<.08?2:1;else if(r<.235&&h>2000)q.pack=true;else if(h>4000&&r<.29&&!small&&!q.vx)q.spike=true;
  plats.push(q);
  if(h>1500&&Math.random()<.14+d*.2)plats.push({x:rnd(100,620),y:y-rnd(60,110),w:small?130:190,k,small,vx:0,broken:true,fall:0});
  if(h>6000&&Math.random()<.04+d*.08)enemies.push({x:rnd(80,640),y:y-150,vx:rnd(80,170),dead:0})}
function end(G){if(p.dead)return;p.dead=true;p.vy=-500;sfx('hurt');vibrate(150);G.shake=12;G.over({stats:[['高さ',Math.floor(height/100)+'m'],['エネルギー',carrots]],delay:900})}
export default boot({id:'jumper',name:'SKY CLIMB',lead:'摩天楼から、宇宙まで駆け上がれ',how:'指を左右に動かして操作します。矢印キーでも動きます。崩れる足場と機雷に注意',unit:'点',always:true,idleAnim:true,images:Object.fromEntries(names.map(k=>[k,`img/${k}.webp`])),
reset(G){plats=[{x:360,y:G.H-160,w:260,k:'roof',small:false,vx:0,fall:0}];enemies=[];cam=0;top=G.H-160;carrots=0;height=0;p={x:360,y:G.H-160,vx:0,vy:0,tx:360,land:0,pack:0,dead:false,face:1};for(let i=0;i<9;i++){top-=rnd(130,170);add(top)}},
down(G,q){dirX=q.x},move(G,q){p.tx=clamp(p.tx+(q.x-dirX)*1.7,p.x-260,p.x+260);dirX=q.x},
update(G,dt,playing){
  if(!playing&&G.state!=='over'){p.vy+=2400*dt;p.y+=p.vy*dt;if(p.y>G.H-160){p.y=G.H-160;p.vy=-900;p.land=.12}p.land-=dt;return}
  if(!p.dead){const k=(G.keys.ArrowRight||G.keys.KeyD?1:0)-(G.keys.ArrowLeft||G.keys.KeyA?1:0);if(k)p.tx=p.x+k*90;const dx=p.tx-p.x,v=clamp(dx*14,-900,900);if(Math.abs(v)>40)p.face=v>0?1:-1;p.x+=v*dt;
    if(p.x<-20){p.x+=760;p.tx+=760}else if(p.x>740){p.x-=760;p.tx-=760}}
  const py=p.y;if(p.pack>0){p.pack-=dt;p.vy=-1700;G.fx.spark(p.x+rnd(-14,14),p.y-40-cam,2,420,'#ffa03a');if(Math.random()<.5)G.fx.glow(p.x,p.y-10-cam,rnd(40,80),'255,140,50',.2)}else p.vy=Math.min(1500,p.vy+2400*dt);p.y+=p.vy*dt;p.land-=dt;
  for(const q of plats){if(q.vx){q.x+=q.vx*dt;if(q.x<80||q.x>640){q.vx*=-1;q.x=clamp(q.x,80,640)}}if(q.fall){q.fall+=2400*dt;q.y+=q.fall*dt}
    if(p.dead)continue;
    if(q.spike&&Math.abs(p.x-q.x)<55&&p.y>q.y-90&&p.y<q.y-10&&!(p.pack>0)){end(G);continue}
    if(p.vy>0&&!q.fall&&py<=q.y+4&&p.y>=q.y&&Math.abs(p.x-q.x)<q.w/2+28){
      if(q.broken){q.fall=1;sfx('impact',1.4,.4);G.fx.burst(q.x,q.y-cam,'#7d4a2c',8,300,16);continue}
      p.y=q.y;p.land=.12;if(q.spring){p.vy=-2100;q.used=.3;sfx('boss',2,.5)}else{p.vy=-1180;sfx('jump',rnd(.95,1.05),.45)}G.fx.spark(p.x,q.y-cam,q.spring?24:7,q.spring?800:360);if(q.spring)G.fx.ring(p.x,q.y-cam,120)}
    if(q.carrot&&Math.hypot(p.x-q.x,(p.y-60)-(q.y-55))<75){const g=q.carrot===2;q.carrot=0;carrots+=g?5:1;sfx('coin',g?.8:1.1);G.fx.pop(q.x,q.y-cam-90,g?'+250':'+50','#ffc04a',g?58:42);G.fx.spark(q.x,q.y-cam-55,16,520,'#ffb03a')}
    if(q.pack&&Math.hypot(p.x-q.x,(p.y-60)-(q.y-50))<75){q.pack=false;p.pack=2.2;sfx('level_up')}
    if(q.used>0)q.used-=dt}
  for(const e of enemies){if(e.dead){e.dead+=dt;e.y+=600*e.dead*dt*3;continue}e.x+=e.vx*dt;if(e.x<60||e.x>660)e.vx*=-1;
    if(!p.dead&&Math.hypot(p.x-e.x,(p.y-60)-e.y)<78){if(p.pack>0||(p.vy>0&&p.y-60<e.y)){e.dead=.01;if(!(p.pack>0))p.vy=-1300;sfx('kill');G.fx.spark(e.x,e.y-cam,40,1000);G.fx.glow(e.x,e.y-cam,170,'255,130,50',.3);G.fx.burst(e.x,e.y-cam,'#5b626e',9,480,18)}else end(G)}}
  if(!p.dead){cam=Math.min(cam,p.y-G.H*.48);height=Math.max(height,G.H-160-p.y);
    while(top>cam-200){top-=rnd(130,170)+Math.min(1,height/30000)*rnd(20,90);add(top)}
    plats=plats.filter(q=>q.y<cam+G.H+100);enemies=enemies.filter(e=>e.y<cam+G.H+100);
    G.setScore(height/10+carrots*50);G.sub(`${Math.floor(height/100)}m　エネルギー ${carrots}`);if(p.y>cam+G.H+120)end(G)}},
draw(G,c){const z=zone(height),f=clamp((height%6000-5200)/800,0,1),nx=Math.min(4,z+1),sp=1600-G.H,bg=(i,a)=>{const k=clamp((height-i*6000)/6000,0,1);c.globalAlpha=a;c.drawImage(G.img['bg'+i],0,-sp+sp*k,720,1600);c.globalAlpha=1};bg(z,1);if(f>0&&z<4)bg(nx,f);if(z===0){c.fillStyle=`rgba(26,14,44,${.5*(1-f)})`;c.fillRect(0,0,720,G.H)}
  c.save();c.translate(0,-cam);
  for(const q of plats){const img=G.img['p-'+(q.broken?'broken':q.k)],w=q.w*1.17,h=w*1.7/2.9;c.drawImage(img,q.x-w/2,q.y-h*.39,w,h);
    if(q.spring)sprite(c,G.img.spring,q.x,q.y-26,104,q.used>0?96:76);
    if(q.carrot||q.pack){const gy=q.y-58+Math.sin(G.t*4+q.x)*5,g=c.createRadialGradient(q.x,gy,4,q.x,gy,56);g.addColorStop(0,'rgba(255,170,60,.6)');g.addColorStop(1,'rgba(255,150,40,0)');c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(q.x-56,gy-56,112,112);c.globalCompositeOperation='source-over';sprite(c,G.img[q.pack?'hat':q.carrot===2?'cellg':'cell'],q.x,gy,q.pack?84:54)}
    if(q.spike)sprite(c,G.img.spike,q.x,q.y-44,98)}
  for(const e of enemies)sprite(c,G.img['bee'+(Math.floor(G.t*22)%2)],e.x,e.y,168,84,e.dead*5||clamp(e.vx/900,-.18,.18));
  const k=p.dead?'hurt':p.pack>0?'fly':p.land>0?'ready':p.vy<200?'jump':'fall',H=212,W=H*2/2.7;
  if(!p.dead&&(p.vy<-500||p.pack>0)){const n=p.pack>0?1:.55;c.globalCompositeOperation='lighter';for(const s of[-1,1]){const x=p.x-p.face*10+s*14,y=p.y-78,g=c.createRadialGradient(x,y+34*n,2,x,y+34*n,62*n);g.addColorStop(0,'rgba(255,220,150,.95)');g.addColorStop(.35,'rgba(255,140,40,.6)');g.addColorStop(1,'rgba(255,90,20,0)');c.fillStyle=g;c.beginPath();c.ellipse(x,y+44*n+rnd(-4,4),17*n+4,70*n,0,0,7);c.fill()}c.globalCompositeOperation='source-over'}
  sprite(c,G.img[k],p.x,p.y-H*.42+4,W,H,p.dead?G.t*3:0,p.face<0);
  c.restore()}});
