import {THREE,Stage,tex,canvasTex,cloth,wood,phy,std,lathe} from './stage.js';
import * as P from './pool.js';
const {R,L,W}=P,COL=['#f4efe2','#e8b11c','#1f4f9e','#c62f25','#4b2f78','#dc6a1e','#16693f','#7c2026','#17181a'];
const ballTex=n=>canvasTex(1024,512,(x,w,h)=>{x.fillStyle=n<9?COL[n]:COL[0];x.fillRect(0,0,w,h);if(n>8){x.fillStyle=COL[n-8];x.fillRect(0,h*.27,w,h*.46)}if(n)for(const cx of[w*.25,w*.75]){const r=h*.105;x.fillStyle='#f7f3e8';x.beginPath();x.arc(cx,h/2,r,0,7);x.fill();x.fillStyle='#17181a';x.font=`700 ${r*1.5}px Num,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(n,cx,h/2+r*.08);if(n===6||n===9)x.fillRect(cx-r*.3,h/2+r*.64,r*.6,r*.08)}});
export const ballIcon=(n,on=true)=>`<i class="bi ${n>8?'st':''} ${on?'':'off'}" style="--b:${COL[n>8?n-8:n]}"><b>${n}</b></i>`;
export class Game{
  static online='turn';
  constructor(c){this.c=c;const S=c.S;const st=this.st=new Stage(c.el,{quality:S.quality,motion:S.camera!=='calm',exposure:.82});
    c.ui.innerHTML=`<div class="pw" aria-label="強さ"><div class="pwt"><i></i></div><span>引く</span></div><div class="side"><button class="ib" data-b="cam" aria-label="視点を変える"></button><button class="ib sp" data-b="spin" aria-label="打つ位置"><i></i></button></div><div class="spinp" hidden><div class="sb"><i></i></div><p>打つ位置</p><button class="btn sm" data-b="spc">中心に戻す</button></div>`;
    this.q=s=>c.ui.querySelector(s);this.q('[data-b=cam]').textContent='視点';
    this.build();this.p=new P.Pool();this.s=P.newState();this.ang=0;this.pow=0;this.sp=[0,0];this.phase='wait';this.eye=S.camera==='eye'&&st.motion;this.view=S.billiardView==='top'?'top':this.eye||st.w>st.h||S.billiardView==='cue'?'cue':'top';
    st.onSize=()=>{const v=st.cam.fov;st.fov(32);this.fit();st.fov(v)};this.fit();st.cut(st.motion?{...this.top,az:this.top.az+(this.port?0:.9),el:this.port?1.3:.5,r:this.top.r*.8}:this.top);this.fresh=1.2;st.tick=dt=>this.tick(dt);this.input();
    if(c.link){c.link.on(m=>this.net(m));if(c.seat===0){this.p.rack();c.link.send({k:'rack',s:this.p.pack()});this.begin()}}else{this.p.rack();this.begin()}}
  build(){const s=this.st,sc=s.scene,cl={green:'#1c8a5c',blue:'#2a6fa8',wine:'#a03a44',gray:'#6e7a7d'}[this.c.S.clothColor]||'#1c8a5c';s.room(-.8,1,'#66756e');
    s.sun([.7,3.2,.9],{i:3.1,ext:1.75,far:6,soft:5});const f=new THREE.DirectionalLight('#cfe0ff',.5);f.position.set(-2,2,-2);sc.add(f);
    // 台の内側の輪郭(ポケットの丸みつき)
    const X=L+.05,Z=W+.05,cr=.066;
    const shape=new THREE.Shape(),ox=X+.115,oz=Z+.115,q=.08;shape.moveTo(-ox+q,-oz);shape.lineTo(ox-q,-oz);shape.quadraticCurveTo(ox,-oz,ox,-oz+q);shape.lineTo(ox,oz-q);shape.quadraticCurveTo(ox,oz,ox-q,oz);shape.lineTo(-ox+q,oz);shape.quadraticCurveTo(-ox,oz,-ox,oz-q);shape.lineTo(-ox,-oz+q);shape.quadraticCurveTo(-ox,-oz,-ox+q,-oz);
    // 内側の穴: 長方形とポケット円の和集合を角度で歩いて作る
    const pts=[],inR=(x,y)=>Math.abs(x)<X&&Math.abs(y)<Z,pk=P.POCKETS.map((p,i)=>[p[0],p[1],i>3?.064:cr]);
    for(let i=0;i<1440;i++){const t=i/1440*Math.PI*2,c=Math.cos(t),d=Math.sin(t);let r=Math.min(X/Math.abs(c||1e-9),Z/Math.abs(d||1e-9));for(const[a,b,k]of pk){const m=a*c+b*d,D=m*m-a*a-b*b+k*k;if(D>0&&m>0)r=Math.max(r,m+Math.sqrt(D))}pts.push(new THREE.Vector2(c*r,d*r))}
    shape.holes.push(new THREE.Path(pts.reverse()));
    const woodM=wood('#a8694a',1.3,1.3);const rail=s.add(new THREE.ExtrudeGeometry(shape,{depth:.075,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:3,curveSegments:16}),woodM,0,-.041,0);rail.rotation.x=-Math.PI/2;
    // 布
    const bed=new THREE.Shape([[-X-.05,-Z-.05],[X+.05,-Z-.05],[X+.05,Z+.05],[-X-.05,Z+.05]].map(p=>new THREE.Vector2(...p)));pk.forEach(([x,y,r])=>{const h=new THREE.Path();h.absarc(x,y,r-.003,0,Math.PI*2);bed.holes.push(h)});
    const fm=cloth(cl,2.2,2.2,.8);const b=s.add(new THREE.ShapeGeometry(bed,40),fm,0,0,0,{cast:false});b.rotation.x=-Math.PI/2;
    const cm=cloth(cl,3,3,.6);for(const c of P.CUSH){const sh=new THREE.Shape(c.map(p=>new THREE.Vector2(...p)));const m=s.add(new THREE.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:true,bevelSize:.0035,bevelThickness:.004,bevelOffset:-.0035,bevelSegments:3}),cm,0,.003,0);m.rotation.x=-Math.PI/2}
    const lm=std({color:'#1a1512',map:tex('leather',2,1),roughness:.7,side:THREE.DoubleSide}),dark=new THREE.MeshBasicMaterial({color:'#050505'});
    for(const[x,y,r]of pk){s.add(new THREE.CylinderGeometry(r,r*.9,.13,40,1,true),lm,x,-.066,-y,{cast:false});const d=s.add(new THREE.CircleGeometry(r,32),dark,x,-.125,-y,{cast:false});d.rotation.x=-Math.PI/2}
    // 白い目印
    const mk=std({color:'#efe6d0',roughness:.25});for(const s1 of[-1,1]){for(const i of[-3,-2,-1,1,2,3]){const m=s.add(new THREE.CircleGeometry(.0075,20),mk,i*L/4,.0412,s1*(Z+.062),{cast:false});m.rotation.x=-Math.PI/2}for(const i of[-1,0,1]){const m=s.add(new THREE.CircleGeometry(.0075,20),mk,s1*(X+.062),.0412,i*W/2,{cast:false});m.rotation.x=-Math.PI/2}}
    const lin=s.add(new THREE.PlaneGeometry(.0035,W*2-.01),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.22}),-L/2,.0008,0,{cast:false});lin.rotation.x=-Math.PI/2;
    // 台の胴と脚
    s.add(new THREE.BoxGeometry(2*X+.13,.16,2*Z+.13),wood('#8a5239',2,.5),0,-.13-.08,0);for(const x of[-1,1])for(const z of[-1,1])s.add(new THREE.CylinderGeometry(.07,.045,.56,24),woodM,x*(X-.1),-.52,z*(Z-.07));
    for(const x of[-.75,.75])s.model('light.pendant-industrial-lite',[x,1.62,0],.8,0,o=>{o.visible=false;o.traverse(m=>m.castShadow=false);(this.lamps??=[]).push(o)});
    s.model('plant.floor-tall-lite',[2.9,-.8,-2.6],1.1);s.model('chair.lounge-midcentury-lite',[-2.7,-.8,-2.4],1,.8);
    // 球
    const g=new THREE.SphereGeometry(R,40,28);this.m=[];for(let n=0;n<16;n++){const o=s.add(g,phy({map:ballTex(n),roughness:.16,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.1}),0,R,0);o.quaternion.setFromEuler(new THREE.Euler(-1+Math.random()*2,Math.random()*6,Math.random()*2));this.m.push(o)}
    // キュー
    const cue=this.cue=new THREE.Group();sc.add(cue);const cy=(z0,z1,r0,r1,m)=>{const o=s.add(new THREE.CylinderGeometry(r1,r0,z1-z0,24),m,0,0,(z0+z1)/2,{parent:cue});o.rotation.x=Math.PI/2};cy(0,.008,.0062,.0064,std({color:'#2f6f9c',roughness:.9}));cy(.008,.032,.0064,.0066,phy({color:'#f3ecdc',roughness:.3,clearcoat:.5}));cy(.032,.75,.0066,.0105,phy({color:'#e6c48e',map:tex('oak',1,1),roughness:.35,clearcoat:.6}));cy(.75,.78,.0105,.011,std({color:'#c9a24a',metalness:1,roughness:.3}));cy(.78,1.42,.011,.0145,phy({color:'#41241c',roughness:.3,clearcoat:.9}));
    // 狙いの線
    const lm2=o=>new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:o,depthWrite:false});const ln=o=>{const m=s.add(new THREE.PlaneGeometry(1,.0036).translate(.5,0,0).rotateX(-Math.PI/2),lm2(o),0,.0035,0,{cast:false,recv:false});return m};this.aim=[ln(.75),ln(.9),ln(.45)];this.gh=s.add(new THREE.RingGeometry(R-.0035,R,40).rotateX(-Math.PI/2),lm2(.85),0,.0038,0,{cast:false,recv:false});
    this.hr=s.add(new THREE.RingGeometry(R*1.5,R*1.75,48).rotateX(-Math.PI/2),lm2(.8),0,.004,0,{cast:false,recv:false})}
  fit(){const s=this.st,p=s.w<s.h,x=L+.17,z=W+.17,pts=[];for(const a of[-1,1])for(const b of[-1,1])pts.push([a*x,.04,b*z]);s.inset=p?[92,58,96,12]:[70,92,20,92];this.port=p;this.top=p?s.shot(pts,-Math.PI/2,1.56):s.shot(pts,0,1.17)}
  begin(){this.c.turn(this.s.turn);this.hud();this.sync();this.go()}
  hud(){const c=this.c;for(const i of[0,1]){const g=this.s.grp[i],own=this.p.b.filter(b=>b.n&&b.n!==8&&(g===1?b.n<8:b.n>8));c.info(i,g?own.map(b=>ballIcon(b.n,b.on)).join('')+(own.every(b=>!b.on)?ballIcon(8,true):''):'<small>組はまだ未定</small>')}}
  go(){const c=this.c,s=this.s;c.turn(s.turn);this.pow=0;this.sp=[0,0];this.dot();this.tl=c.link?60:0;
    if(s.hand&&!this.p.b[0].on||s.hand&&s.brk){const b=this.p.b[0];if(!b.on){b.on=true;let x=-L/2,y=0;for(let i=0;i<400&&!this.p.free(x,y);i++){x=(Math.random()*2-1)*(L-.1);y=(Math.random()*2-1)*(W-.1)}b.x=x;b.y=y}this.sync()}
    if(s.brk)this.ang=0;else this.ang=(P.options(this.p,s)[0]?.ang??Math.atan2(-this.p.b[0].y,-this.p.b[0].x))+(Math.random()-.5)*.25;
    if(c.mine(s.turn)){this.phase='aim';if(s.hand)c.toast(s.brk?'手玉は線の左側で動かせます':'手玉を指で動かして置けます')}else if(c.mode==='cpu'){this.phase='cpu';this.cpu()}else this.phase='remote'}
  async cpu(){const c=this.c,t0=Date.now();const m=await P.think(this.p,this.s,c.level,undefined,()=>!this.dead);if(!m||this.dead)return;if(m.place){Object.assign(this.p.b[0],{x:m.place[0],y:m.place[1],on:true});this.sync()}if(m.brk)m.ang=Math.atan2(-this.p.b[0].y,L/2-this.p.b[0].x)+(Math.random()-.5)*.02;
    let d=((m.ang-this.ang)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI;const a0=this.ang;await this.anim(700,k=>{this.ang=a0+d*k});this.ang=m.ang;await this.anim(520,k=>{this.pow=m.pow*k});await this.anim(Math.max(0,1500-(Date.now()-t0)),()=>{});this.fire(m)}
  anim(ms,f){return new Promise(r=>{if(ms<=0){f(1);return r()}const t0=performance.now(),s=()=>{if(this.dead)return;const k=Math.min(1,(performance.now()-t0)/ms);f(k<.5?2*k*k:1-2*(1-k)**2);if(k>=1)return r();let u=0;const nx=()=>{if(!u){u=1;s()}};requestAnimationFrame(nx);setTimeout(nx,document.hidden?60:250)};s()})}
  fire(m){if(this.dead)return;const c=this.c;this.before=this.p.clone();this.before.b[0].on=true;const o={ang:m.ang,pow:m.pow,a:m.a||0,b:m.b||0};if(c.link&&c.mine(this.s.turn)){const q=this.p.clone().shoot(o).run(20);c.link.send({k:'shot',...o,cx:this.p.b[0].x,cy:this.p.b[0].y,e:q.pack(),r:q.rec.pot,f:q.rec.first,l:q.rec.rail})}
    {const c=this.p.clone().shoot(o),pl=[];let t=0,k=0;while(c.moving()&&t<16){c.step(1/60);t+=1/60;for(;k<c.rec.ev.length;k++){const e=c.rec.ev[k];if(e[0]==='pot'&&e[1])pl.push({t,n:e[1],k:e[2],big:e[1]===8})}}this.plan=pl;this.rt=0;this.wasBrk=this.s.brk}this.phase='roll';this.q('.spinp').hidden=true;this.p.shoot(o);this.evi=0;this.pow=0}
  net(m){if(m.k==='rack'){this.p.load(m.s);this.begin()}
    else if(m.k==='shot'){const f=()=>{if(this.phase!=='remote'){this.nq=f;return}Object.assign(this.p.b[0],{x:m.cx,y:m.cy,on:true});this.end=m;const a0=this.ang,d=((m.ang-a0)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI;this.phase='cpu';this.anim(450,k=>{this.ang=a0+d*k;this.pow=m.pow*k}).then(()=>this.fire(m))};f()}
    else if(m.k==='pass'){const f=()=>{if(this.phase!=='remote'){this.nq=f;return}this.pass()};f()}}
  pass(){const op=1-this.s.turn;this.s={...this.s,turn:op,hand:true,brk:this.s.brk};this.c.msg('時間切れ');this.go()}
  sync(){this.p.b.forEach((b,i)=>{const m=this.m[i];if(b.on){m.visible=true;m.position.set(b.x,R,-b.y);m.pf=0}else if(!m.pf)m.visible=false})}
  settle(){const c=this.c;if(this.end){this.p.load(this.end.e);Object.assign(this.p.rec,{pot:this.end.r,first:this.end.f,rail:this.end.l});this.end=null}
    this.p.b.forEach((b,i)=>{if(!b.on){this.m[i].pf=0;this.m[i].visible=false}});const s=P.judge(this.before,this.p,this.s);if(s.spot8){P.spot8(this.p);s.spot8=0}const me=this.s.turn;this.s=s;this.sync();this.hud();
    if(s.win>=0){this.phase='over';return c.end(s.win,s.why)}
    if(s.foul){c.snd('foul');c.toast(s.foul);c.msg('ファウル')}else if(s.note==='grp')c.msg(c.names[me]+(s.grp[me]===1?' は 1〜7番':' は 9〜15番'),1);
    this.go();const f=this.nq;this.nq=null;f?.()}
  tick(dt){const p=this.p,s=this.st,c=this.c;
    if(this.phase==='roll'){const big=this.plan?.find(e=>e.big);const slow=s.motion&&big&&big.t>this.rt&&big.t-this.rt<.4?.4:1;this.acc=(this.acc||0)+dt*slow;let n=0;while(this.acc>=1/60&&n++<4){this.acc-=1/60;this.rt+=1/60;const v0=p.b.map(b=>[b.wx,b.wy,b.wz]);p.step(1/60);p.b.forEach((b,i)=>{const[x,y,z]=v0[i],w=Math.hypot(x,y,z);if(w>.01){const q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(x/w,z/w,-y/w),w/60);this.m[i].quaternion.premultiply(q)}})}
      const ev=p.rec.ev;for(;this.evi<ev.length;this.evi++){const[k,v,h]=ev[this.evi];if(k==='hit'&&v>.03)c.snd('ball',Math.min(1,.12+v*.28),.94+Math.random()*.12);if(k==='rail'&&v>.1)c.snd('rail',Math.min(.7,v*.18));if(k==='cue'){c.snd('cue',.35+v*.6);if(v>.7)s.kick(v*.008)}if(k==='pot'){c.snd('pot',.9);const m=this.m[v],P0=P.POCKETS[h];m.pf=1;m.tg=[P0[0],-P0[1]];m.vy=0;m.t=0}}
      p.b.forEach((b,i)=>{const m=this.m[i];if(b.on)m.position.set(b.x,R,-b.y);else if(m.pf&&m.visible){m.t+=dt;const a=1-Math.exp(-14*dt);m.position.x+=(m.tg[0]-m.position.x)*a;m.position.z+=(m.tg[1]-m.position.z)*a;m.vy-=5*dt;m.position.y+=m.vy*dt;if(m.position.y<-.12)m.visible=false}});
      if(!p.moving()&&this.m.every(m=>!m.pf||!m.visible)){this.phase='wait';setTimeout(()=>!this.dead&&this.settle(),250)}}
    const aim=['aim','cpu'].includes(this.phase),b=p.b[0];this.cue.visible=aim&&b.on;this.aim.forEach(a=>a.visible=false);this.gh.visible=false;this.hr.visible=this.phase==='aim'&&this.s.hand;
    if(aim&&b.on){const dx=Math.cos(this.ang),dy=Math.sin(this.ang),k=R*1.25+this.pow*.24,sx=this.sp[0]*R,sy=this.sp[1]*R;this.hr.position.set(b.x,.004,-b.y);this.cue.position.set(b.x-dx*k+dy*sx,R+.006+sy,-(b.y-dy*k-dx*sx));this.cue.rotation.set(0,Math.atan2(-dx,dy),0);this.cue.rotateX(-.055);this.line(b,dx,dy,this.phase!=='aim');if(this.phase==='aim'&&this.tl){this.tl-=dt;c.clock(Math.ceil(this.tl));if(this.tl<=0){this.tl=0;this.phase='remote';c.link.send({k:'pass'});this.pass()}}else if(this.phase!=='aim')c.clock(0)}else c.clock(0);
    this.camera(dt,aim)}
  // 狙い → 球を追う → 落ちるポケットへ寄る
  camera(dt,aim){if(this.eye&&this.view==='cue')return this.stand(dt,aim);this.st.fov(32);if(this.st.hd){this.st.hd=null;this.st.cut(this.top)}this.track(dt,aim)}
  // プレイヤーの目線。台のまわりを歩く → 身をかがめて狙う → 体を起こして球を目で追う
  stand(dt,aim){const s=this.st,p=this.p,b=p.b[0],X=L+.48,Y=W+.48,port=s.w<s.h,own=this.c.mine(this.s.turn),wrap=a=>((a+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;s.fov(port?54:39);
    const at=t=>{const c=Math.cos(t),q=Math.sin(t),r=1/Math.pow(Math.pow(Math.abs(c/X),6)+Math.pow(Math.abs(q/Y),6),1/6);return[c*r,q*r]};
    const dx=Math.cos(this.ang),dy=Math.sin(this.ang),B=b.on?[b.x,b.y]:this.lastB||[0,0];if(b.on)this.lastB=B;
    const tx=dx>0?(-X-B[0])/-dx:(X-B[0])/-dx,ty=dy>0?(-Y-B[1])/-dy:(Y-B[1])/-dy,t=Math.min(Math.abs(dx)<1e-6?9:tx,Math.abs(dy)<1e-6?9:ty),th=Math.atan2(B[1]-dy*t,B[0]-dx*t);
    if(this.th==null){this.th=th+.9;this.tv=0;this.ln=0;this.lv=0}
    let gt=this.th,gl=0,Tt=1.25;if(aim&&b.on){if(own){gt=th;const far=Math.abs(wrap(th-this.th));if(this.walk&&far<.16)this.walk=false;gl=this.walk?0:this.s.hand&&!this.pow&&!this.set?.35:1;if(!this.walk)Tt=.35}else{const far=wrap(this.th-th);if(Math.abs(far)<1.1)gt=th+(far<0?-1.25:1.25)}}
    else if(this.phase==='roll'){this.walk=true;this.set=false;gl=this.rt<.45&&own?1:0}
    const sm=(c,v,g,T)=>{const w=2/T,x=w*dt,e=1/(1+x+.48*x*x+.235*x*x*x),d=c-g,q=(v+w*d)*dt;return[g+(d+q)*e,(v-w*q)*e]};if(dt>0){const g=this.th+wrap(gt-this.th);[this.th,this.tv]=sm(this.th,this.tv,g,Tt);[this.ln,this.lv]=sm(this.ln,this.lv,gl,gl>this.ln?.75:1)}
    if(aim&&b.on)this.bend=[b.x-dx*(port?.92:.74),(port?.36:.27)-this.pow*.03,b.y-dy*(port?.92:.74),dx,dy,b.x,b.y];
    const S=at(this.th),k=this.ln*this.ln*(3-2*this.ln),n=this.bend||[...at(this.th),0],E=[S[0]+(n[0]-S[0])*k,.84+(n[1]-.84)*k,S[1]+(n[2]-S[1])*k];
    // 見るところ
    let G,Tl=.45;if(this.phase==='roll'){const soon=this.plan?.find(e=>e.t>this.rt-.35&&e.t<this.rt+.7),m=p.b.filter(o=>o.on&&(o.vx||o.vy));if(soon){const q=P.POCKETS[soon.k],o=p.b[soon.n];G=o.on?[o.x,o.y]:[q[0],q[1]]}else if(m.length){let w=0,x=0,y=0;for(const o of m){const v=.15+Math.hypot(o.vx,o.vy);w+=v;x+=o.x*v;y+=o.y*v}G=[x/w,y/w]}else G=B;Tl=this.rt<.25?.3:.38}
    else if(aim&&own){const d=Math.min(1.5,this.look||1),f=.28+d*.42;G=[B[0]+dx*f*k,B[1]+dy*f*k];Tl=this.walk?.8:.16}else if(aim)G=[B[0]+dx*.35,B[1]+dy*.35];else G=[B[0]*.7,B[1]*.7];
    this.lamps?.forEach(l=>l.visible=true);s.gaze([E[0],E[1],-E[2]],[G[0],k*.02,-G[1]],dt,.12,Tl)}
  track(dt,aim){const s=this.st,p=this.p,b=p.b[0],P3=(x,y)=>[x,R,-y],cue=this.view==='cue',mv=s.motion;let g=this.top,T=.5,Ta;
    if(aim&&b.on&&cue){const dx=Math.cos(this.ang),dy=Math.sin(this.ang),d=Math.max(.35,Math.min(1.7,this.look||1)),k=Math.min(1,(d-.35)/1.2),q=this.pow||0;g=s.shot([P3(b.x-dx*.2,b.y-dy*.2),P3(b.x,b.y),P3(b.x+dx*d,b.y+dy*d),P3(b.x+dx*d-dy*.2,b.y+dy*d+dx*.2),P3(b.x+dx*d+dy*.2,b.y+dy*d-dx*.2)],Math.atan2(-dx,dy),(.56-.2*k)-(mv?q*.07:0),{min:.95,max:s.w<s.h?2.7:2.1});if(mv)g.r*=1+q*.1;T=this.phase==='cpu'||this.fresh>0?.75:.42;Ta=this.fresh>0?.75:.13;this.fresh=Math.max(0,(this.fresh||0)-dt);this.az0=g.az}
    else if(this.phase==='roll'||this.phase==='wait'){this.fresh=.9;const t=this.rt||0,n=this.plan?.find(e=>e.t>t-.45&&e.t<t+.85&&(e.big||cue&&!this.wasBrk));const az0=this.az0??0;
      if(n&&mv&&this.phase==='roll'){const P0=P.POCKETS[n.k],o=p.b[n.n],l=Math.hypot(P0[0],P0[1]*1.6),ox=P0[0]/l,oy=P0[1]*1.6/l,x=o.on?o.x:P0[0],y=o.on?o.y:P0[1];g=s.shot([P3(P0[0],P0[1]),P3(x,y),P3(P0[0]-ox*.3,P0[1]-oy*.3)],Math.atan2(-ox,oy)+.35,.5,{min:.95,max:1.7});T=Ta=.5}
      else if(cue){const m=p.b.filter(o=>o.on&&(o.vx||o.vy));if(t<.28||!mv){g=mv?{...s.k,el:s.k.el+.02}:{...s.k,el:.62,r:Math.max(s.k.r,1.9)};T=.6}else{const pts=(m.length?m:p.b.filter(o=>o.on&&o.n<1)).map(o=>P3(o.x,o.y));if(b.on)pts.push(P3(b.x,b.y));g=pts.length?s.shot(pts,az0+.28,.72,{min:1.7,max:3.6}):{...s.k};T=.95}}
      else if(mv&&this.phase==='roll'&&!this.wasBrk){const m=p.b.filter(o=>o.on&&(o.vx||o.vy));if(m.length){const q=s.shot(m.map(o=>P3(o.x,o.y)),this.top.az,this.top.el),z=Math.max(.9,Math.min(1,q.r/this.top.r+.45)),f=(1-z)*1.2;g={...this.top,r:this.top.r*z,x:this.top.x+(q.x-this.top.x)*f,z:this.top.z+(q.z-this.top.z)*f}}T=1.1}}
    else if(this.phase==='over'){g={...s.k,az:s.k.az+.12,el:.55,r:2.6,x:0,y:0,z:0};T=2}
    else if(cue)g={...s.k};
    this.lamps?.forEach(l=>l.visible=cue&&s.cam.position.y<1.15);s.follow(g,dt,T,Ta??T)}
  line(b,dx,dy,mute){const p=this.p;let best=1e9,hit=null;for(const o of p.b){if(!o.on||!o.n)continue;const x=o.x-b.x,y=o.y-b.y,t=x*dx+y*dy;if(t<=0)continue;const q=x*x+y*y-t*t;if(q>=4*R*R)continue;const d=t-Math.sqrt(4*R*R-q);if(d<best){best=d;hit=o}}
    let w=1e9;if(dx)w=Math.min(w,((dx>0?L-R:-L+R)-b.x)/dx);if(dy)w=Math.min(w,((dy>0?W-R:-W+R)-b.y)/dy);if(w<best){best=Math.max(0,w);hit=null}
    this.look=best;if(mute)return;const set=(m,x,y,a,l)=>{m.visible=l>.001;m.position.x=x;m.position.z=-y;m.rotation.y=a;m.scale.x=l},gx=b.x+dx*best,gy=b.y+dy*best,g=this.c.S.aimGuide;set(this.aim[0],b.x+dx*R,b.y+dy*R,this.ang,Math.max(0,(g==='short'?Math.min(best,.35):best)-R*2));if(g==='short')return;this.gh.visible=true;this.gh.position.x=gx;this.gh.position.z=-gy;
    const ok=!hit||P.legal(p,this.s,hit.n)||this.s.brk;this.gh.material.color.set(ok?'#ffffff':'#ff7a5c');
    if(hit&&g!=='mid'){const nx=(hit.x-gx)/(2*R),ny=(hit.y-gy)/(2*R),c=dx*nx+dy*ny;set(this.aim[1],hit.x+nx*R,hit.y+ny*R,Math.atan2(ny,nx),.06+.24*c);const tx=dx-c*nx,ty=dy-c*ny,tl=Math.hypot(tx,ty);if(tl>.02)set(this.aim[2],gx+tx/tl*R,gy+ty/tl*R,Math.atan2(ty,tx),.2*tl)}}
  dot(){const i=this.q('.sp i'),j=this.q('.sb i');for(const e of[i,j]){e.style.left=50+this.sp[0]*80+'%';e.style.top=50-this.sp[1]*80+'%'}}
  input(){const cv=this.st.canvas,me=()=>this.phase==='aim';let d=null;const grd=e=>{const g=this.st.ray(e,R);return g&&[g[0],-g[1]]};
    cv.onpointerdown=e=>{if(!me())return;cv.setPointerCapture(e.pointerId);const g=grd(e),b=this.p.b[0];d={x:e.clientX,y:e.clientY,g,a:this.ang,mv:0};if(this.s.hand&&g&&Math.hypot(g[0]-b.x,g[1]-b.y)<.11)d.ball=[g[0]-b.x,g[1]-b.y]};
    cv.onpointermove=e=>{if(!d||!me())return;const g=grd(e),b=this.p.b[0];d.mv+=Math.abs(e.clientX-d.x)+Math.abs(e.clientY-d.y);
      if(d.ball&&g){let x=Math.max(-L+R,Math.min(this.s.brk?-L/2:L-R,g[0]-d.ball[0])),y=Math.max(-W+R,Math.min(W-R,g[1]-d.ball[1]));if(this.p.free(x,y)){b.x=x;b.y=y;this.sync()}}
      else if(this.view==='cue')this.set=true,this.ang-=(e.clientX-d.x)*.0032*(e.shiftKey?.2:1);else if(g&&d.g){const a=Math.atan2(g[1]-b.y,g[0]-b.x)-Math.atan2(d.g[1]-b.y,d.g[0]-b.x);const r=Math.hypot(g[0]-b.x,g[1]-b.y);if(r>.06)this.ang+=((a+3*Math.PI)%(2*Math.PI)-Math.PI)*(e.shiftKey?.2:.75);d.g=g}d.x=e.clientX;d.y=e.clientY};
    cv.onpointerup=e=>{if(d&&!d.ball&&d.mv<6&&me()&&d.g){const b=this.p.b[0];if(this.view==='top')this.ang=Math.atan2(d.g[1]-b.y,d.g[0]-b.x)}d=null};cv.onpointercancel=()=>d=null;
    const pw=this.q('.pw'),bar=this.q('.pwt'),kn=this.q('.pwt i');let on=0;const show=()=>{bar.style.setProperty('--p',this.pow)};pw.onpointerdown=e=>{if(!me())return;on=e.clientY;pw.setPointerCapture(e.pointerId);pw.classList.add('on')};pw.onpointermove=e=>{if(!on||!me())return;this.set=true;this.pow=Math.max(0,Math.min(1,(e.clientY-on)/(bar.clientHeight*.8)));show()};
    pw.onpointerup=pw.onpointercancel=e=>{if(!on)return;on=0;pw.classList.remove('on');const w=this.pow;this.pow=0;show();if(e.type==='pointerup'&&w>.04&&me())this.fire({ang:this.ang,pow:w,a:this.sp[0],b:this.sp[1]})};
    this.key=e=>{if(!me()||e.target.closest?.('input'))return;const k=e.shiftKey?.002:.012;if(e.key==='ArrowLeft')this.ang+=k;else if(e.key==='ArrowRight')this.ang-=k;else return;e.preventDefault()};addEventListener('keydown',this.key);
    this.c.ui.onclick=e=>{const b=e.target.closest('[data-b]')?.dataset.b;if(b==='cam'){this.st.hd=null;this.view=this.view==='top'?'cue':'top';this.c.snd('tap')}if(b==='spin'){const x=this.q('.spinp');x.hidden=!x.hidden;this.c.snd('tap')}if(b==='spc'){this.sp=[0,0];this.dot()}};
    const sb=this.q('.sb'),mv=e=>{const r=sb.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=1-(e.clientY-r.top)/r.height*2;const l=Math.hypot(x,y);if(l>.75){x*=.75/l;y*=.75/l}this.sp=[x*.62,y*.62];this.dot()};sb.onpointerdown=e=>{sb.setPointerCapture(e.pointerId);mv(e);sb.onpointermove=mv};sb.onpointerup=()=>sb.onpointermove=null}
  destroy(){this.dead=true;removeEventListener('keydown',this.key);this.st.destroy()}
}
