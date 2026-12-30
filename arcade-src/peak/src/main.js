import {Land,Car,DT,DX,X0,rng} from './core.js';
import {Save,ST,CARS} from './data.js';
import {audio,sfx,music,stop,vib,loopOn,loopSet,loopOff,muffle} from './sound.js';
import {UI} from './ui.js';
const cv=document.querySelector('#cv'),x=cv.getContext('2d',{alpha:false}),G=window.__run={state:'load',t:0},save=G.save=new Save(),d=save.d;
const {sin,cos,abs,min,max,PI,hypot,floor}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+(b-a)*Math.random();
let W=0,H=0,dpr=1,land=false,L=null,c=null,run=null,P=[],im={},cx=0,cy=0,pm=50,sh=0,acc=0,slow=1,hs=0,sky=null,skyK='',wt=0,pops=[];
const img=s=>im[s]?.p||(im[s]={p:new Promise((o,r)=>{const i=new Image;i.onload=()=>{im[s].i=i;o(i)};i.onerror=()=>r(new Error(s));i.src='t/'+s+'.webp'})}).p,I=s=>im[s]?.i;
// 土地ごとの色と空気
export const TH=[
 {sky:['#4f9ad6','#a9d2ec','#e6f0ea'],sun:['#fffbe8',.72,.20],mid:'#6b9145',dk:'rgba(30,14,4,',dust:'#b89a70',air:null,pr:[[0,.42],[1,.30],[2,.28]],gap:5.2,bg:'cl'},
 {sky:['#5a9ac8','#e6c49a','#f8dcae'],sun:['#fff4d0',.70,.24],mid:'#c67c48',dk:'rgba(50,10,0,',dust:'#d8a070',air:'dust',pr:[[0,.4],[1,.3],[2,.3]],gap:7,bg:'cl'},
 {sky:['#7aa4bc','#d4d4c0','#f4e4c0'],sun:['#fff0cc',.66,.30],mid:'#a8762f',dk:'rgba(36,14,2,',dust:'#b08a5c',air:'leaf',pr:[[0,.46],[1,.38],[2,.16]],gap:3.6,bg:'cl'},
 {sky:['#7ba6d0','#c2d4e8','#f0e4e2'],sun:['#fff4e6',.62,.34],mid:'#e9f0f7',dk:'rgba(10,20,40,',dust:'#ffffff',air:'snow',pr:[[0,.46],[1,.38],[2,.16]],gap:3.8,bg:'cl'},
 {sky:['#3f9ec4','#a8dce0','#eef2dc'],sun:['#fffce8',.74,.20],mid:'#8fa85e',dk:'rgba(60,40,10,',dust:'#e0d4b4',air:null,pr:[[0,.34],[1,.36],[2,.3]],gap:7.5,bg:'cl'},
 {sky:['#1c1220','#6a2420','#e06a2a'],sun:['#ffb070',.5,.52],mid:'#332628',dk:'rgba(0,0,0,',dust:'#5a4a48',air:'ember',pr:[[0,.4],[1,.36],[2,.24]],gap:6,bg:'cl'}];
const SP={0:[4.6,2.6,.62],1:[3.4,2.6,.66],2:[4.2,2.8,.72],3:[5.2,3.0,.78],4:[4.0,3.0,.86],5:[5.0,3.0,.80]},PR=i=>i===0||i===2||i===4?[[2.9,3.8,1.75],[2.6,3,1.35],i?[1.8,1.1,.32]:[3,1.2,.42]]:i===3?[[2.3,3.6,1.6],[1.8,2.7,1.15],[1.8,1.1,.32]]:i===1?[[1.6,2.4,1],[2.6,1.6,.55],[1.8,1.1,.32]]:[[2.6,3.2,1.4],[2.6,1.6,.55],[1.8,1.1,.32]];
const need=(s,k)=>Promise.all([...['far','mid','strip','soil','of'].map(n=>img(n+s)),...[0,1,2].map(n=>img(`pr${s}${n}`)),...k!=null?[img(`c${k}a`),img(`c${k}b`),img('w'+k)]:[]]);
const add=(k,v)=>save.add(k,v).forEach(t=>{ui.mission(t);sfx('level_up',1,.5)}),rec=()=>ui.account?.record(d.best,d);
Object.assign(G,{runData:()=>run,car:()=>c,lan:()=>L,TH,
  async start(){audio();const s=d.cur,k=d.sk;ui.wait(1);try{await need(s,k)}catch(e){ui.wait(0);return ui.toast('読み込めませんでした')}ui.wait(0);sfx('start',1,.4);L=new Land(s);c=new Car(k,save.lv(),L);c.ev.length=0;run=G.run={s,k,m:0,coin:0,del:0,full:0,flip:0,t:0,ip:0,got:0,lost:0,end:0,why:'',air:0,best:d.b[s]||0};P=[];pops=[];slow=1;wt=0;cx=c.x+2;cy=c.y;G.state='play';ui.play();music('bgm');loopOn('eng');G.gas=G.brk=0},
  again(){G.start()},
  async goHome(){stop();loopOff();G.state='home';run=null;P=[];pops=[];G.gas=G.brk=0;await G.show();ui.home();rec()},
  async show(){const s=d.cur,k=G.pv??d.sk;await need(s,k);L=new Land(s);c=new Car(k,save.lv(k),L);c.ev.length=0;cx=c.x;cy=c.y},
  async preview(i){G.pv=i;await G.show()},
  pause(){if(G.state==='play'){G.state='pause';stop();loopOff();G.gas=G.brk=0;ui.pause()}},resume(){G.state='play';lt=performance.now();ui.play(1);music('bgm');loopOn('eng')},
  quit(){finish('やめた')}});
function finish(why){if(G.state==='over')return;G.state='over';stop();loopOff();const r=run;r.why=why;r.m=floor(r.m);r.rec=r.m>r.best;d.b[r.s]=max(d.b[r.s]||0,r.m);d.best=max(d.best,r.m);r.dc=floor(r.m/10);d.coins+=r.coin+r.dc;add('mt',r.m);add('ds',r.m);const u=save.nextSet();save.write();rec();sfx(r.rec?'fanfare':'lose',1,.55);ui.result(u)}
// ---- 出来事
const pop=(t,X,Y,col='#fff6dc',s=1)=>pops.push({t,X,Y,a:0,col,s});
function puff(X,Y,n,col,v=1,s=1){if(P.length>150)return;for(let i=0;i<n;i++)P.push({k:0,x:X+rnd(-.1,.1),y:Y+rnd(0,.1),vx:rnd(-1.2,.6)*v,vy:rnd(.3,1.5)*v,s:rnd(.10,.22)*s,g:rnd(.5,1.1)*s,a:0,l:rnd(.4,.9),c:col})}
function events(){const T=TH[run.s];for(const e of c.ev){const k=e[0];if(k==='bump'&&G.t-(run.bt||0)>.16){run.bt=G.t;sh=max(sh,min(.16,e[1]*.018));sfx('hitb',rnd(.9,1.1),min(.7,e[1]*.08));puff(c.x,c.W[0].cy-c.W[0].q.r,3,T.dust)}
    else if(k==='scrape'&&G.t-(run.sc||0)>.2){run.sc=G.t;sfx('hitb',1.3,.4)}
    else if(k==='land'){const a=e[1];run.air=max(run.air,a);add('ar',a);if(a>1.05&&!c.dead){const v=floor(a*6);run.coin+=v;pop(`${a.toFixed(1)}秒 +${v}`,c.x,c.y+1.9)}if(a>.5){for(const w of c.W)puff(w.cx,w.cy-w.q.r,5,T.dust,1.6,1.3);sfx('landb',rnd(.9,1.1),min(.8,a*.5));vib(20)}}
    else if(k==='flip'&&!c.dead){const v=50*e[1];run.coin+=v;run.flip+=e[1];add('fl',e[1]);ui.call(`${e[2]>0?'後ろ':'前'}宙返り${e[1]>1?` ${e[1]}回`:''} +${v}`,'g');sfx('fanfare',1.2,.4)}
    else if(k==='lost'){run.lost++;run.lastLost=G.t;sfx('drop',rnd(.9,1.1),.6);ui.cargo(c.n,c.C.cap,1)}
    else if(k==='crash'){slow=.25;run.end=1.5;run.why=c.dead==='over'?'ひっくり返った':'頭を打った';sh=.3;vib(120);sfx('crash',1,.8);puff(c.x,c.y,10,T.dust,2,1.6)}}c.ev.length=0}
function pick(){while(run.ip<L.items.length&&L.items[run.ip].x<c.x-3)run.ip++;for(let i=run.ip;i<L.items.length&&L.items[i].x<c.x+3;i++){const q=L.items[i];if(q.g)continue;if(q.t==='p'){if(c.x>q.x-.4){q.g=1;const n=c.n,cap=c.C.cap,full=n===cap,v=n*(10+q.n*3)+(full?20+q.n*5:0);run.coin+=v;run.del+=n;if(n)add('de',n);if(full){run.full++;add('fu',1)}c.load();c.ev.length=0;ui.cargo(cap,cap);ui.call(n?`${full?'全部とどけた':`${n}個とどけた`} +${v}`:'荷物がない',n?'':'r');sfx(n?'post':'lose',1,.7);if(n)sfx('coin',1,.6)}continue}
    if(abs(q.x-c.x)<c.C.hull.reduce((m,h)=>max(m,abs(h[0])),0)+.35&&q.y>c.y-1.1&&q.y<c.y+1.9){q.g=1;q.ga=0;if(q.t==='c'){run.coin+=q.v;run.got++;add('co',1);const n=G.t-(run.ct||0)<.5?min(12,(run.cn||0)+1):0;run.ct=G.t;run.cn=n;sfx('coin',1+n*.05,.4)}else{c.fuel=1;sfx('fuel',1,.7);ui.call('満タン','');run.warn=0}}}}
// ---- 進める
function tick(dt){G.t+=dt;if(G.state==='play'){const s=dt*slow;run.t+=s;acc+=s;while(acc>DT){acc-=DT;c.step(G.gas,G.brk)}events();pick();run.m=max(run.m,c.x);
    const T=TH[run.s];for(const w of c.W)if(w.on&&abs(w.om)>4&&(w.sl>1.2||Math.random()<.10*abs(c.vx)/10)&&Math.random()<.5)puff(w.cx-.1,w.cy-w.q.r,1,T.dust,w.sl>1.2?1.6:.7,w.sl>1.2?1:.7);
    if(Math.random()<(G.gas?.35:.08)&&c.fuel>0&&!c.dead){const b=c.C.bed,[X,Y]=c.g(b.x0-.1,-.05);P.push({k:0,x:X,y:Y,vx:c.vx*.4-rnd(.3,1),vy:rnd(.1,.6),s:.07,g:.5,a:0,l:.6,c:'#6a6660'})}
    const om=max(...c.W.map(w=>abs(w.om*w.q.r)));loopSet(c.fuel<=0||c.dead?0:.16+.22*(G.gas||0)+min(.12,om*.006),.55+min(1.25,om/c.p.vm*.95)+(G.gas?.12:0));
    if(c.fuel<.25&&c.fuel>0){if(!run.warn){run.warn=1;ui.call('燃料が少ない','r');sfx('ui',.7,.7)}}
    if(run.end>0){run.end-=dt;if(run.end<=0){slow=1;finish(run.why)}}else if(c.fuel<=0&&!c.dead){wt=abs(c.vx)<.5?wt+dt:wt;if(!run.out){run.out=1;ui.call('燃料切れ','r')}if(wt>1.1)finish('燃料切れ')}
    ui.hud(run,c,d)}
  else if(G.state==='home'){acc+=dt;while(acc>DT){acc-=DT;c?.step(0,0,1)}if(c)c.ev.length=0}
  else if(G.state==='over'&&c){acc+=dt*.6;while(acc>DT){acc-=DT;c.step(0,0)}c.ev.length=0}
  for(const p of P){p.a+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-2*dt;p.vy*=1-1.5*dt}P=P.filter(p=>p.a<p.l);for(const p of pops)p.a+=dt;pops=pops.filter(p=>p.a<1.3);
  if(sh>0)sh=max(0,sh-dt*.8);air(dt);cam(dt)}
function cam(dt){if(!c)return;const pl=G.state==='play'||G.state==='pause'||G.state==='over',shp=document.body.classList.contains('shp');let z=min(W/(land?13.5:7.6),H/(land?6.6:11)),tx,ty;if(pl){const v=clamp(abs(c.vx)/22,0,1);z*=lerp(1,.78,v);const hi=c.y-L.y(c.x);if(hi>4)z*=max(.62,1-(hi-4)*.03);tx=c.x+(land?.20:.17)*W/z+clamp(c.vx*.05,-1,1.2);ty=c.y+(land?.05:.095)*H/z}else{z*=shp?1.3:1.12;tx=c.x+(land?W/z*(shp?.2:.17):.1);ty=c.y+(land?(shp?.3:.1):shp?-3.1:-.1)}
  const k=1-Math.exp(-dt*(pl?5:4));pm=pm?lerp(pm,z,1-Math.exp(-dt*2.2)):z;cx=pl?lerp(cx,tx,1-Math.exp(-dt*9)):lerp(cx,tx,k);cy=lerp(cy,ty,k)}
// 空気に舞うもの
let A=[];function air(dt){const T=TH[d.cur],k=T.air,n={leaf:16,snow:70,ember:34,dust:26}[k]||0;if(A.k!==k){A=[];A.k=k}while(A.length<n)A.push({x:Math.random()*1.2,y:Math.random(),s:rnd(.4,1),p:rnd(0,6)});while(A.length>n)A.pop();const vx=G.state==='play'&&c?c.vx*pm/W*.35:0;for(const q of A){q.p+=dt*2;const u={leaf:[-.05,.11],snow:[-.05,.13],ember:[.02,-.10],dust:[-.18,.004]}[k];q.x+=(u[0]*q.s+sin(q.p)*.02-vx*q.s)*dt;q.y+=(u[1]*q.s-(G.state==='play'&&c?c.vy*pm/H*.10:0))*dt;if(q.x<-.05)q.x+=1.1;if(q.x>1.05)q.x-=1.1;if(q.y>1.05)q.y-=1.1;if(q.y<-.05)q.y+=1.1}}
// ---- 描く
const sx=X=>W/2+(X-cx)*pm,sy=Y=>H*.55-(Y-cy)*pm;
function drawSky(s){const T=TH[s],k=s+'|'+W+'|'+H;if(skyK!==k){skyK=k;sky=document.createElement('canvas');sky.width=cv.width;sky.height=cv.height;const g=sky.getContext('2d');g.scale(dpr,dpr);const q=g.createLinearGradient(0,0,0,H*.66);q.addColorStop(0,T.sky[0]);q.addColorStop(.6,T.sky[1]);q.addColorStop(1,T.sky[2]);g.fillStyle=q;g.fillRect(0,0,W,H);const X=W*T.sun[1],Y=H*T.sun[2],R=min(W,H)*.6,r=g.createRadialGradient(X,Y,0,X,Y,R);r.addColorStop(0,T.sun[0]);r.addColorStop(.09,T.sun[0]);r.addColorStop(.13,T.sun[0]+'70');r.addColorStop(1,T.sun[0]+'00');g.fillStyle=r;g.fillRect(0,0,W,H)}x.setTransform(1,0,0,1,0,0);x.drawImage(sky,0,0);x.setTransform(dpr,0,0,dpr,0,0)}
function layer(m,k,h,y){if(!m)return;const w=h*m.width/m.height;let o=-((cx*k*pm)%w);if(o>0)o-=w;for(let X=o;X<W;X+=w-.5)x.drawImage(m,X,y,w,h)}
const mc={};function midc(s,n='mid'){const K=n+s;if(mc[K])return mc[K];const m=I(K),q=document.createElement('canvas');q.width=q.height=1;const g=q.getContext('2d');g.drawImage(m,0,m.height*.70,m.width,m.height*.05,0,0,1,1);const p=g.getImageData(0,0,1,1).data;return mc[K]=p[3]>150?[p[0]*.97|0,p[1]*.97|0,p[2]*.97|0]:[1,3,5].map(i=>parseInt(TH[s].mid.slice(i,i+2),16))}
function R_(i){return rng(i*7919+d.cur*31)}
function draw(){const s=d.cur,T=TH[s];if(!L||!I('strip'+s))return;drawSky(s);const hy=(cy-0)*pm;
  const cl=I('cloud');if(cl&&s!==5){x.globalAlpha=s===3?.75:.9;layer(cl,.012,H*.42,H*.02+clamp(hy*.01,-30,60));x.globalAlpha=1}
  const fh=max(H*.30,min(W*.26,H*.5)),fy=H*.62-fh*.86+clamp(hy*.022,-H*.10,H*.16);{const k=midc(s,'far');x.fillStyle=`rgb(${k})`;x.fillRect(0,fy+fh*.72,W,H)}layer(I('far'+s),.05,fh,fy);
  const mh=max(H*.24,min(W*.24,H*.46)),my=H*.66-mh*.62+clamp(hy*.07,-H*.10,H*.24);{const q=x.createLinearGradient(0,my+mh*.7,0,my+mh*1.5),k=midc(s);q.addColorStop(0,`rgb(${k})`);q.addColorStop(1,`rgb(${k.map(v=>v*.62|0)})`);x.fillStyle=q;x.fillRect(0,my+mh*.70,W,H)}layer(I('mid'+s),.17,mh,my);
  let ox=0,oy=0;if(sh>0){ox=rnd(-1,1)*sh*pm*.5;oy=rnd(-1,1)*sh*pm*.5;x.translate(ox,oy)}
  const a=cx-W/2/pm-1,b=cx+W/2/pm+1;L.y(b+8);
  // 道ばた
  const g=T.gap,PR_=PR(s);for(let i=floor((a-3)/g);i*g<b+3;i++){const r=R_(i),X=i*g+r()*g*.6,q=r();if(X<-7&&r()<.5)continue;if(L.items.some(o=>o.t==='p'&&abs(o.x-X)<4.6)||(G.state!=='play'&&abs(X)<2.4))continue;let u=0,k=0;for(;k<3;k++){u+=T.pr[k][1];if(q<u)break}k=min(2,k);const m=I(`pr${s}${T.pr[k][0]}`),[w,h,z]=PR_[T.pr[k][0]],S=(.85+r()*.45)*pm,yy=sy(L.y(X)+.24),fl=r()<.5;x.save();x.translate(sx(X),yy);if(k===2&&s===0){const m_=L.slope(X);x.transform(1,-m_,0,1,0,0)}if(fl)x.scale(-1,1);x.drawImage(m,-w/2*S,-(z+h/2)*S,w*S,h*S);x.restore()}
  for(const o of L.items)if(o.t==='p'&&o.x>a-4&&o.x<b+4){const m=I('of'+s),k=1.05*pm;x.drawImage(m,sx(o.x)-2.2*k,sy(L.y(o.x)+.12)-(1.75+1.95)*k,4.4*k,3.9*k)}
  // 土
  const i0=max(0,floor((a-X0)/DX)),i1=min(L.h.length-2,floor((b-X0)/DX)+1),bot=H+20;const path=o=>{x.beginPath();x.moveTo(sx(X0+i0*DX),bot);for(let i=i0;i<=i1;i++)x.lineTo(sx(X0+i*DX),sy(L.h[i]-o));x.lineTo(sx(X0+i1*DX),bot);x.closePath()};
  const so=I('soil'+s);if(!T.pat)T.pat=x.createPattern(so,'repeat');const k=pm*4/so.width;x.save();path(.5);x.translate(sx(0),sy(0));x.scale(k,k);x.fillStyle=T.pat;x.fill();x.restore();
  for(let o=1.0;o<7;o+=.55){if(o>H/pm)break;path(o);x.fillStyle=T.dk+'.085)';x.fill()}
  // 道の帯
  const st=I('strip'+s),pp=st.width/12,tw=DX*pp,sh_=st.height/pp*pm;for(let i=i0;i<=i1;i++){const X=X0+i*DX,y0=L.h[i],m=(L.h[i+1]-y0)/DX,u=((X%12)+12)%12*pp;x.setTransform(dpr,-m*dpr,0,dpr,(sx(X)+ox)*dpr,(sy(y0)+oy)*dpr);const w=min(tw,st.width-u);x.drawImage(st,u,0,w,st.height,0,-170/160*pm,w/pp*pm+.8,sh_);if(w<tw-.5)x.drawImage(st,0,0,tw-w,st.height,w/pp*pm,-170/160*pm,(tw-w)/pp*pm+.8,sh_)}
  x.setTransform(dpr,0,0,dpr,ox*dpr,oy*dpr);
  // 距離の柱
  for(let m=max(100,Math.ceil(a/100)*100);m<b;m+=100){if(m%250===0)continue;const X=sx(m),Y=sy(L.y(m)-.10);x.fillStyle='#f4ead0';x.strokeStyle='rgba(40,20,10,.5)';x.lineWidth=1;const w=pm*.62,h=pm*.34;x.fillStyle='#6a4a30';x.fillRect(X-pm*.04,Y-pm*.7,pm*.08,pm*.8);x.fillStyle='#f4ead0';x.fillRect(X-w/2,Y-pm*.95,w,h);x.fillStyle='#b3231a';x.fillRect(X-w/2,Y-pm*.95,w,pm*.05);x.fillStyle='#2a1a12';x.font=`${pm*.22}px N`;x.textAlign='center';x.textBaseline='middle';x.fillText(m,X,Y-pm*.755)}
  if(run&&run.best>50&&run.best>a&&run.best<b){const X=sx(run.best),Y=sy(L.y(run.best));x.fillStyle='#f4ead0';x.fillRect(X-1.5,Y-pm*2.2,3,pm*2.2);x.fillStyle='#b3231a';x.beginPath();x.moveTo(X,Y-pm*2.2);x.lineTo(X+pm*.9,Y-pm*1.95);x.lineTo(X,Y-pm*1.7);x.fill()}
  if(G.state!=='home')for(let i=max(0,(run?.ip||0)-40);i<L.items.length;i++){const q=L.items[i];if(q.x>b)break;if(q.x<a||q.t==='p')continue;if(q.g){q.ga+=.05;if(q.ga>1)continue}const e=q.g?q.ga:0,Y=q.y+(q.g?e*1.2:sin(G.t*3+q.x)*.05);x.globalAlpha=1-e;if(q.t==='c'){const m=I(q.v>=10?'coin1':'coin0'),S=(q.v>=10?.86:.56)*pm,t=abs(cos(G.t*2.6+q.x*.5)),w=max(.14,t);x.drawImage(m,sx(q.x)-S*w/2,sy(Y)-S/2,S*w,S)}else{const S=pm*1.15;x.drawImage(I('fuel'),sx(q.x)-S*.39,sy(Y)-S/2,S*.78,S)}x.globalAlpha=1}
  if(c)car();
  for(const p of P){const u=p.a/p.l;x.globalAlpha=(1-u)*.5;x.fillStyle=p.c;x.beginPath();x.arc(sx(p.x),sy(p.y),(p.s+p.g*u*.5)*pm,0,7);x.fill()}x.globalAlpha=1;
  for(const p of pops){x.globalAlpha=min(1,(1.3-p.a)*2.5);x.font=`${pm*.42*p.s}px H,J`;x.textAlign='center';x.lineWidth=pm*.10;x.lineJoin='round';x.strokeStyle='#2a1408';x.strokeText(p.t,sx(p.X),sy(p.Y+p.a*.8));x.fillStyle=p.col;x.fillText(p.t,sx(p.X),sy(p.Y+p.a*.8))}x.globalAlpha=1;
  x.setTransform(dpr,0,0,dpr,0,0);weather(T)}
function car(){const C=c.C,k=d_k(),[w,h,z]=SP[k],X=sx(c.x),Y=sy(c.y);
  // 影
  const gy=L.y(c.x),hi=max(0,c.y-gy-C.ry),m=L.slope(c.x);x.save();x.translate(X,sy(gy-.02));x.transform(1,-m,0,1,0,0);x.globalAlpha=.34*max(0,1-hi/5);x.fillStyle='#140a06';x.beginPath();x.ellipse(0,0,w*.36*pm*(1+hi*.05),.14*pm,0,0,7);x.fill();x.restore();x.globalAlpha=1;
  const wh=(q,o)=>{const S=q.q.r*2.1*pm;x.save();x.translate(sx(q.cx)+o*pm,sy(q.cy)-abs(o)*.6*pm);x.rotate(-q.rot);x.drawImage(I('w'+k),-S/2,-S/2,S,S);x.restore()};
  x.filter='none';for(const q of c.W){wh(q,.10);const S=q.q.r;x.globalAlpha=.55;x.fillStyle='#0c0a0c';x.beginPath();x.arc(sx(q.cx)+.1*pm,sy(q.cy)-.06*pm,S*pm,0,7);x.fill();x.globalAlpha=1}
  // ばねの腕
  x.lineCap='round';for(const q of c.W){const[ax,ay]=c.g(q.q.x*.72,.02);x.strokeStyle='#17181c';x.lineWidth=pm*.09;x.beginPath();x.moveTo(sx(ax),sy(ay));x.lineTo(sx(q.cx),sy(q.cy));x.stroke()}
  const body=n=>{x.save();x.translate(X,Y);x.rotate(-c.a);x.drawImage(I(`c${k}${n}`),-w/2*pm,-(z+h/2)*pm,w*pm,h*pm);x.restore()};
  body('a');for(const q of c.box){const S=C.bed.r*2*1.24*pm;if(!q.in&&q.x<cx-W/pm)continue;x.save();x.translate(sx(q.x),sy(q.y));x.rotate(-q.a);x.drawImage(I('p'+q.k),-S/2,-S/2,S,S);x.restore()}body('b');for(const q of c.W)wh(q,0)}
const d_k=()=>CARS.indexOf(c.C);
function weather(T){if(!T.air)return;const k=T.air;for(const q of A){const X=q.x*W,Y=q.y*H;if(k==='snow'){x.globalAlpha=.35+.5*q.s;x.fillStyle='#ffffff';x.beginPath();x.arc(X,Y,1+q.s*2,0,7);x.fill()}else if(k==='leaf'){x.save();x.translate(X,Y);x.rotate(q.p);x.scale(1,.3+.7*abs(sin(q.p*1.3)));x.globalAlpha=.9;x.fillStyle=['#c8481c','#e08a24','#e8b03a'][floor(q.s*7)%3];x.beginPath();x.ellipse(0,0,3+q.s*3,2+q.s*1.6,0,0,7);x.fill();x.restore()}else if(k==='ember'){x.globalAlpha=.5+.5*sin(q.p*3);x.fillStyle='#ff9a40';x.beginPath();x.arc(X,Y,.8+q.s*1.3,0,7);x.fill()}else{x.globalAlpha=.10*q.s;x.fillStyle='#f0c890';x.fillRect(X,Y,70*q.s,1.4)}}x.globalAlpha=1}
// ---- 操作。左半分がブレーキ、右半分がアクセル
const T_=new Map();const upd=()=>{let g=0,b=0;for(const v of T_.values())v?g=1:b=1;G.gas=g||K.g;G.brk=b||K.b;ui.ped(G.gas,G.brk)};const K={g:0,b:0};
const dn=e=>{if(G.state!=='play')return;if(e.target.closest?.('button:not(.pd)'))return;audio();T_.set(e.pointerId,e.clientX>W/2);d.tut=1;ui.tip('');upd()};addEventListener('pointerdown',dn);addEventListener('pointermove',e=>{if(T_.has(e.pointerId)&&T_.get(e.pointerId)!==(e.clientX>W/2)){T_.set(e.pointerId,e.clientX>W/2);upd()}});for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(T_.delete(e.pointerId))upd()});
const key=(e,v)=>{const k=e.code;if(e.target.tagName==='INPUT')return;if(['ArrowRight','KeyD','ArrowUp','KeyW','Space'].includes(k)&&G.state==='play'){K.g=v;e.preventDefault();d.tut=1;ui.tip('');upd()}else if(['ArrowLeft','KeyA','ArrowDown','KeyS'].includes(k)&&G.state==='play'){K.b=v;e.preventDefault();upd()}else if(!v){if(K.g||K.b){K.g=K.b=0;upd()}}else if(!e.repeat&&(k==='Escape'||k==='KeyP')){if(G.state==='play')G.pause();else if(G.state==='pause')G.resume();else if(ui.sheetOn)ui.close()}else if(!e.repeat&&k==='Enter'&&G.state==='over')G.again()};addEventListener('keydown',e=>key(e,1));addEventListener('keyup',e=>key(e,0));
addEventListener('blur',()=>{T_.clear();K.g=K.b=0;G.gas=G.brk=0});document.addEventListener('visibilitychange',()=>{if(document.hidden)G.pause()});for(const n of['contextmenu','gesturestart'])document.addEventListener(n,e=>e.preventDefault());cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
function size(){W=innerWidth;H=innerHeight;land=W>H*1.02;dpr=min(devicePixelRatio||1,G.lowq?1.25:2);cv.width=W*dpr;cv.height=H*dpr;skyK='';pm=0;for(const t of TH)t.pat=null;document.body.classList.toggle('land',land);if(c)cam(9)}
let lt=performance.now(),fps=60,ac=0;function loop(now){requestAnimationFrame(loop);const raw=(now-lt)/1000;lt=now;if(raw<=0||G.state==='load'||document.hidden)return;fps=lerp(fps,1/raw,.04);ac+=raw;if(ac>3){ac=0;if(fps<44&&!G.lowq&&!G.lock){G.lowq=1;size()}}if(!G.hold){if(G.state!=='pause')tick(min(.05,raw));draw()}}
Object.assign(G,{tick,draw,size,TH,setCam(a,b,p){cx=a;cy=b;pm=p},view:()=>[cx,cy,pm]});
const ui=G.ui=new UI(G,save);
(async()=>{try{const A0=['fuel','coin0','coin1','p0','p1','p2','cloud'];let n=0;const N=A0.length+9,ok=p=>p.then(()=>ui.load(++n/N));await Promise.all([...A0.map(s=>ok(img(s))),need(d.cur,d.sk).then(()=>{n+=8;ui.load(n/N)})]);W=innerWidth;H=innerHeight;await G.show();G.state='home';ui.home();size();addEventListener('resize',size);for(let i=0;i<20;i++)cam(.2);draw();ui.load(1);document.body.classList.add('ready');lt=performance.now();requestAnimationFrame(loop);ui.connect()}catch(e){console.error(e);ui.fail(e)}})();
