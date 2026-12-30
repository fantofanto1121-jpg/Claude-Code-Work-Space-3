import {Box,RD,BW,BH,LINE,ready} from './core.js';
import {Save,OR,SK,SE} from './data.js';
import {audio,sfx,music,stop,vib} from './sound.js';
import {UI} from './ui.js';
const cv=document.querySelector('#cv'),x=cv.getContext('2d',{alpha:false}),G=window.__run={state:'load',t:0},save=G.save=new Save(),d=save.d;
const {sin,cos,abs,min,max,PI,hypot,floor}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+(b-a)*Math.random(),im={};
let W=0,H=0,dpr=1,land=false,b=null,run=null,u=60,X0=0,Y0=0,ax=BW/2,tx=BW/2,drag=null,P=[],T=[],sh=0,acc=0,se=0,mixT=1,sp=0,tool='',bgc=[],dec=null,A=[],shd=null,last=0;
const img=s=>im[s]?.p||(im[s]={p:new Promise((o,r)=>{const i=new Image;i.onload=()=>{im[s].i=i;o(i)};i.onerror=()=>r(new Error(s));i.src='t/'+s+'.webp'})}).p,I=s=>im[s]?.i;
const CO=['#f4a0b4','#fdf6ea','#7cc8d8','#fbf4ee','#f2a8b8','#e8b868','#efc248','#e0b478','#dcece4','#8a4a58','#fbf1dc'];
const add=(k,v)=>save.add(k,v).forEach(t=>{ui.mission(t);sfx('level_up',1,.5)}),rec=()=>ui.account?.record(d.best,d);
const sx=X=>X0+X*u,sy=Y=>Y0-Y*u;
Object.assign(G,{runData:()=>run,box:()=>b,
  start(m='en',i=0){audio();sfx('start',1,.35);b?.free();const o=m==='or'?OR[i]:null;b=new Box(o?.s);if(o){o.p.forEach(([l,x],k)=>b.add(l,x,1+k*.8).s=1);for(let q=0;q<150;q++)b.step();b.made.fill(0);b.ev.length=0;b.score=0}run=G.run={m,i,o,left:o?.n??0,t:0,ch:0,mg:0,used:0,end:0};se=m==='or'?floor(i/10)%4:0;mixT=1;P=[];T=[];tool='';ax=tx=BW/2;G.state='play';ui.play();ui.hud(b,run,d);music('bgm')},
  again(){G.start(run.m,run.i)},nextg(){G.start('or',min(OR.length-1,run.i+1))},
  goHome(){stop();G.state='home';run=null;tool='';b?.free();b=null;show();ui.home();rec()},
  pause(){if(G.state==='play'){G.state='pause';stop();ui.pause()}},resume(){G.state='play';lt=performance.now();ui.play(1);music('bgm')},
  tool(k){if(G.state!=='play'||b.over)return;if(d.tool[k]<=0){if(d.coins>=80){d.coins-=80;d.tool[k]++}else return ui.toast('コイン80枚で使える')}if(k==='pick'){tool=tool?'':k;ui.hud(b,run,d);ui.tip(tool?'取りのぞく菓子にさわる':'');return}d.tool[k]--;run.used++;if(k==='shake'){b.shake();sh=.5;sfx('shk',1,.8);vib(80)}else{const q=b.q.shift();b.q.splice(1,0,q);if(b.q[0]===q)b.q[0]=(q+1)%4;sfx('whoosh',1.3,.5)}save.write();ui.hud(b,run,d)},
  preview(i){G.pv=i},quit(){end()}});
// ホームの飾り: 菓子がこぼれている
function show(){dec?.free();dec=new Box(7);[9,8,6,7,5,4,3,5,2,3,1,0,2,4,0,1].forEach((l,i)=>{const o=dec.add(l,.8+((i*1.73)%3.4),1+i*.8);o.s=1});for(let i=0;i<900;i++)dec.step();dec.B.forEach(o=>o.s=1)}
function end(){if(G.state==='over')return;G.state='over';stop();const s=b.score;run.score=s;run.rec=run.m==='en'&&s>d.best;if(run.m==='en'){d.best=max(d.best,s);run.coin=floor(s/20);add('sc',s)}add('gm',1);d.coins+=run.coin||0;const q=save.nextSet();save.write();rec();sfx(run.rec?'fanfare':'lose',1,.5);ui.result(q)}
function win(){if(run.won)return;run.won=1;G.state='over';stop();run.score=b.score;const f=run.i>=d.or;run.coin=f?40+run.i*4:10;run.left_=run.left;run.coin+=run.left*2;d.coins+=run.coin;if(f){d.or=run.i+1;add('or',1)}add('gm',1);const q=save.nextSet();save.write();rec();sfx('fanfare',1,.6);ui.win(q)}
function puff(l,X,Y,n){for(let i=0;i<n&&P.length<160;i++){const a=rnd(0,6.28),v=rnd(1,4);P.push({x:X+cos(a)*RD[l]*.7,y:Y+sin(a)*RD[l]*.7,vx:cos(a)*v,vy:sin(a)*v+1,r:rnd(.03,.09)*(1+l*.1),c:CO[min(10,l+1)],a:0,l:rnd(.35,.8)})}}
function tick(dt){G.t+=dt;mixT=min(1,mixT+dt*.5);air(dt);if(sh>0)sh=max(0,sh-dt);for(const p of P){p.a+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=9*dt;p.vx*=1-2*dt}P=P.filter(p=>p.a<p.l);for(const t of T)t.a+=dt;T=T.filter(t=>t.a<1.1);
  if(G.state!=='play'||!b)return;run.t+=dt;ax=lerp(ax,tx,1-Math.exp(-dt*26));acc+=dt;let v=0;while(acc>1/120){acc-=1/120;b.step()}
  for(const e of b.ev){if(e[0]==='m'){const[,l,X,Y,s,c]=e;run.mg++;add('mg',1);run.ch=max(run.ch,c);add('ch',c);if(l+1===6)add('k6',1);if(l+1===8)add('k8',1);puff(l,X,Y,8+l*2);T.push({t:'+'+s,x:X,y:Y,a:0,s:.8+l*.05});sfx('puff',1.25-l*.05,.35+l*.04);sfx('bell',[1,1.122,1.26,1.498,1.682,2,2.245,2.52][min(7,c-1)]*(l>6?.75:1),.35);if(l>5)vib(25);if(c>=3)ui.call(`${c}連鎖`);if(l+1>d.mx&&l<10){d.mx=l+1;ui.fresh(l+1)}if(l>=6)sh=max(sh,.12)}else if(e[0]==='over'){run.end=1.2;sfx('hit',.8,.5)}}b.ev.length=0;
  if(run.m==='en'){const q=b.score>=3600?0:b.score>=2400?3:b.score>=1400?2:b.score>=600?1:0,g=b.score>=4800?1+floor((b.score-4800)/1200)%3:q;if(g!==se){sp=se;se=g;mixT=0;need(se);ui.call(SE[se])}}
  else if(!b.over){if(run.o.t.every(([l,n])=>b.made[l]>=n))run.w=(run.w||0)+dt;if(run.w>.7)return win();if(run.left<=0&&b.cd<=0&&!run.w){run.z=(run.z||0)+dt;if(run.z>2.6){run.why='落とせる菓子がなくなった';return end()}}}
  if(run.end>0){run.end-=dt;if(run.end<=0){run.why='箱からあふれた';end()}}ui.hud(b,run,d)}
const AK=['#f8c4d2','#ffffff','#d8541c','#ffffff'];function air(dt){const n=[26,0,20,60][se];while(A.length<n)A.push({x:rnd(0,1.1),y:rnd(-.1,1),s:rnd(.4,1),p:rnd(0,6)});if(A.length>n)A.length=n;for(const q of A){q.p+=dt*2.2;q.x+=(-.03+sin(q.p)*.03)*dt*(1+q.s);q.y+=(se===3?.07:.10)*q.s*dt;if(q.y>1.05){q.y=-.05;q.x=rnd(0,1.1)}if(q.x<-.05)q.x=1.05}}
// ---- 絵
function cover(m,al){if(!m)return;const k=max(W/m.width,H/m.height),w=m.width*k,h=m.height*k;x.globalAlpha=al;x.drawImage(m,(W-w)/2,(H-h)*(land?.62:.5),w,h);x.globalAlpha=1}
const need=s=>img('bg'+s).catch(()=>{});
function shade(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),q=g.createRadialGradient(100,88,10,128,128,127);q.addColorStop(0,'rgba(255,255,255,.22)');q.addColorStop(.45,'rgba(255,255,255,0)');q.addColorStop(.75,'rgba(40,10,0,.05)');q.addColorStop(1,'rgba(40,10,0,.34)');g.fillStyle=q;g.beginPath();g.arc(128,128,126,0,7);g.fill();shd=c}
function sweet(l,X,Y,a,s=1,al=1,U=u){const m=I('s'+l);if(!m)return;const D=RD[l]*2*1.06*U*s;x.save();x.globalAlpha=al;x.translate(X,Y);x.save();x.rotate(-a);x.drawImage(m,-D/2,-D/2,D,D);x.restore();const q=D/1.06;x.drawImage(shd,-q/2,-q/2,q,q);x.restore()}
function layout(){W=innerWidth;H=innerHeight;land=W>H*1.02;const t=land?H*.10:max(H*.155,96),bt=land?H*.05:max(H*.115,78);u=min((W*(land?.42:.955))/5.7,(H-t-bt)/(BH+1.25));X0=W/2-BW*u/2;Y0=H-bt-.3*u;if(!land)Y0=min(Y0,t+(BH+1.05)*u+(H-t-bt-(BH+1.25)*u)*.55)}
function draw(){x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle='#d8c8b0';x.fillRect(0,0,W,H);if(mixT<1)cover(I('bg'+sp),1);cover(I('bg'+se),mixT<1?mixT:1);
  x.fillStyle=AK[se];for(const q of A){x.globalAlpha=se===3?.75*q.s:.9;x.beginPath();const X=q.x*W,Y=q.y*H;if(se===3)x.arc(X,Y,1.2+q.s*2.2,0,7);else x.ellipse(X,Y,3+q.s*3.4,(2+q.s*2)*(.35+.65*abs(sin(q.p))),q.p,0,7);x.fill()}x.globalAlpha=1;
  const hm=G.state==='home',B=hm?dec:b;x.save();if(sh>0)x.translate(rnd(-1,1)*sh*10,rnd(-1,1)*sh*8);if(hm)homeT();
  const bx=I('bx'+(G.pv??d.sk));if(bx){const w=5.7*u,h=6.9*u;x.fillStyle='rgba(30,14,6,.28)';x.beginPath();x.ellipse(sx(BW/2),sy(-.27),3.1*u,.20*u,0,0,7);x.fill();x.drawImage(bx,sx(BW/2)-w/2,sy(3.13)-h/2,w,h)}
  if(B){if(!hm){const dg=B.dan>0||B.top()>LINE-.7;if(dg){x.strokeStyle=B.dan>.2?`rgba(200,40,30,${.6+.4*sin(G.t*12)})`:'rgba(160,60,40,.55)';x.lineWidth=2;x.setLineDash([9,7]);x.beginPath();x.moveTo(sx(0),sy(LINE));x.lineTo(sx(BW),sy(LINE));x.stroke();x.setLineDash([])}
      if(G.state==='play'&&!B.over&&!(run.m==='or'&&run.left<=0)&&!tool){const l=B.q[0],r=RD[l],X=clamp(ax,r,BW-r),k=B.cd>0?1-B.cd/.46:1;let y=r;for(const o of B.B.values()){const dx=o.x-X,s=r+RD[o.l];if(abs(dx)<s)y=max(y,o.y+Math.sqrt(s*s-dx*dx))}x.strokeStyle='rgba(120,80,50,.38)';x.lineWidth=2;x.setLineDash([3,7]);x.beginPath();x.moveTo(sx(X),sy(BH+.15-r));x.lineTo(sx(X),sy(min(BH,y)));x.stroke();x.setLineDash([]);if(k>.3)sweet(l,sx(X),sy(BH+.42)+sin(G.t*3)*1.5,0,min(1,(k-.3)/.5))}}
    const Z=[...B.B.values()].sort((a,b)=>a.l-b.l);for(const o of Z){x.fillStyle='rgba(50,20,8,.20)';x.beginPath();x.arc(sx(o.x)+.05*u,sy(o.y)+.09*u,RD[o.l]*u*.99*max(.5,o.s),0,7);x.fill()}for(const o of Z){const s=o.s<1?.55+.45*o.s+sin(o.s*PI)*.16:1;sweet(o.l,sx(o.x),sy(o.y),o.a,s);if(tool){x.strokeStyle='rgba(168,28,24,.8)';x.lineWidth=2;x.beginPath();x.arc(sx(o.x),sy(o.y),RD[o.l]*u,0,7);x.stroke()}}}
  for(const p of P){x.globalAlpha=1-p.a/p.l;x.fillStyle=p.c;x.beginPath();x.arc(sx(p.x),sy(p.y),p.r*u,0,7);x.fill()}x.globalAlpha=1;x.textAlign='center';for(const t of T){x.globalAlpha=min(1,(1.1-t.a)*3);x.font=`${u*.42*t.s}px N,H`;x.lineWidth=u*.09;x.lineJoin='round';x.strokeStyle='#fffaf0';x.strokeText(t.t,sx(t.x),sy(t.y+t.a*.8));x.fillStyle='#8a2a1c';x.fillText(t.t,sx(t.x),sy(t.y+t.a*.8))}x.globalAlpha=1;x.restore()}
function homeT(){const k=land?.92:.74;x.translate(land?W*.27:W/2,land?H*.5:H*.485);x.scale(k,k);x.translate(-W/2,-sy(3.1))}
// ---- 操作
const px=e=>(e.clientX-X0)/u;const aim=e=>{const r=RD[b.q[0]];tx=clamp(px(e),r,BW-r)};
cv.addEventListener('pointerdown',e=>{audio();if(G.state!=='play'||b.over)return;if(tool){const X=px(e),Y=(Y0-e.clientY)/u;let m=null,D=9;for(const o of b.B.values()){const q=hypot(o.x-X,o.y-Y)-RD[o.l];if(q<.25&&q<D){D=q;m=o}}if(m){d.tool.pick--;run.used++;puff(m.l,m.x,m.y,14);sfx('pinch',1,.7);b.rem(m);save.write()}tool='';ui.tip('');ui.hud(b,run,d);return}drag=e.pointerId;aim(e);if(e.pointerType==='touch')ax=tx});
addEventListener('pointermove',e=>{if(G.state!=='play'||tool)return;if(e.pointerType==='mouse'&&e.target===cv||drag===e.pointerId)aim(e)});
const up=e=>{if(drag!==e.pointerId)return;drag=null;if(e.type==='pointerup'&&G.state==='play')go()};addEventListener('pointerup',up);addEventListener('pointercancel',up);
function go(){if(!b.can||run.m==='or'&&run.left<=0||run.w)return;ax=tx;if(b.drop(ax)){d.tut=1;ui.tip('');if(run.m==='or')run.left--;sfx(b.drops%2?'tap0':'tap1',rnd(.95,1.05),.45);const r=RD[b.q[0]];tx=clamp(tx,r,BW-r)}}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=e.code;if(G.state==='play'){if(k==='ArrowLeft'||k==='ArrowRight'){const r=RD[b.q[0]];tx=clamp(tx+(k==='ArrowLeft'?-.16:.16),r,BW-r);return}if((k==='Space'||k==='ArrowDown'||k==='Enter')&&!e.repeat){e.preventDefault();go();return}}if(e.repeat)return;if(k==='Escape'||k==='KeyP'){if(G.state==='play')G.pause();else if(G.state==='pause')G.resume();else if(ui.sheetOn)ui.close()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)G.pause()});for(const n of['contextmenu','gesturestart'])document.addEventListener(n,e=>e.preventDefault());cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
function size(){dpr=min(devicePixelRatio||1,G.lowq?1.25:2);cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;layout();document.body.classList.toggle('land',land);document.documentElement.style.setProperty('--bx',X0-.4*u+'px')}
let lt=performance.now(),fps=60,ac=0;function loop(now){requestAnimationFrame(loop);const raw=(now-lt)/1000;lt=now;if(raw<=0||G.state==='load'||document.hidden)return;fps=lerp(fps,1/raw,.04);ac+=raw;if(ac>3){ac=0;if(fps<44&&!G.lowq&&!G.lock){G.lowq=1;size()}}if(!G.hold){if(G.state!=='pause')tick(min(.05,raw));draw()}}
Object.assign(G,{tick,draw,size,go,at:v=>{ax=tx=v},season:s=>{se=s;mixT=1;return need(s)},home2:show,view:(a,c,k)=>{X0=a;Y0=c;u=k}});
const ui=G.ui=new UI(G,save);
(async()=>{try{shade();const L=['bg0',...RD.map((_,i)=>'s'+i),...SK.map((_,i)=>'bx'+i)];let n=0;await Promise.all([...L.map(s=>img(s).then(()=>ui.load(++n/(L.length+1)))),ready().then(()=>ui.load(++n/(L.length+1)))]);show();G.state='home';ui.home();size();addEventListener('resize',size);draw();document.body.classList.add('ready');lt=performance.now();requestAnimationFrame(loop);ui.connect();for(let i=1;i<4;i++)need(i)}catch(e){console.error(e);ui.fail(e)}})();
