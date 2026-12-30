// ぱたぱた飛行: タップで上がる
import {boot,rnd,clamp,sprite,sfx,vibrate,store} from '../core.js';
const COL=['red','blue','silver','black'],I={star:'star'};for(const c of COL)for(const f of[0,1])I[c+f]=c+f;for(let t=0;t<3;t++)for(const k of['bg','gr','up','dn'])I[k+t]=k+t;
const X=200;let p,walls,puffs,scroll,passed,stars,spawn;
const floor=G=>G.H-110,th=()=>Math.floor(passed/10)%3,color=()=>COL[store.get('flappy:plane',0)%4];
function flap(G){p.vy=-620;sfx('jump',1.15,.35);G.fx.spark(X-74,p.y+4,7,300,'#ff9a3a')}
export default boot({id:'flappy',name:'CANYON RACER',lead:'岩柱のすき間を、最高速で抜けろ',how:'画面をタップすると上がります。岩と地面にぶつからないように飛んで、メダルを集めます',unit:'点',idleAnim:true,always:true,images:Object.fromEntries(Object.entries(I).map(([k,v])=>[k,`img/${v}.webp`])),
homeExtra:()=>'<button data-a="plane">機体を変える</button>',action(G,a){if(a==='plane')store.set('flappy:plane',(store.get('flappy:plane',0)+1)%4)},
reset(G){p={y:G.H*.45,vy:0,rot:0,dead:false};walls=[];puffs=[];scroll=0;passed=0;stars=0;spawn=.6},
down(G){if(!p.dead)flap(G)},key(G,c,d){if(d&&(c==='Space'||c==='ArrowUp')&&!p.dead)flap(G)},
update(G,dt,playing){const sp=270+Math.min(passed,40)*3.5,H=floor(G);
  if(!p.dead)scroll+=sp*dt;puffs.push([X-66,p.y+2]);for(const q of puffs)q[0]-=sp*dt;while(puffs.length&&puffs[0][0]<-20)puffs.shift();
  if(!playing&&G.state!=='over'){p.y=G.H*.47+Math.sin(G.t*3)*16;return}
  p.vy=Math.min(900,p.vy+1900*dt);p.y+=p.vy*dt;p.rot=clamp(p.vy/1500,-.35,p.dead?1.4:.55);
  if(p.y<30){p.y=30;p.vy=0}
  if(p.y>H-30){p.y=H-30;if(!p.dead){die()}p.vy=0}
  if(!p.dead){spawn-=dt;if(spawn<=0){const gap=clamp(410-passed*4,300,410),top=rnd(120,H-gap-130);walls.push({x:820,top,gap,star:Math.random()<.65,done:false,move:passed>=15&&Math.random()<.35?rnd(0,6):-1});spawn=clamp(1.75-passed*.008,1.42,1.75)}
    for(const w of walls){w.x-=sp*dt;let off=w.move>=0?Math.sin(G.t*1.8+w.move)*55:0;w.cy=clamp(w.top+off,80,H-w.gap-80);
      const r=28;for(const dy of[-r*.6,r*.6]){if(!p.dead&&Math.abs(w.x-X)<108&&(p.y+dy<w.cy||p.y+dy>w.cy+w.gap)){die();p.vy=-300}}
      if(w.star&&Math.hypot(w.x-X,w.cy+w.gap/2-p.y)<66){w.star=false;stars++;sfx('gem',1,.5);G.fx.pop(X,p.y-60,'+3','#ffd15a',50);G.fx.spark(X+20,p.y,20,600,'#ffd15a');G.fx.ring(X,p.y,90,'#ffd15a');G.setScore(G.score+3)}
      if(!w.done&&w.x<X){w.done=true;passed++;G.setScore(G.score+1);sfx('coin',1,.45);if(passed%10===0)G.fx.pop(360,G.H*.3,'景色が変わった','#fff',42)}}
    walls=walls.filter(w=>w.x>-120);G.sub(`メダル ${stars}`)}
  function die(){if(p.dead)return;p.dead=true;G.shake=16;sfx('impact');vibrate(150);G.fx.spark(X,p.y,70,1300,'#ff8a2a');G.fx.glow(X,p.y,280,'255,120,40',.5);G.fx.ring(X,p.y,220,'#ffb060',.5);G.fx.burst(X,p.y,'#3a3f48',14,620,24);G.over({stats:[['通過した岩',passed],['メダル',stars]],delay:900})}},
draw(G,c){const t=th(),H=floor(G);
  const loop=(img,f,y,h)=>{const w=img.width*h/img.height,o=(scroll*f)%(w*2);for(let k=0,x=-o;x<720;x+=w-1,k++)if(x>-w){c.save();c.translate(x,y);if(k%2){c.translate(w,0);c.scale(-1,1)}c.drawImage(img,0,0,w,h);c.restore()}};
  loop(G.img['bg'+t],.14,0,G.H);
  const up=G.img['up'+t],dn=G.img['dn'+t],W=178,PH=W*7.2/1.7;
  for(const w of walls){const y=w.cy??w.top,b=y+w.gap;c.drawImage(dn,w.x-W/2,y-PH*2+PH*.1,W,PH);c.drawImage(dn,w.x-W/2,y-PH+PH*.032,W,PH);c.drawImage(up,w.x-W/2,b+PH*.86,W,PH);c.drawImage(up,w.x-W/2,b-PH*.022,W,PH);
    if(w.star){const sy=y+w.gap/2,g=c.createRadialGradient(w.x,sy,5,w.x,sy,70);g.addColorStop(0,'rgba(255,200,80,.6)');g.addColorStop(1,'rgba(255,180,60,0)');c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(w.x-70,sy-70,140,140);c.globalCompositeOperation='source-over';sprite(c,G.img.star,w.x,sy,Math.abs(Math.cos(G.t*3))*58+8,64)}}
  loop(G.img['gr'+t],1,H-26,G.H-H+40);
  if(puffs.length>2){for(const[o,lw,a]of[[-3,5,.5],[5,3,.35]]){c.strokeStyle=`rgba(255,255,255,${a})`;c.lineWidth=lw;c.lineCap='round';c.beginPath();puffs.forEach(([x,y],i)=>i?c.lineTo(x,y+o):c.moveTo(x,y+o));c.stroke()}}
  c.strokeStyle='rgba(255,255,255,.22)';c.lineWidth=2;c.beginPath();for(let i=0;i<9;i++){const y=(i*157)%H,x=740-(scroll*2.4+i*263)%1000;c.moveTo(x,y);c.lineTo(x+110,y)}c.stroke();
  if(!p.dead||p.y<H-34)sprite(c,G.img[color()+(p.dead?0:1)],X,p.y,196,105,p.rot);else sprite(c,G.img[color()+0],X,p.y,196,105,p.rot);
  if(p.dead&&Math.random()<.5)G.fx.glow(X-20,p.y-10,rnd(40,90),'255,110,30',.4)}});
