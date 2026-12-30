// ドーナツ工房: クリッカーと放置
import {boot,rnd,pick,clamp,sfx,sprite,store,TAU} from '../core.js';
const images={bg:'img/bg.webp',gold:'img/gold.webp'};for(let i=0;i<9;i++)images['d'+i]=`img/d${i}.webp`;
const UP=[['手ごね台','1回で作れる数が増える',20,0],['見習い職人','少しずつ自動で作る',60,.8],['オーブン','こんがり焼き上げる',450,6],['トッピング係','仕上げが速くなる',3200,35],['ドーナツ屋台','外でも売り歩く',22000,180],['専門店','行列ができる',160000,950],['製造工場','昼も夜も動く',1300000,5500],['ドーナツ列車','全国に届ける',12000000,32000]];
let S,pop,golden,gt,boost,list,saveT,cloudT=45,crumbs;
const fresh=()=>({d:0,total:0,n:UP.map(()=>0),at:Date.now()});
const cost=i=>Math.ceil(UP[i][2]*Math.pow(1.15,S.n[i]));
const mile=n=>Math.pow(2,[10,25,50,100,150,200].filter(m=>n>=m).length);
const rate=()=>UP.reduce((a,u,i)=>a+(i?u[3]*S.n[i]*mile(S.n[i]):0),0)*(boost>0?5:1);
const tapv=()=>(1+S.n[0])*mile(S.n[0])+rate()*.03;
export const fmt=v=>{v=Math.floor(v);if(v<1e4)return v.toLocaleString();const u=['万','億','兆','京'];let i=-1;while(v>=1e4&&i<3){v/=1e4;i++}return(v<100?Math.floor(v*100)/100:v<1000?Math.floor(v*10)/10:Math.floor(v))+u[i]};
const stage=()=>Math.min(8,Math.floor(Math.log10(Math.max(1,S.total/100))+1e-9));
const save=()=>{if(S){S.at=Date.now();store.set('idle:save',S)}};
function gain(G,v){S.d+=v;S.total+=v}
function hud(G){G.setScore(Math.min(S.total,9e15))}
function render(G){if(!list)return;list.querySelector('.cnt b').textContent=fmt(S.d);list.querySelector('.cnt span').textContent=`毎秒 ${fmt(rate())}個${boost>0?'(5倍)':''}`;
  list.querySelectorAll('[data-u]').forEach(b=>{const i=+b.dataset.u,u=UP[i],c=cost(i),locked=i>1&&!S.n[i]&&S.total<u[2]*.3;b.hidden=locked;b.disabled=S.d<c;b.querySelector('em').textContent=S.n[i];b.querySelector('strong').textContent=fmt(c);const nx=[10,25,50,100,150,200].find(m=>S.n[i]<m);b.querySelector('small').textContent=nx&&S.n[i]?`${u[1]}　あと${nx-S.n[i]}で2倍`:u[1]})}
function shop(G){list?.remove();list=document.createElement('div');list.id='shop';list.innerHTML=`<div class="cnt"><b></b><span></span></div><ul>${UP.map((u,i)=>`<li><button data-u="${i}"><img src="img/u${i}.webp" alt=""><span><i>${u[0]}<em></em></i><small></small></span><strong></strong></button></li>`).join('')}</ul>`;
  list.addEventListener('click',e=>{const b=e.target.closest('[data-u]');if(!b||G.state!=='play')return;const i=+b.dataset.u,c=cost(i);if(S.d<c)return;S.d-=c;S.n[i]++;{const bg=[10,25,50,100].includes(S.n[i]);sfx(bg?'level_up':'ui',1,.8);if(bg){G.fx.spark(360,CY(G),50,1000);G.fx.pop(360,CY(G)-60,'生産2倍','#ffd48a',56)}}save();render(G)});G.app.append(list)}
function tap(G,x,y){const v=tapv();gain(G,v);pop=1;sfx('cup',rnd(1.1,1.4),.35);G.fx.pop(x+rnd(-30,30),y-50,'+'+fmt(v),'#fff',46);crumbs.push(...Array.from({length:3},()=>({x,y,vx:rnd(-260,260),vy:rnd(-420,-120),t:0,c:pick(['#e8b36b','#c98a4a','#f3d9a8','#8a5a30'])})))}
const K=G=>clamp((G.H*.46-130)/430,.55,1),CY=G=>G.H*.46-205*K(G),R=190;
export default boot({id:'idle',name:'DONUT WORKS',lead:'一つの生地から、巨大ブランドへ',how:'大きなドーナツをタップして作り、人手や設備を増やします。閉じている間も作り続けます(最大8時間)',unit:'個',format:v=>fmt(v),images,always:true,idleAnim:true,
cloud(G,c){const L=store.get('idle:save',null);if(c&&(!L||c.total>L.total)){store.set('idle:save',c);if(G.state==='home')G.home()}},
reset(G){const s=store.get('idle:save',null);S=Object.assign(fresh(),s||{});while(S.n.length<UP.length)S.n.push(0);pop=0;golden=null;gt=rnd(25,50);boost=0;saveT=0;crumbs=[];list?.remove();list=null},
down(G,q){if(golden&&Math.hypot(q.x-golden.x,q.y-golden.y)<80){golden=null;sfx('gem');if(Math.random()<.5){boost=20;G.fx.pop(360,CY(G),'20秒間 5倍','#f2b705',54)}else{const v=Math.max(50,rate()*90,S.d*.12);gain(G,v);G.fx.pop(360,CY(G),'ごほうび +'+fmt(v),'#f2b705',50)}return}
  if(Math.hypot(q.x-360,q.y-CY(G))<R*K(G)+40)tap(G,q.x,q.y)},
key(G,c,d){if(d&&c==='Space')tap(G,360,CY(G))},
pause(G,on){if(on){save();G.record(S)}if(list)list.style.visibility=on?'hidden':''},
abort(){save();list?.remove();list=null},
update(G,dt,playing){pop=Math.max(0,pop-dt*7);for(const p of crumbs){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=1400*dt}crumbs=crumbs.filter(p=>p.t<.8);if(!playing)return;
  if(!list){shop(G);const away=Math.min(8*3600,(Date.now()-S.at)/1000);if(away>60&&rate()>0){const v=rate()*away*.5;gain(G,v);G.fx.pop(360,CY(G)+150,`留守の間に +${fmt(v)}`,'#f2b705',40)}saveT=0}
  boost-=dt;gain(G,rate()*dt);gt-=dt;if(gt<0&&!golden){golden={x:rnd(100,620),y:rnd(170,CY(G)+120),t:9};gt=rnd(50,110)}if(golden){golden.t-=dt;if(golden.t<0)golden=null}
  saveT+=dt;if(saveT>5){saveT=0;save()}cloudT+=dt;if(cloudT>60){cloudT=0;G.record(S)}else if(S.total>G.best)store.set('best:idle',Math.floor(S.total));hud(G);render(G)},
draw(G,c){const cy=CY(G),k=K(G),s=(1-pop*.06+Math.sin(G.t*2)*.008)*k;c.fillStyle='#1b120d';c.fillRect(0,0,720,G.H);const bh=720*860/800*1.12;c.drawImage(G.img.bg,-43,Math.min(0,G.H*.475-bh),806,bh);
  if(boost>0){c.globalCompositeOperation='lighter';const g=c.createRadialGradient(360,cy,40,360,cy,420);g.addColorStop(0,'rgba(255,180,70,.6)');g.addColorStop(1,'rgba(255,140,40,0)');c.fillStyle=g;c.fillRect(0,0,720,G.H*.5);c.globalCompositeOperation='source-over'}
  c.fillStyle='rgba(20,8,2,.5)';c.beginPath();c.ellipse(368,cy+128*k,235*k,72*k,0,0,TAU);c.fill();
  const w=500*s;sprite(c,G.img['d'+stage()],360,cy+pop*8,w,w*2.3/2.6);
  for(const p of crumbs){c.globalAlpha=1-p.t/.8;c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,8,0,TAU);c.fill()}c.globalAlpha=1;
  if(golden){const b=Math.sin(G.t*5)*8,g=c.createRadialGradient(golden.x,golden.y+b,8,golden.x,golden.y+b,100);g.addColorStop(0,'rgba(255,210,90,.75)');g.addColorStop(1,'rgba(255,190,60,0)');c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(golden.x-100,golden.y+b-100,200,200);c.globalCompositeOperation='source-over';sprite(c,G.img.gold,golden.x,golden.y+b,124,110,Math.sin(G.t*3)*.2)}}});
