// もぐらぱにっく: もぐらたたき
import {boot,rnd,pick,clamp,sfx,vibrate,sprite,TAU} from '../core.js';
const images=Object.fromEntries(['mole','hit','gold','goldhit','helmet','bomb','mound','hammer','bg'].map(k=>[k,`img/${k}.webp`]));
let holes,time,spawnT,combo,best,hits,miss,hammer,ended;
// 奥の列ほど小さく見せる
const pos=(G,i)=>{const r=Math.floor(i/3),s=[.86,1,1.15][r],top=G.H*.37,gap=Math.min(270,(G.H-top-170)/2.05);return[360+(i%3-1)*222*s,top+gap*[0,.98,2.05][r],s]};
function spawn(){const free=holes.map((h,i)=>h.k?null:i).filter(i=>i!==null);if(!free.length)return;const h=holes[pick(free)],el=60-time,r=Math.random();
  h.k=r<.06?'gold':r<.2&&el>8?'bomb':r<.34&&el>15?'helmet':'mole';h.hp=h.k==='helmet'?2:1;h.t=0;h.stay=h.k==='gold'?.75:clamp(1.5-el*.016,.62,1.5);h.hit=0}
function whack(G,i){const h=holes[i],[x,y]=pos(G,i);G.fx.ring(x,y-60,90,'rgba(255,220,170,.6)',.2);hammer={x,y:y-90,t:.18};if(!h.k||h.hit||h.up<.35){sfx('tap',.6,.5);combo=0;return}
  if(h.k==='bomb'){h.hit=.01;G.fx.spark(x,y-90,70,1300,'#ff8a2a');G.fx.glow(x,y-90,330,'255,120,40',.45);G.fx.ring(x,y-90,260,'#ffb060',.5);sfx('big_kill');G.setScore(Math.max(0,G.score-300));combo=0;time=Math.max(0,time-3);sfx('hurt');vibrate(150);G.shake=26;G.fx.pop(x,y-150,'爆発 -3秒','#ff8f6a',52);return}
  h.hp--;if(h.hp>0){h.t=Math.min(h.t,.3);h.stay+=.5;sfx('hit',.8);G.shake=6;G.fx.spark(x,y-120,26,800,'#cfe0ff');G.fx.pop(x,y-170,'装甲破壊','#cfe0ff',34);return}
  h.hit=.01;hits++;combo++;best=Math.max(best,combo);const pts=(h.k==='gold'?500:h.k==='helmet'?250:100)*(1+Math.floor(combo/8)*.5);G.setScore(G.score+pts);G.fx.pop(x,y-170,'+'+pts,h.k==='gold'?'#ffd15a':'#fff',h.k==='gold'?64:50);G.fx.spark(x,y-110,34,1000,h.k==='gold'?'#ffd15a':'#ffab4a');G.fx.burst(x,y-90,h.k==='gold'?'#e0a03a':'#9aa3af',7,420,16);G.fx.glow(x,y-110,150,'255,190,110',.16);G.fx.ring(x,y-110,130);sfx(h.k==='gold'?'gem':'impact',rnd(1,1.2),.8);vibrate(25);G.shake=9;if(h.k==='gold'){time+=3;G.fx.pop(x,y-225,'+3秒','#9fe2b0',36)}}
export default boot({id:'whack',name:'QUICK HAMMER',lead:'せり上がる機械を、60秒たたき潰す',how:'出てきた機械をタップしてたたきます。爆弾はたたかないでください。装甲付きは2回。テンキー1〜9でも遊べます',unit:'点',images,always:true,idleAnim:true,
reset(G){holes=Array.from({length:9},()=>({k:null,t:0,up:0,hit:0}));time=60;spawnT=.6;combo=best=hits=0;hammer=null;ended=false},
down(G,q){let bi=-1,bd=1e9;for(let i=0;i<9;i++){const[x,y]=pos(G,i),dx=q.x-x,dy=q.y-(y-55);if(Math.abs(dx)<118&&Math.abs(dy)<130){const d=dx*dx+dy*dy;if(d<bd){bd=d;bi=i}}}if(bi>=0)whack(G,bi)},
key(G,c,d){const m=/^(?:Numpad|Digit)([1-9])$/.exec(c);if(d&&m){const n=+m[1]-1;whack(G,(2-Math.floor(n/3))*3+n%3)}},
update(G,dt,playing){if(hammer){hammer.t-=dt;if(hammer.t<0)hammer=null}
  if(G.state==='home'){spawnT-=dt;if(spawnT<0){spawnT=.9;const h=pick(holes);if(!h.k){h.k=pick(['mole','mole','helmet','bomb']);h.hp=2;h.t=0;h.stay=1.4;h.hit=0}}}
  else if(playing&&!ended){time-=dt;spawnT-=dt;if(spawnT<=0){spawn();if(60-time>30&&Math.random()<.35)spawn();spawnT=clamp(.85-(60-time)*.009,.36,.85)}G.sub(`残り ${Math.ceil(Math.max(0,time))}秒${combo>2?'　'+combo+'連続':''}`);if(time<=0){ended=true;G.over({title:'時間切れ',stats:[['破壊した数',hits],['最大連続',best]]})}}
  for(const h of holes){if(!h.k){h.up=0;continue}h.t+=dt;if(h.hit){h.hit+=dt;h.up=clamp(1-(h.hit-.25)*6,0,1);if(h.up<=0)h.k=null}else{h.up=Math.min(1,h.t*7,(h.stay+.14-h.t)*7);if(h.t>h.stay+.14){if(playing&&(h.k==='mole'||h.k==='helmet'))combo=0;h.k=null}}}},
draw(G,c){c.drawImage(G.img.bg,0,Math.min(0,G.H-1600)*.55,720,1600);
  for(let i=0;i<9;i++){const h=holes[i],[x,y,s]=pos(G,i);sprite(c,G.img.mound,x,y,262*s);
    if(h.k&&h.up>0){const k=h.hit?h.up:1-(1-h.up)**2,W=196*s,H=W*3/2.1;c.save();c.beginPath();c.rect(x-160*s,y-420*s,320*s,420*s);c.ellipse(x,y,80*s,47*s,0,0,TAU);c.clip();const cy=y-66*s+(1-k)*250*s,sq=h.hit&&h.hit<.12?.86:1;
      const im=h.k==='bomb'?'bomb':h.k==='gold'?(h.hit?'goldhit':'gold'):h.hit?'hit':h.k==='helmet'&&h.hp>1?'helmet':'mole';if(!(h.k==='bomb'&&h.hit))c.drawImage(G.img[im],x-W/2,cy-H/2+H*(1-sq),W,H*sq);c.restore()}}
  if(hammer){const k=hammer.t/.18;c.save();c.translate(hammer.x+70,hammer.y+20);c.rotate(-1.15+k*1.5);sprite(c,G.img.hammer,0,-30,190);c.restore()}}});
