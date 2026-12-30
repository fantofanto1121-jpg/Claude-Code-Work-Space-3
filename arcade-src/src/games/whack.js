// もぐらぱにっく: もぐらたたき
import {boot,rnd,irnd,pick,clamp,sfx,vibrate,text,sprite,TAU} from '../core.js';
const images={rabbit:'img/rabbit.png',chick:'img/chick.png'};
let holes,time,spawnT,combo,best,hits,miss,hammer,ended;
const pos=(G,i)=>{const top=G.H*.38,gap=Math.min(290,(G.H-top-150)/2);return[132+(i%3)*228,top+Math.floor(i/3)*gap]};
function ell(c,x,y,rx,ry,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill()}
function mole(c,kind,x,y,dizzy,hp){const body=kind==='gold'?'#f2b705':'#9a6a47',belly=kind==='gold'?'#ffe08a':'#c99a74';
  c.fillStyle=body;c.beginPath();c.moveTo(x-68,y+90);c.lineTo(x-68,y-20);c.bezierCurveTo(x-68,y-115,x+68,y-115,x+68,y-20);c.lineTo(x+68,y+90);c.fill();
  ell(c,x,y+50,48,58,belly);
  for(const s of[-1,1]){ell(c,x+s*56,y-62,15,15,body);ell(c,x+s*56,y-62,8,8,'#e8a0a0')
    ;if(dizzy){c.strokeStyle='#222c45';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(x+s*24-9,y-43);c.lineTo(x+s*24+9,y-25);c.moveTo(x+s*24+9,y-43);c.lineTo(x+s*24-9,y-25);c.stroke()}else{ell(c,x+s*24,y-34,10,13,'#222c45');ell(c,x+s*24+3,y-39,3.5,4.5,'#fff')}
    ell(c,x+s*42,y-10,12,8,'rgba(232,85,61,.35)');ell(c,x+s*55,y+40,19,14,'#e8a0a0');c.strokeStyle='rgba(34,44,69,.5)';c.lineWidth=2.5;for(const d of[-7,6]){c.beginPath();c.moveTo(x+s*22,y-5);c.lineTo(x+s*60,y-5+d);c.stroke()}}
  ell(c,x,y-9,20,14,'#e8807a');ell(c,x-6,y-14,6,4,'#fbc4c0');c.fillStyle='#fff';c.fillRect(x-12,y+9,11,15);c.fillRect(x+1,y+9,11,15);
  if(kind==='helmet'&&hp>1){c.fillStyle='#f2b705';c.beginPath();c.ellipse(x,y-66,66,52,0,Math.PI,TAU);c.fill();c.fillStyle='#d99a00';c.beginPath();c.roundRect(x-76,y-72,152,17,8);c.fill();ell(c,x,y-96,13,13,'#fff3c4')}}
function spawn(){const free=holes.map((h,i)=>h.k?null:i).filter(i=>i!==null);if(!free.length)return;const h=holes[pick(free)],el=60-time,r=Math.random();
  h.k=r<.06?'gold':r<.2&&el>8?(Math.random()<.5?'rabbit':'chick'):r<.34&&el>15?'helmet':'mole';h.hp=h.k==='helmet'?2:1;h.t=0;h.stay=h.k==='gold'?.75:clamp(1.5-el*.016,.62,1.5);h.hit=0}
function whack(G,i){const h=holes[i],[x,y]=pos(G,i);hammer={x,y:y-90,t:.18};if(!h.k||h.hit||h.up<.35){sfx('tap',.6,.5);combo=0;return}
  if(h.k==='rabbit'||h.k==='chick'){h.hit=.01;G.setScore(Math.max(0,G.score-300));combo=0;time=Math.max(0,time-3);sfx('hurt');vibrate(150);G.shake=12;G.fx.pop(x,y-120,'友達だよ -3秒','#ff8f7a',34);return}
  h.hp--;if(h.hp>0){h.t=Math.min(h.t,.3);h.stay+=.5;sfx('hit',.8);G.shake=4;return}
  h.hit=.01;hits++;combo++;best=Math.max(best,combo);const pts=(h.k==='gold'?500:h.k==='helmet'?250:100)*(1+Math.floor(combo/8)*.5);G.setScore(G.score+pts);G.fx.pop(x,y-110,'+'+pts,h.k==='gold'?'#f2b705':'#fff',44);G.fx.burst(x,y-60,'#f2b705',12,380,14);sfx(h.k==='gold'?'gem':'impact',rnd(1,1.2),.8);vibrate(25);G.shake=5;if(h.k==='gold'){time+=3;G.fx.pop(x,y-170,'+3秒','#9fe27a',34)}}
export default boot({id:'whack',name:'もぐらぱにっく',lead:'出てきたもぐらを、すばやくたたく',how:'もぐらをタップしてたたきます。うさぎとひよこは友達なのでたたかないでください。ヘルメットのもぐらは2回。テンキー1〜9でも遊べます',unit:'点',images,always:true,idleAnim:true,
reset(G){holes=Array.from({length:9},()=>({k:null,t:0,up:0,hit:0}));time=60;spawnT=.6;combo=best=hits=0;hammer=null;ended=false},
down(G,q){let bi=-1,bd=1e9;for(let i=0;i<9;i++){const[x,y]=pos(G,i),dx=q.x-x,dy=q.y-(y-55);if(Math.abs(dx)<114&&Math.abs(dy)<120){const d=dx*dx+dy*dy;if(d<bd){bd=d;bi=i}}}if(bi>=0)whack(G,bi)},
key(G,c,d){const m=/^(?:Numpad|Digit)([1-9])$/.exec(c);if(d&&m){const n=+m[1]-1;whack(G,(2-Math.floor(n/3))*3+n%3)}},
update(G,dt,playing){if(hammer){hammer.t-=dt;if(hammer.t<0)hammer=null}
  if(G.state==='home'){spawnT-=dt;if(spawnT<0){spawnT=.9;const h=pick(holes);if(!h.k){h.k=pick(['mole','mole','helmet','rabbit']);h.hp=2;h.t=0;h.stay=1.4;h.hit=0}}}
  else if(playing&&!ended){time-=dt;spawnT-=dt;if(spawnT<=0){spawn();if(60-time>30&&Math.random()<.35)spawn();spawnT=clamp(.85-(60-time)*.009,.36,.85)}G.sub(`残り ${Math.ceil(Math.max(0,time))}秒${combo>2?'　'+combo+'連続':''}`);if(time<=0){ended=true;G.over({title:'時間切れ',stats:[['たたいた数',hits],['最大連続',best]]})}}
  for(const h of holes){if(!h.k){h.up=0;continue}h.t+=dt;if(h.hit){h.hit+=dt;h.up=clamp(1-(h.hit-.25)*6,0,1);if(h.up<=0)h.k=null}else{h.up=Math.min(1,h.t*7,(h.stay+.14-h.t)*7);if(h.t>h.stay+.14){if(playing&&(h.k==='mole'||h.k==='helmet'))combo=0;h.k=null}}}},
draw(G,c){const sky=G.H*.24;c.fillStyle='#aee4fb';c.fillRect(0,0,720,sky);ell(c,160,sky+40,330,130,'#9fd468');ell(c,610,sky+50,300,110,'#8cc75a');c.fillStyle='#7dbb4a';c.fillRect(0,sky,720,G.H-sky);
  for(const [x,y,s] of [[130,sky*.45,1],[520,sky*.3,.8]]){for(const[dx,dy,r]of[[0,0,34],[38,-10,44],[82,2,30]])ell(c,x+dx*s+Math.sin(G.t*.3)*14,y+dy*s,r*s,r*s,'#fff')}
  for(let i=0;i<60;i++){const x=(i*173)%720,y=sky+30+(i*283)%(G.H-sky-40);c.strokeStyle='#6ba73c';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(x-10,y-8);c.lineTo(x,y+6);c.lineTo(x+10,y-9);c.stroke()}
  for(let i=0;i<9;i++){const h=holes[i],[x,y]=pos(G,i);ell(c,x,y+10,104,44,'#a87448');ell(c,x,y+6,86,32,'#3f2b22');
    if(h.k&&h.up>0){c.save();c.beginPath();c.rect(x-115,y-260,230,268);c.ellipse(x,y+6,86,32,0,0,Math.PI);c.clip();const yy=y+110-h.up*128;c.translate(x,y);c.scale(1.14,1.14);c.translate(-x,-y);
      if(h.k==='rabbit'||h.k==='chick'){sprite(c,G.img[h.k],x,yy-10,150,150,h.hit?.4:Math.sin(h.t*8)*.08)}else mole(c,h.k,x,yy,h.hit>0,h.hp);c.restore()}
    c.strokeStyle='#8f5f39';c.lineWidth=14;c.beginPath();c.ellipse(x,y+8,94,37,0,.08,Math.PI-.08);c.stroke();
    if(h.hit&&h.k&&h.k!=='rabbit'&&h.k!=='chick')for(let s=0;s<3;s++){const a=G.t*7+s*2.1;text(c,'★',x+Math.cos(a)*62,y-132*h.up+Math.sin(a)*14,30,{fill:'#f2b705',font:'Seed'})}}
  if(hammer){const k=hammer.t/.18;c.save();c.translate(hammer.x+60,hammer.y+10);c.rotate(-.9+k*1.3);c.fillStyle='#c98b50';c.beginPath();c.roundRect(-10,-20,20,120,9);c.fill();c.fillStyle='#e8553d';c.beginPath();c.roundRect(-62,-64,124,66,18);c.fill();c.fillStyle='#fdf8ec';c.fillRect(-44,-64,12,66);c.fillRect(32,-64,12,66);c.restore()}}});
