// ぴょんぴょん登れ: 足場を跳んで上へ
import {boot,rnd,irnd,pick,clamp,sprite,sfx,vibrate,text} from '../core.js';
const names={bg1:'bg_layer1',bg2:'bg_layer2',bg3:'bg_layer3',bg4:'bg_layer4',stand:'bunny1_stand',jump:'bunny1_jump',ready:'bunny1_ready',hurt:'bunny1_hurt',spring:'spring',carrot:'carrot',carrotg:'carrot_gold',pack:'jetpack',item:'powerup_jetpack',fly1:'wingMan1',fly2:'wingMan2',fly3:'wingMan3',sp1:'spikeMan_walk1',sp2:'spikeMan_walk2',flame:'flame',cloud:'cloud'};
const KIND=['grass','sand','wood','snow','cake'];for(const k of KIND)for(const s of['','_small','_broken','_small_broken'])names[k+s]=`ground_${k}${s}`;
const SKY=['#aee4fb','#fbdcae','#bfe3b4','#b9c8f2','#f6c3da'];
let p,plats,enemies,cam,top,carrots,best,dirX,height;
const zone=h=>Math.floor(h/6000)%5;
function add(y){const h=Math.max(0,-y),d=Math.min(1,h/30000),k=KIND[zone(h)],small=Math.random()<.25+d*.6;const q={x:rnd(100,620),y,w:small?130:200,k,small,vx:0,broken:false,fall:0};
  if(h>2500&&Math.random()<.12+d*.22)q.vx=rnd(90,170)*(Math.random()<.5?-1:1);
  const r=Math.random();if(r<.06)q.spring=true;else if(r<.22)q.carrot=Math.random()<.08?2:1;else if(r<.235&&h>2000)q.pack=true;else if(h>4000&&r<.29&&!small&&!q.vx)q.spike=true;
  plats.push(q);
  if(h>1500&&Math.random()<.14+d*.2)plats.push({x:rnd(100,620),y:y-rnd(60,110),w:small?130:190,k,small,vx:0,broken:true,fall:0});
  if(h>6000&&Math.random()<.04+d*.08)enemies.push({x:rnd(80,640),y:y-150,vx:rnd(80,170),dead:0})}
function end(G){if(p.dead)return;p.dead=true;p.vy=-500;sfx('hurt');vibrate(150);G.shake=12;G.over({stats:[['高さ',Math.floor(height/100)+'m'],['にんじん',carrots]],delay:900})}
export default boot({id:'jumper',name:'ぴょんぴょん登れ',lead:'足場を跳んで、どこまでも上へ',how:'指を左右に動かしてうさぎを操作します。矢印キーでも動きます。割れる足場とトゲに注意',unit:'点',always:true,idleAnim:true,images:Object.fromEntries(Object.entries(names).map(([k,v])=>[k,`img/${v}.png`])),
reset(G){plats=[{x:360,y:G.H-160,w:260,k:'grass',small:false,vx:0,fall:0}];enemies=[];cam=0;top=G.H-160;carrots=0;height=0;p={x:360,y:G.H-160,vx:0,vy:0,tx:360,land:0,pack:0,dead:false,face:1};for(let i=0;i<9;i++){top-=rnd(130,170);add(top)}},
down(G,q){dirX=q.x},move(G,q){p.tx=clamp(p.tx+(q.x-dirX)*1.7,p.x-260,p.x+260);dirX=q.x},
update(G,dt,playing){
  if(!playing&&G.state!=='over'){p.vy+=2400*dt;p.y+=p.vy*dt;if(p.y>G.H-160){p.y=G.H-160;p.vy=-900;p.land=.12}p.land-=dt;return}
  if(!p.dead){const k=(G.keys.ArrowRight||G.keys.KeyD?1:0)-(G.keys.ArrowLeft||G.keys.KeyA?1:0);if(k)p.tx=p.x+k*90;const dx=p.tx-p.x,v=clamp(dx*14,-900,900);if(Math.abs(v)>40)p.face=v>0?1:-1;p.x+=v*dt;
    if(p.x<-20){p.x+=760;p.tx+=760}else if(p.x>740){p.x-=760;p.tx-=760}}
  const py=p.y;if(p.pack>0){p.pack-=dt;p.vy=-1700;if(Math.random()<.6)G.fx.burst(p.x,p.y+20-cam,'#f2b705',1,160,16)}else p.vy=Math.min(1500,p.vy+2400*dt);p.y+=p.vy*dt;p.land-=dt;
  for(const q of plats){if(q.vx){q.x+=q.vx*dt;if(q.x<80||q.x>640){q.vx*=-1;q.x=clamp(q.x,80,640)}}if(q.fall){q.fall+=2400*dt;q.y+=q.fall*dt}
    if(p.dead)continue;
    if(q.spike&&Math.abs(p.x-q.x)<55&&p.y>q.y-90&&p.y<q.y-10&&!(p.pack>0)){end(G);continue}
    if(p.vy>0&&!q.fall&&py<=q.y+4&&p.y>=q.y&&Math.abs(p.x-q.x)<q.w/2+28){
      if(q.broken){q.fall=1;sfx('impact',1.4,.4);continue}
      p.y=q.y;p.land=.12;if(q.spring){p.vy=-2100;q.used=.3;sfx('boss',2,.5)}else{p.vy=-1180;sfx('jump',rnd(.95,1.05),.45)}G.fx.burst(p.x,q.y-cam,'#fdf8ec',5,180,9)}
    if(q.carrot&&Math.hypot(p.x-q.x,(p.y-60)-(q.y-55))<75){const g=q.carrot===2;q.carrot=0;carrots+=g?5:1;sfx('coin',g?.8:1.1);G.fx.pop(q.x,q.y-cam-80,g?'+250':'+50','#f28c28')}
    if(q.pack&&Math.hypot(p.x-q.x,(p.y-60)-(q.y-50))<75){q.pack=false;p.pack=2.2;sfx('level_up')}
    if(q.used>0)q.used-=dt}
  for(const e of enemies){if(e.dead){e.dead+=dt;e.y+=600*e.dead*dt*3;continue}e.x+=e.vx*dt;if(e.x<60||e.x>660)e.vx*=-1;
    if(!p.dead&&Math.hypot(p.x-e.x,(p.y-60)-e.y)<78){if(p.pack>0||(p.vy>0&&p.y-60<e.y)){e.dead=.01;if(!(p.pack>0))p.vy=-1300;sfx('kill');G.fx.burst(e.x,e.y-cam,'#f2b705')}else end(G)}}
  if(!p.dead){cam=Math.min(cam,p.y-G.H*.48);height=Math.max(height,G.H-160-p.y);
    while(top>cam-200){top-=rnd(130,170)+Math.min(1,height/30000)*rnd(20,90);add(top)}
    plats=plats.filter(q=>q.y<cam+G.H+100);enemies=enemies.filter(e=>e.y<cam+G.H+100);
    G.setScore(height/10+carrots*50);G.sub(`にんじん ${carrots}`);if(p.y>cam+G.H+120)end(G)}},
draw(G,c){const z=zone(height);c.fillStyle=SKY[z];c.fillRect(0,0,720,G.H);
  for(const [k,f,a] of [['bg2',.08,.75],['bg3',.15,.7],['bg4',.25,.6]]){const s=G.H/1.05,off=(-cam*f)%(s*2.2);c.globalAlpha=a;c.drawImage(G.img[k],-(s-720)/2,off,s,s);c.drawImage(G.img[k],-(s-720)/2,off-s*2.2,s,s)}c.globalAlpha=1;
  c.save();c.translate(0,-cam-(G.state==='home'?G.H*.29:0));
  for(const q of plats){const key=q.k+(q.small?'_small':'')+(q.broken?'_broken':''),img=G.img[key],h=q.w*img.height/img.width;c.drawImage(img,q.x-q.w/2,q.y-12,q.w,h);
    if(q.spring)sprite(c,G.img.spring,q.x,q.y-(q.used>0?34:22),90);
    if(q.carrot)sprite(c,G.img[q.carrot===2?'carrotg':'carrot'],q.x,q.y-55+Math.sin(G.t*4+q.x)*5,66);
    if(q.pack)sprite(c,G.img.item,q.x,q.y-50,72);
    if(q.spike)sprite(c,G.img[Math.floor(G.t*5)%2?'sp1':'sp2'],q.x,q.y-58,84)}
  for(const e of enemies)sprite(c,G.img['fly'+(1+Math.floor(G.t*10)%3)],e.x,e.y,130,85,e.dead*5);
  const img=G.img[p.dead?'hurt':p.land>0?'ready':p.vy<0?'jump':'stand'],w=img.width*.72,h=img.height*.72;
  if(p.pack>0){sprite(c,G.img.pack,p.x,p.y-52,104);sprite(c,G.img.flame,p.x,p.y+22+rnd(-5,5),44)}
  sprite(c,img,p.x,p.y-h/2+6,w,h,0,p.face<0);
  c.restore()}});
