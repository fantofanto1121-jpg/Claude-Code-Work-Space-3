// ぱたぱた飛行: タップで上がる
import {boot,rnd,clamp,pick,sprite,sfx,vibrate,store} from '../core.js';
const I={bg:'bg.png',dirt:'groundGrass.png',ice:'groundIce.png',snow:'groundSnow.png',rg:'rockGrass.png',rgd:'rockGrassDown.png',ri:'rockIce.png',rid:'rockIceDown.png',rs:'rockSnow.png',rsd:'rockSnowDown.png',star:'starGold.png',puff:'puffLarge.png'};
const COL=['Red','Blue','Green','Yellow'];for(const c of COL)for(let i=1;i<4;i++)I[c+i]=`plane${c}${i}.png`;
const THEME=[['rg','rgd','dirt',null],['rs','rsd','snow','rgba(255,170,110,.28)'],['ri','rid','ice','rgba(30,50,110,.34)']];
const X=200;let p,walls,puffs,scroll,passed,stars,spawn;
const floor=G=>G.H-110,th=()=>THEME[Math.floor(passed/10)%3],color=()=>COL[store.get('flappy:plane',0)%4];
function flap(){p.vy=-620;sfx('jump',1.15,.35);for(let i=0;i<2;i++)puffs.push({x:X-70,y:p.y+rnd(-10,20),t:0})}
function hitTri(w,y,down,len){const dy=down?y:len-y;if(dy<0||dy>len)return false;const half=80*(1-dy/len)*.86;return Math.abs(X-w)<half+34}
export default boot({id:'flappy',name:'ぱたぱた飛行',lead:'タップで上がって岩の間を飛ぶ',how:'画面をタップすると上がります。岩と地面にぶつからないように飛んで、星を集めます',unit:'点',idleAnim:true,always:true,images:Object.fromEntries(Object.entries(I).map(([k,v])=>[k,'img/'+v])),
homeExtra:()=>'<button data-a="plane">飛行機の色を変える</button>',action(G,a){if(a==='plane')store.set('flappy:plane',(store.get('flappy:plane',0)+1)%4)},
reset(G){p={y:G.H*.45,vy:0,rot:0,dead:false};walls=[];puffs=[];scroll=0;passed=0;stars=0;spawn=.6},
down(G){if(!p.dead)flap()},key(G,c,d){if(d&&(c==='Space'||c==='ArrowUp')&&!p.dead)flap()},
update(G,dt,playing){const sp=270+Math.min(passed,40)*3.5,H=floor(G);
  if(!p.dead)scroll+=sp*dt;for(let i=puffs.length;i--;){const q=puffs[i];q.t+=dt;q.x-=sp*dt*.6;if(q.t>.5)puffs.splice(i,1)}
  if(!playing&&G.state!=='over'){p.y=G.H*.47+Math.sin(G.t*3)*16;return}
  p.vy=Math.min(900,p.vy+1900*dt);p.y+=p.vy*dt;p.rot=clamp(p.vy/1500,-.35,p.dead?1.4:.55);
  if(p.y<30){p.y=30;p.vy=0}
  if(p.y>H-30){p.y=H-30;if(!p.dead){die()}p.vy=0}
  if(!p.dead){spawn-=dt;if(spawn<=0){const gap=clamp(360-passed*4,265,360),top=rnd(120,H-gap-130);walls.push({x:820,top,gap,star:Math.random()<.65,done:false,move:passed>=15&&Math.random()<.35?rnd(0,6):-1});spawn=clamp(1.75-passed*.008,1.42,1.75)}
    for(const w of walls){w.x-=sp*dt;let off=w.move>=0?Math.sin(G.t*1.8+w.move)*55:0;w.cy=clamp(w.top+off,80,H-w.gap-80);
      const r=28;for(const dy of[-r*.6,r*.6]){if(hitTri(w.x,p.y+dy,true,w.cy)||hitTri(w.x,p.y+dy-(w.cy+w.gap),false,H-w.cy-w.gap)){die();p.vy=-300}}
      if(w.star&&Math.hypot(w.x-X,w.cy+w.gap/2-p.y)<66){w.star=false;stars++;sfx('gem',1,.5);G.fx.pop(X,p.y-50,'+3','#f2b705');G.setScore(G.score+3)}
      if(!w.done&&w.x<X){w.done=true;passed++;G.setScore(G.score+1);sfx('coin',1,.45);if(passed%10===0)G.fx.pop(360,G.H*.3,'景色が変わった','#fff',42)}}
    walls=walls.filter(w=>w.x>-120);G.sub(`星 ${stars}`)}
  function die(){if(p.dead)return;p.dead=true;G.shake=16;sfx('impact');vibrate(150);G.fx.burst(X,p.y,'#fdf8ec',18);G.over({stats:[['通過した岩',passed],['星',stars]],delay:900})}},
draw(G,c){const [up,dn,gr,tint]=th(),H=floor(G),bg=G.img.bg,bw=bg.width*G.H/bg.height;
  for(let x=-(scroll*.18%bw);x<720;x+=bw-1)c.drawImage(bg,x,0,bw,G.H);if(tint){c.fillStyle=tint;c.fillRect(0,0,720,G.H)}
  for(const w of walls){const y=w.cy??w.top;c.drawImage(G.img[dn],w.x-80,-4,160,y+4);c.drawImage(G.img[up],w.x-80,y+w.gap,160,H-y-w.gap+40);if(w.star)sprite(c,G.img.star,w.x,y+w.gap/2,62+Math.sin(G.t*6)*5,60+Math.sin(G.t*6)*5,Math.sin(G.t*3)*.2)}
  const g=G.img[gr],gw=808*1.5;for(let x=-(scroll%gw);x<720;x+=gw-2)c.drawImage(g,x,H-10,gw,G.H-H+10);
  for(const q of puffs){c.globalAlpha=1-q.t*2;sprite(c,G.img.puff,q.x,q.y,34+q.t*30)}c.globalAlpha=1;
  sprite(c,G.img[color()+(1+(Math.floor(G.t*14)%3))],X,p.y,132,110,p.rot)}});
