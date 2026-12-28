import {THREE,Stage,tex,canvasTex,wood,phy,std,lathe} from './stage.js';
// 台は x:±W z:±L。手前(z>0)が自分
export const W=.6,L=1.1,PR=.053,MR=.078,GW=.215,MAXV=4.6,CORN=.16;
export const LV=[{v:.36,see:.08,atk:.12,err:.28,hit:.5},{v:.54,see:.18,atk:.2,err:.21,hit:.58},{v:.7,see:.28,atk:.27,err:.17,hit:.62},{v:.98,see:.45,atk:.36,err:.12,hit:.68},{v:2.3,see:.95,atk:.75,err:.02,hit:1}];
export class Sim{
  constructor(){this.p={x:0,z:.3,vx:0,vz:0};this.m=[{x:0,z:.8,tx:0,tz:.8,vx:0,vz:0},{x:0,z:-.8,tx:0,tz:-.8,vx:0,vz:0}]}
  clampM(i,x,z){const s=i?-1:1;x=Math.max(-W+MR,Math.min(W-MR,x));z=s*Math.max(MR*.6,Math.min(L-MR,z*s));return[x,z]}
  move(i,h,mv=7){const m=this.m[i],dx=m.tx-m.x,dz=m.tz-m.z,d=Math.hypot(dx,dz),k=d>mv*h?mv*h/d:1;const nx=m.x+dx*k,nz=m.z+dz*k;m.vx=m.vx*.5+(nx-m.x)/h*.5;m.vz=m.vz*.5+(nz-m.z)/h*.5;m.x=nx;m.z=nz}
  puck(h,ev){const p=this.p;p.x+=p.vx*h;p.z+=p.vz*h;const f=1-.22*h;p.vx*=f;p.vz*=f;const inG=Math.abs(p.x)<GW-PR*.55;
    if(Math.abs(p.x)>W-PR){p.x=Math.sign(p.x)*(W-PR);if(p.vx*p.x>0){ev?.('wall',Math.abs(p.vx));p.vx*=-.9}}
    if(Math.abs(p.z)>L-PR){if(inG||Math.abs(p.z)>L-PR*.3&&Math.abs(p.x)<GW){if(Math.abs(p.z)>L+PR)return p.z>0?'g0':'g1';const e=GW-PR;if(Math.abs(p.x)>e){p.x=Math.sign(p.x)*e;p.vx*=-.6}}else{p.z=Math.sign(p.z)*(L-PR);if(p.vz*p.z>0){ev?.('wall',Math.abs(p.vz));p.vz*=-.9}}}
    const cx=Math.abs(p.x)-(W-CORN),cz=Math.abs(p.z)-(L-CORN);if(cx>0&&cz>0){const d=Math.hypot(cx,cz),r=CORN-PR;if(d>r){const nx=Math.sign(p.x)*cx/d,nz=Math.sign(p.z)*cz/d;p.x-=nx*(d-r);p.z-=nz*(d-r);const v=p.vx*nx+p.vz*nz;if(v>0){p.vx-=1.9*v*nx;p.vz-=1.9*v*nz;ev?.('wall',v)}}}
    for(const m of this.m){const dx=p.x-m.x,dz=p.z-m.z,d=Math.hypot(dx,dz);if(d<PR+MR&&d>0){const nx=dx/d,nz=dz/d;p.x=m.x+nx*(PR+MR);p.z=m.z+nz*(PR+MR);const v=(p.vx-m.vx)*nx+(p.vz-m.vz)*nz;if(v<0){p.vx-=1.88*v*nx;p.vz-=1.88*v*nz;ev?.('hit',-v)}}}
    p.x=Math.max(-W+PR,Math.min(W-PR,p.x));const v=Math.hypot(p.vx,p.vz);if(v>MAXV){p.vx*=MAXV/v;p.vz*=MAXV/v}return null}
  // CPU(奥側)
  cpu(h,lv){const V=LV[lv],m=this.m[1],p=this.p;this.ct=(this.ct||0)-h;if(this.ct<=0){this.ct=.12+(1-V.see)*.35;this.ce=[(Math.random()*2-1)*V.err,(Math.random()*2-1)*V.err];this.ca=Math.random()<V.atk}
    let sp=V.v,tx,tz;const near=p.z<-.02,slow=Math.hypot(p.vx,p.vz)<1.1;
    if(near&&(slow||this.ca)&&p.z>m.z+.02&&p.vz>-1.6){const gx=(Math.random()*2-1)*.02-p.x*.35,dx=gx-p.x,dz=L-p.z,d=Math.hypot(dx,dz);if(Math.hypot(p.x-m.x,p.z-m.z)>PR+MR+.09){tx=p.x-dx/d*.2+this.ce[0];tz=p.z-dz/d*.2}else{tx=p.x+dx/d*.12+this.ce[0]*.5;tz=p.z+dz/d*.12;sp=V.v*V.hit*1.5}}
    else if(near&&p.z<=m.z+.02){tx=p.x>0?p.x-.22:p.x+.22;tz=-L+MR;}
    else{let x=p.x;if(p.vz<-.2){const t=(-.86-p.z)/p.vz;x=p.x+p.vx*t*V.see;const w=W-PR;while(Math.abs(x)>w)x=Math.sign(x)*2*w-x}tx=Math.max(-GW-.05,Math.min(GW+.05,x*(p.vz<-.2?1:.45)))+this.ce[0];tz=-.86}
    [m.tx,m.tz]=this.clampM(1,tx,tz);this.move(1,h,sp)}
}
export class Game{
  static online='rt';
  constructor(c){this.c=c;const st=this.st=new Stage(c.el,{quality:c.S.quality,motion:c.S.camera!=='calm',exposure:.78});this.eye=c.S.camera==='eye'&&st.motion&&c.mode!=='local';this.s=new Sim();this.score=[0,0];this.goal=c.opt.goal||7;this.phase='wait';this.own=true;this.build();st.onSize=()=>this.fit();this.fit();st.cut(st.motion&&c.mode!=='local'?{...this.cam,az:.95,el:.36,r:this.cam.r*.62}:this.cam);this.lead=1.1;st.tick=dt=>this.tick(dt);this.input();
    if(c.link){c.link.on(m=>this.net(m));this.tx=0}this.info();c.msg('スタート');setTimeout(()=>!this.dead&&this.serve(Math.random()<.5&&!c.link?0:c.link?c.seat:0),900)}
  // sideは自分から見た側(0:自分 1:相手)。得点は席順で数える
  idx(side){return this.c.link&&this.c.seat?1-side:side}
  info(){for(const i of[0,1])this.c.info(i,`<b class="big num">${this.score[i]}</b>`)}
  build(){const s=this.st;s.room(-.82,1,'#5f6d72');s.sun([.9,3.4,.8],{i:3,ext:1.7,far:6,soft:5});const f=new THREE.DirectionalLight('#cfe0ff',.5);f.position.set(-2,2,-1);s.scene.add(f);
    const t=canvasTex(1024,1878,(x,w,h)=>{x.fillStyle='#eef2f3';x.fillRect(0,0,w,h);const k=w/(2*W);x.fillStyle='#9aa8ad';for(let i=0;i<30;i++)for(let j=0;j<55;j++){x.beginPath();x.arc((i+.5)*w/30,(j+.5)*h/55,2,0,7);x.fill()}
      x.save();x.translate(w/2,h/2);x.fillStyle='#c6d2d8';x.font='italic 800 190px Logo,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('NICE',0,-72);x.fillText('SHOT',0,92);x.restore();
      x.strokeStyle='#c4342b';x.lineWidth=13;x.beginPath();x.arc(w/2,h/2,.23*k,0,7);x.stroke();x.fillStyle='#c4342b';x.fillRect(0,h/2-7,w,14);x.beginPath();x.arc(w/2,h/2,18,0,7);x.fill();x.strokeStyle='#1f55a0';x.fillStyle='#1f55a0';for(const q of[.29,.71])x.fillRect(0,h*q-6,w,12);x.lineWidth=11;for(const[y,a,b]of[[0,0,Math.PI],[h,Math.PI,0]]){x.beginPath();x.arc(w/2,y,(GW+.05)*k,a,b);x.fillStyle='rgba(31,85,160,.13)';x.fill();x.stroke()}});
    const m=phy({color:'#e4efff',map:t,roughness:.2,clearcoat:.8,clearcoatRoughness:.08});const p=s.add(new THREE.PlaneGeometry(2*W,2*L),m,0,0,0,{cast:false});p.rotation.x=-Math.PI/2;
    // 枠: 角丸の内側
    const rr=(sh,w,l,r)=>{sh.moveTo(-w+r,-l);sh.lineTo(w-r,-l);sh.absarc(w-r,-l+r,r,-Math.PI/2,0);sh.lineTo(w,l-r);sh.absarc(w-r,l-r,r,0,Math.PI/2);sh.lineTo(-w+r,l);sh.absarc(-w+r,l-r,r,Math.PI/2,Math.PI);sh.lineTo(-w,-l+r);sh.absarc(-w+r,-l+r,r,Math.PI,Math.PI*1.5);return sh};
    const o=rr(new THREE.Shape(),W+.1,L+.1,.2);o.holes.push(rr(new THREE.Path(),W+.004,L+.004,CORN));const ex=(sh,d,y,mt,b=.006)=>{const q=s.add(new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelOffset:-b,bevelSegments:3,curveSegments:24}),mt,0,y,0);q.rotation.x=-Math.PI/2;return q};
    ex(o,.052,-.006,phy({color:'#22292d',roughness:.45,clearcoat:.4}));const al=rr(new THREE.Shape(),W+.016,L+.016,CORN+.01);al.holes.push(rr(new THREE.Path(),W,L,CORN));ex(al,.05,.001,std({color:'#c3cbcd',metalness:.9,roughness:.32}),.002);
    ex(rr(new THREE.Shape(),W+.1,L+.1,.2),.2,-.212,wood('#8f5b41',1,1));for(const x of[-1,1])for(const z of[-1,1])s.add(new THREE.BoxGeometry(.09,.62,.09),std({color:'#22292d',roughness:.5}),x*(W-.02),-.52,z*(L-.12));
    for(const z of[-1,1]){s.add(new THREE.BoxGeometry(GW*2,.034,.024),new THREE.MeshBasicMaterial({color:'#050707'}),0,.018,z*(L+.0045),{cast:false});s.add(new THREE.BoxGeometry(GW*2+.05,.022,.05),phy({color:z>0?'#c8322a':'#1e58a8',roughness:.3,clearcoat:.6}),0,.061,z*(L+.04))}
    const mal=col=>{const g=lathe([[0,.108],[.026,.106],[.029,.088],[.026,.04],[.034,.03],[.058,.03],[.064,.046],[.074,.046],[MR,.034],[MR,.008],[.07,.002],[0,.002]],.01,72);return s.add(g,phy({color:col,roughness:.2,clearcoat:.9,clearcoatRoughness:.06}))};this.mm=[mal('#c8322a'),mal('#1e58a8')];
    this.pm=s.add(lathe([[0,.013],[.036,.013],[.04,.017],[.049,.017],[PR,.013],[PR,.004],[.05,.001],[0,.001]],.003,64),phy({color:'#e39a17',roughness:.25,clearcoat:.7}));
    s.model('plant.floor-tall-lite',[-2.6,-.82,-2.9],1.1);s.model('chair.lounge-midcentury-lite',[2.4,-.82,-2.7],1,-.7)}
  fit(){const st=this.st,p=st.w<st.h,l=this.c.mode==='local',pts=[];for(const x of[-W-.11,W+.11])for(const z of[-L-.11,L+.11])pts.push([x,.05,z]);st.inset=p?(l?[74,8,74,8]:[88,8,26,8]):[l?18:18,l?170:170,18,170];this.cam=st.shot(pts,0,l?1.561:p?.94:.8);st.fixed(this.cam);this.port=p}
  serve(side){const p=this.s.p;p.x=0;p.z=side?-.28:.28;p.vx=p.vz=0;this.own=!this.c.link||side===0;this.phase='play';this.pm.visible=true;this.idle=0}
  scored(side){const c=this.c,i=this.idx(1-side);this.score[i]++;this.info();c.snd('goal');this.gs=side;this.gc=.85;this.st.kick(.012);this.phase='wait';this.pm.visible=false;const w=this.score[i]>=this.goal;c.msg('ゴール');if(w){this.phase='over';setTimeout(()=>!this.dead&&c.end(i,`${this.score[0]} 対 ${this.score[1]}`),900)}else setTimeout(()=>!this.dead&&this.serve(side),this.st.motion&&c.mode!=='local'?1350:1000)}
  net(m){const s=this.s,o=s.m[1];if(m.k==='s'){o.tx=-m.m[0];o.tz=-m.m[1];if(m.p&&!this.own){this.rp=[-m.p[0],-m.p[1],-m.p[2],-m.p[3]];this.rt=0}}
    else if(m.k==='give'){Object.assign(s.p,{x:-m.p[0],z:-m.p[1],vx:-m.p[2],vz:-m.p[3]});this.own=true;this.rp=null}
    else if(m.k==='goal'){this.rp=null;this.scored(1)}}
  tick(dt){const s=this.s,c=this.c,p=s.p,ev=(k,v)=>{if(k==='hit'&&v>4.2)this.st.kick(.004);if(v>.12)c.snd(k==='hit'?'mallet':'puck',Math.min(1,.1+v*.22),.92+Math.random()*.16)};const n=8,h=dt/n;if(dt>0)for(let i=0;i<n;i++){this.keys(h);s.move(0,h);if(c.mode==='cpu')s.cpu(h,c.level);else s.move(1,h,c.link?12:7);if(this.phase==='play'){if(this.own){const g=s.puck(h,ev);if(g){const side=g==='g0'?0:1;if(c.link){if(side===0){c.link.send({k:'goal'});this.scored(0);break}}else{this.scored(side);break}}if(c.link&&p.z<-.01&&p.vz<0){this.own=false;this.rp=null;c.link.send({k:'give',p:[p.x,p.z,p.vx,p.vz]})}}else{if(this.rp){this.rt+=h;const r=this.rp;const x=r[0]+r[2]*this.rt,z=r[1]+r[3]*this.rt;p.vx=r[2];p.vz=r[3];p.x+=p.vx*h;p.z+=p.vz*h;p.x+=(x-p.x)*.06;p.z+=(z-p.z)*.06;p.x=Math.max(-W+PR,Math.min(W-PR,p.x));p.z=Math.max(-L+PR,p.z)}else s.puck(h)}}}
    // 動かないまま届かない場所にあるときの救済
    if(this.phase==='play'&&this.own&&!c.link){if(Math.hypot(p.vx,p.vz)<.02)this.idle+=dt;else this.idle=0;if(this.idle>6){this.idle=0;p.vz=p.z<0?.25:-.25}}
    if(c.link&&(this.tx+=dt)>.033){this.tx=0;const m=s.m[0];c.link.fast({k:'s',m:[+m.x.toFixed(3),+m.z.toFixed(3)],p:this.own&&this.phase==='play'?[p.x,p.z,p.vx,p.vz].map(v=>+v.toFixed(3)):0})}
    s.m.forEach((m,i)=>this.mm[i].position.set(m.x,0,m.z));this.pm.position.set(p.x,.001,p.z);this.camera(dt)}
  // 試合中は少しだけパックへ寄り、ゴールでは口元へ寄る
  camera(dt){if(this.eye)return this.player(dt);this.track(dt)}
  player(dt){const st=this.st,p=this.s.p,m=this.s.m[0],q=this.port;st.fov(q?62:48);this.lead=Math.max(0,this.lead-dt);const reach=(L-m.z)/L,H=q?[1.32,2.02]:[.98,1.86];let E=[m.x*.3,H[0]-reach*.07,H[1]-reach*.16],G=[m.x*.1+p.x*.2,0,(q?.12:.1)+p.z*.13],Te=.34,Tl=.2;
    if(!st.hd)st.gaze([-.5,H[0]+.45,H[1]+1.5],[0,0,-.5],0);
    if(this.lead>0){Te=1.05;Tl=.8;G=[0,0,.1]}
    if(this.phase==='over'){E=[0,H[0]+.3,H[1]+.5];G=[0,0,0];Te=1.6;Tl=1.2}else if(this.gc>0){this.gc-=dt;if(this.gs){E[1]-=.06;E[2]-=.3;G=[p.x*.6,0,-L*.8]}else{E[1]-=.02;G=[p.x*.8,0,L*.86]}Te=.6;Tl=.3}
    st.gaze(E,G,dt,Te,Tl);this.repoint?.()}
  track(dt){const st=this.st,b=this.cam,p=this.s.p;if(this.c.mode==='local'||!st.motion)return st.follow(b,dt,.3);let g=b,T=.5;this.lead=Math.max(0,this.lead-dt);if(this.phase==='over'){g={...st.k,az:st.k.az+.1,el:.6};T=2}else if(this.gc>0){this.gc-=dt;const z=this.gs?-1:1;g={x:p.x*.5,y:.02,z:z*(L-.06),az:(p.x>0?-1:1)*(this.gs?.42:.25),el:this.gs?.5:.62,r:this.gs?1.35:1.5};T=.42}else if(this.lead>0)T=1.15;else if(this.phase==='play'){const v=Math.hypot(p.vx,p.vz);g={...b,x:b.x+p.x*.1,z:b.z+p.z*.07,r:b.r*(.985-(p.z<-.5?.035:0)),az:-p.x*.05};T=v>2.5?.7:.95}st.follow(g,dt,T)}

  keys(h){const k=this.kd;if(!k)return;const f=(i,a,b,u,d)=>{const x=(k[b]?1:0)-(k[a]?1:0),z=(k[d]?1:0)-(k[u]?1:0);if(!x&&!z)return;const m=this.s.m[i],v=1.9*h/Math.hypot(x,z);[m.tx,m.tz]=this.s.clampM(i,m.x+x*v*3,m.z+z*v*3);const d2=Math.hypot(m.tx-m.x,m.tz-m.z);if(d2>v){m.tx=m.x+(m.tx-m.x)*v/d2;m.tz=m.z+(m.tz-m.z)*v/d2}};if(this.c.mode==='local'){f(0,'ArrowLeft','ArrowRight','ArrowUp','ArrowDown');f(1,'KeyA','KeyD','KeyW','KeyS')}else f(0,'ArrowLeft','ArrowRight','ArrowUp','ArrowDown')}
  input(){const cv=this.st.canvas,id=new Map(),set=e=>{this.ev??=new Map();this.ev.set(e.pointerId,{pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY,pointerType:e.pointerType});const g=this.st.ray(e,.03,this.eye?undefined:this.st.ctl);if(!g)return;const i=id.get(e.pointerId);if(i==null)return;const off=e.pointerType==='touch'&&this.c.mode!=='local'?.09:0;[this.s.m[i].tx,this.s.m[i].tz]=this.s.clampM(i,g[0],g[1]-off)};
    this.repoint=()=>{for(const[i,e]of this.ev||[])id.has(i)?set(e):this.ev.delete(i)};
    cv.onpointerdown=e=>{const g=this.st.ray(e,.03,this.st.ctl);if(!g)return;id.set(e.pointerId,this.c.mode==='local'&&g[1]<0?1:0);set(e)};cv.onpointermove=e=>{if(e.pointerType==='mouse'&&!id.has(e.pointerId)){if(this.c.mode==='local')return;id.set(e.pointerId,0)}set(e)};cv.onpointerup=cv.onpointercancel=e=>{if(e.pointerType!=='mouse'||this.c.mode==='local')id.delete(e.pointerId)};
    this.kd={};this.kf=e=>{if(/^(Arrow|Key[WASD])/.test(e.code)&&!e.target.closest?.('input')){this.kd[e.code]=e.type==='keydown';e.preventDefault()}};addEventListener('keydown',this.kf);addEventListener('keyup',this.kf)}
  destroy(){this.dead=true;removeEventListener('keydown',this.kf);removeEventListener('keyup',this.kf);this.st.destroy()}
}
