import {THREE,Stage,tex,canvasTex,wood,phy,std,lathe} from './stage.js';
// 台の上面が y=0。x:±W z:±L。手前(z>0)が0番側
export const W=.7625,L=1.37,NH=.1525,BR=.022,G=8;
const cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
export const LV=[{v:.95,q:[.05,.2],x:.25,miss:.16},{v:1.5,q:[.1,.4],x:.42,miss:.09},{v:2.1,q:[.25,.6],x:.54,miss:.05},{v:2.9,q:[.4,.8],x:.62,miss:.025},{v:4,q:[.55,1],x:.68,miss:.008}];
export class Sim{
  constructor(){this.b={x:0,y:.2,z:1.5,vx:0,vy:0,vz:0,g:G,s:0};this.live=false}
  // 目標(tx,tz)に時間Tで落ちるように打つ
  aim(tx,tz,T,s=0){const b=this.b;b.g=G*(1+.55*s);b.s=s;for(let i=0;i<14;i++){b.vx=(tx-b.x)/T;b.vz=(tz-b.z)/T;b.vy=(BR-b.y+.5*b.g*T*T)/T;const t=-b.z/b.vz,y=b.y+b.vy*t-.5*b.g*t*t;if(y>NH+BR+.018||t<0)break;T+=.045}return T}
  hit(side,tx,tz,T,s,serve=false){this.h=side;this.bs=0;this.bo=0;this.sv=serve;this.live=true;this.net=false;if(!serve)this.aim(tx,tz,T,s)}
  serve(side,x,tx,k=1){const b=this.b,sg=side?-1:1,vz=3.5*k,d1=.62,d2=1.42,e=.86,T2=d2/vz,vy1=G*T2/(2*e),t1=d1/vz,vy0=vy1-G*t1;b.g=G;b.s=0;b.x=x;b.z=sg*(L+.05);b.y=BR+vy0*t1+.5*G*t1*t1;b.vy=-vy0;b.vz=-sg*vz;b.vx=(tx-x)/(t1+T2);this.hit(side,0,0,0,0,true)}
  // 戻り値: 点が決まったら勝った側
  step(h,ev){const b=this.b;if(!this.live)return-1;const z0=b.z,y0=b.y;b.vy-=b.g*h;b.x+=b.vx*h;b.y+=b.vy*h;b.z+=b.vz*h;
    if(z0*b.z<=0&&z0!==b.z&&b.y<NH+BR&&b.y>-.05&&Math.abs(b.x)<W+.15&&!this.net){this.net=true;b.z=Math.sign(z0||1)*.03;b.vz*=-.08;b.vx*=.2;b.vy*=.3;ev?.('net')}
    if(b.y<BR&&y0>=BR&&b.vy<0&&Math.abs(b.x)<=W+BR*.5&&Math.abs(b.z)<=L+BR*.5){b.y=BR;b.vy*=-.86;b.vz*=1+.12*b.s;b.g=G;const s=b.z>0?0:1;ev?.('table');if(s===this.h){if(this.sv&&!this.bs&&!this.bo)this.bs++;else return this.pt(1-this.h)}else{if(this.sv&&!this.bs)return this.pt(1-this.h);if(++this.bo>1)return this.pt(this.h)}}
    if(b.y<-.7||Math.abs(b.z)>4.5)return this.pt(this.bo?this.h:1-this.h);return-1}
  pt(w){this.live=false;return w}
  // side側の面z=pzに来る位置を先読み
  look(side,pz){const s=new Sim();Object.assign(s.b,this.b);Object.assign(s,{h:this.h,bs:this.bs,bo:this.bo,sv:this.sv,live:this.live,net:this.net});let zb=null,t=0;const sg=side?-1:1;while(t<3&&s.live){const o=s.bo;s.step(1/120);t+=1/120;if(s.bo>o)zb=s.b.z*sg;if(s.bo&&s.b.z*sg>=Math.max(pz,zb+.1))return{x:s.b.x,y:s.b.y,t,zb}}return null}
}
export class Game{
  static online='rt';
  constructor(c){this.c=c;const st=this.st=new Stage(c.el,{quality:c.S.quality,motion:c.S.camera!=='calm',exposure:.8});this.eye=c.S.camera==='eye'&&st.motion&&c.mode!=='local';this.s=new Sim();this.score=[0,0];this.goal=c.opt.goal||11;this.phase='wait';this.p=[0,1].map(i=>({x:.25,z:(i?-1:1)*1.5,y:.2,tx:.25,tz:(i?-1:1)*1.5,hs:[],vx:0,vz:0,sw:0}));this.build();st.onSize=()=>this.fit();this.fit();st.cut(st.motion&&c.mode!=='local'?{...this.cam,az:1.25,el:.24,r:this.cam.r*.72}:this.cam);this.lead=1.2;st.tick=dt=>this.tick(dt);this.input();this.tr=[];
    if(c.link){c.link.on(m=>this.net(m));this.txt=0}this.first=0;this.info();c.msg('スタート');setTimeout(()=>!this.dead&&this.next(),1000)}
  idx(side){return this.c.link&&this.c.seat?1-side:side}
  info(){for(const i of[0,1])this.c.info(i,`<b class="big num">${this.score[i]}</b>`)}
  server(){const t=this.score[0]+this.score[1],d=this.goal-1;return this.score[0]>=d&&this.score[1]>=d?t%2:(t>>1)%2}
  next(){const sv=this.server();this.sv=this.idx(sv);this.c.turn(sv);this.phase='serve';this.st0=0;const me=this.sv===0||this.c.mode==='local';if(me&&!this.told){this.told=1;this.c.toast('前へはらうとサーブ')}if(this.sv===1&&this.c.mode==='cpu'){this.cs=.9+Math.random()*.6}}
  build(){const s=this.st;s.room(-.76,1,'#6b6a63');s.sun([1,3.2,1],{i:3,ext:2.3,far:6,soft:5});const f=new THREE.DirectionalLight('#cfe0ff',.5);f.position.set(-2,2,-1);s.scene.add(f);
    const col={blue:'#2a69a8',green:'#2c7a58',gray:'#5a666c'}[this.c.S.tableColor]||'#2a69a8';const top=phy({color:col,map:tex('velvet',1,2),roughness:.42,clearcoat:.15});s.add(new THREE.BoxGeometry(2*W,.03,2*L),top,0,-.015,0);const wm=std({color:'#f3f4f1',roughness:.5}),ln=(w,l,x,z)=>s.add(new THREE.PlaneGeometry(w,l).rotateX(-Math.PI/2),wm,x,.0012,z,{cast:false});for(const q of[-1,1]){ln(.02,2*L,q*(W-.01),0);ln(2*W,.02,0,q*(L-.01))}ln(.005,2*L,0,0);
    const mt=std({color:'#20262a',roughness:.45,metalness:.4});s.add(new THREE.BoxGeometry(2*W-.06,.05,2*L-.06),mt,0,-.055,0);for(const z of[-1,1]){for(const x of[-1,1])s.add(new THREE.CylinderGeometry(.022,.022,.68,16),mt,x*(W-.14),-.42,z*.95);s.add(new THREE.BoxGeometry(2*W-.28,.035,.035),mt,0,-.6,z*.95)}
    const nt=canvasTex(64,64,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='rgba(28,34,38,.95)';x.lineWidth=7;x.strokeRect(0,0,w,h)});nt.wrapS=nt.wrapT=THREE.RepeatWrapping;nt.repeat.set(122,10);s.add(new THREE.PlaneGeometry(2*W+.3,NH-.012),new THREE.MeshStandardMaterial({map:nt,transparent:true,side:THREE.DoubleSide,roughness:.9}),0,(NH-.012)/2,0,{cast:false});s.add(new THREE.BoxGeometry(2*W+.3,.014,.006),wm,0,NH-.006,0);for(const x of[-1,1]){s.add(new THREE.CylinderGeometry(.009,.009,.18,12),mt,x*(W+.15),.066,0);s.add(new THREE.BoxGeometry(.17,.012,.03),mt,x*(W+.07),-.025,0)}
    const pad=c2=>{const g=new THREE.Group(),k=new THREE.Shape();k.absellipse(0,0,.077,.082,0,Math.PI*2);const e=(d,m,z)=>s.add(new THREE.ExtrudeGeometry(k,{depth:d,bevelEnabled:true,bevelSize:.0015,bevelThickness:.0015,bevelSegments:2,curveSegments:32}),m,0,0,z,{parent:g});const w2=phy({color:'#e6bd8b',map:tex('oak',6,6),roughness:.4,clearcoat:.3});e(.006,w2,-.003);e(.004,std({color:c2,roughness:.5}),.004);e(.004,std({color:c2==='#17191b'?'#b3201c':'#17191b',roughness:.5}),-.009);const h=s.add(new THREE.CapsuleGeometry(.0135,.075,6,16),w2,0,-.125,0,{parent:g});h.scale.set(1.05,1,.85);s.scene.add(g);return g};
    this.pm=[pad('#b3201c'),pad('#17191b')];this.bm=s.add(new THREE.SphereGeometry(BR,32,24),phy({color:'#f07d1a',roughness:.45,clearcoat:.2,emissive:'#5a2300',emissiveIntensity:.35}));
    const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(36),3));this.trl=[];for(let i=0;i<9;i++)this.trl.push(s.add(new THREE.SphereGeometry(BR*(.9-i*.075),12,8),new THREE.MeshBasicMaterial({color:'#ffb067',transparent:true,opacity:.2-i*.02,depthWrite:false}),0,0,0,{cast:false,recv:false}));
    s.model('plant.floor-tall-lite',[-2.7,-.76,-3.4],1.1);s.model('chair.lounge-midcentury-lite',[2.5,-.76,-3.6],1,-.6)}
  fit(){const st=this.st,p=st.w<st.h,l=this.c.mode==='local',pts=[];if(l)for(const x of[-W-.12,W+.12])for(const z of[-1.75,1.75])pts.push([x,.1,z]);else{for(const x of[-W-.06,W+.06])pts.push([x,0,-L],[x*1.02,0,1.62])}st.inset=p?(l?[60,6,60,6]:[120,4,60,4]):l?[10,170,10,170]:[96,40,36,40];this.cam=st.shot(pts,0,l?1.561:p?.62:.43);st.fixed(this.cam);this.port=p;this.plane=l?0:.12}
  net(m){const b=this.s.b;if(m.k==='p'){this.p[1].tx=-m.m[0];this.p[1].tz=-m.m[1]}
    else if(m.k==='h'){if(this.phase==='over')return;const old=[b.x,b.y,b.z];Object.assign(b,{x:-m.b[0],y:m.b[1],z:-m.b[2],vx:-m.b[3],vy:m.b[4],vz:-m.b[5],g:m.b[6],s:m.b[7]});this.off=this.phase==='rally'?[old[0]-b.x,old[1]-b.y,old[2]-b.z]:0;this.s.hit(1,0,0,0,0,true);this.s.sv=m.sv;this.phase='rally';this.p[1].sw=1;this.c.snd('ping',.8)}
    else if(m.k==='pt'){const w=1-m.w;this.score=m.s;this.award(w)}}
  sendHit(sv){const b=this.s.b;this.c.link?.send({k:'h',sv,b:[b.x,b.y,b.z,b.vx,b.vy,b.vz,b.g,b.s].map(v=>+v.toFixed(4))})}
  award(w){const c=this.c;this.phase='wait';this.s.live=false;this.info();const i=this.idx(w),[a,b]=this.score,mx=Math.max(a,b);c.snd('point',.6);this.pw=w;this.pc=.85;this.px=[this.s.b.x,this.s.b.z];if(mx>=this.goal&&Math.abs(a-b)>1){this.phase='over';return setTimeout(()=>!this.dead&&c.end(a>b?0:1,`${a} 対 ${b}`),900)}if(a>=this.goal-1&&b>=this.goal-1&&a===b)c.msg('ジュース');setTimeout(()=>!this.dead&&this.next(),1150)}
  point(w){if(this.phase!=='rally')return;const c=this.c;
    // オンラインでは、球を受ける側が判定する
    if(c.link&&this.s.h===0){this.phase='judge';this.jt=0;this.jw=w;return}this.score[this.idx(w)]++;c.link?.send({k:'pt',w,s:this.score});this.award(w)}
  swing(i){const p=this.p[i];return{vx:p.vx,f:(i?1:-1)*p.vz}}
  play(i,px){const{vx,f}=this.swing(i),q=cl(f/2.4,0,1),off=(this.s.b.x-px)/.17,sg=i?1:-1,b=this.s.b;const over=Math.max(0,f/2.4-1);let tx=b.x*.35+vx*.27+off*.22,tz=sg*(mix(.72,1.12,q)+over*.22+(Math.random()-.5)*.12*(1+q));if(this.c.S.assist&&this.c.mode==='cpu'){tx=cl(tx,-W-.06,W+.06)*.9;tz=sg*(over>.5?Math.abs(tz):Math.min(Math.abs(tz),L-.08))}this.s.hit(i,tx,tz,mix(.84,.45,q),q*.9);this.p[i].sw=1;this.c.snd('ping',.45+q*.5,.95+Math.random()*.1);if(q>.75)this.st.kick(q*.007);if(i===0)this.sendHit(false)}
  doServe(i,x,tx,k){this.s.serve(i,x,tx,k);this.phase='rally';this.p[i].sw=1;this.c.snd('ping',.6);if(i===0)this.sendHit(true);if(i===1)this.plan=null}
  cpu(dt){const V=LV[this.c.level],p=this.p[1],b=this.s.b;if(this.phase==='serve'){if(this.sv===1&&(this.cs-=dt)<0){const x=cl(p.x,-.4,.4);this.doServe(1,x,(Math.random()*2-1)*V.x,.92+.16*Math.random())}else{p.tx=.2;p.tz=-1.5}}
    else if(this.phase==='rally'&&this.s.h===0){if(this.plan==null){const l=this.s.look(1,1.5);this.plan=l?{x:l.x,z:-Math.max(1.5,l.zb+.1),miss:Math.random()<V.miss*(1+this.s.b.s)}:0;if(this.plan)this.plan.x+=(Math.random()*2-1)*.05}if(this.plan){p.tx=this.plan.x;p.tz=this.plan.z}}
    else{p.tx=b.x*.15;p.tz=-1.52}
    const d=Math.hypot(p.tx-p.x,p.tz-p.z),k=Math.min(1,V.v*dt/(d||1));p.x+=(p.tx-p.x)*k;p.z+=(p.tz-p.z)*k}
  tick(dt){const c=this.c,s=this.s,b=s.b,n=Math.max(1,Math.ceil(dt*240)),h=dt/n;if(!dt)return;
    for(const i of[0,1]){const p=this.p[i];if(i===1&&c.mode==='cpu'){this.cpu(dt);continue}const mv=i===1&&c.link?.6:1,k=1-Math.exp(-(mv*45)*dt),x0=p.x,z0=p.z;p.x+=(p.tx-p.x)*k;p.z+=(p.tz-p.z)*k;const a=1-Math.exp(-dt/.045);p.vx+=((p.x-x0)/dt-p.vx)*a;p.vz+=((p.z-z0)/dt-p.vz)*a}
    this.keys(dt);
    if(this.phase==='serve'){const i=this.sv,p=this.p[i],sg=i?-1:1;this.st0+=dt;b.x=cl(p.x,-W,W)-.02;b.z=sg*(L+.05);b.y=.21+Math.sin(this.st0*3)*.01;if((i===0||c.mode==='local')&&this.st0>.35){const{vx,f}=this.swing(i);if(f>.75||this.tap===i)this.doServe(i,cl(p.x,-W+.05,W-.05),cl(p.x*.2+vx*.22,-W+.12,W-.12),this.tap===i?1:cl(.9+f*.06,.92,1.1))}this.tap=-1}
    if(this.phase==='rally'){for(let j=0;j<n;j++){const z0=b.z;const w=s.step(h,k=>c.snd(k==='net'?'net':'pong',k==='net'?.5:.55,.96+Math.random()*.08));if(w>=0){this.point(w);break}
        const i=1-s.h,sg=i?-1:1;if(c.link&&i===1)continue;if(s.bo===1&&b.vz*sg>0){const p=this.p[i],zb=(this.zb??=b.z*sg),pl=Math.max(p.z*sg,zb+.1);if(b.z*sg>=pl&&z0*sg<pl+.25&&b.y>-.25){const r=i===1&&c.mode==='cpu'?.13:c.S.assist?.2:.15;if(Math.abs(b.x-p.x)<r){this.zb=null;if(i===1&&c.mode==='cpu'){const V=LV[c.level],m=this.plan?.miss,q=mix(...V.q,Math.random());s.hit(1,(Math.random()*2-1)*V.x+(m&&Math.random()<.5?1.1*(Math.random()<.5?-1:1):0),m?L+.25+Math.random()*.3:mix(.7,1.05,Math.random()),mix(.85,.42,q),q*.9);this.p[1].sw=1;c.snd('ping',.4+q*.5);this.plan=null}else{this.play(i,p.x);this.plan=null}}}}else if(s.bo===0)this.zb=null}}
    if(this.phase==='judge'){this.jt+=dt;if(this.jt>4){this.phase='rally';this.s.h=1;const w=this.jw;this.score[this.idx(w)]++;c.link.send({k:'pt',w,s:this.score});this.award(w)}}
    if(this.off){const k=Math.exp(-10*dt);this.off=this.off.map(v=>v*k);if(Math.abs(this.off[0])+Math.abs(this.off[2])<.004)this.off=0}
    const o=this.off||[0,0,0];this.bm.position.set(b.x+o[0],b.y+o[1],b.z+o[2]);this.tr.unshift(this.bm.position.clone());this.tr.length=Math.min(this.tr.length,20);this.trl.forEach((m,i)=>{const q=this.tr[i+1];m.visible=!!q&&this.phase==='rally'&&b.s>.25;if(q)m.position.copy(q)});this.bm.visible=b.y>-.75;
    for(const i of[0,1]){const p=this.p[i],g=this.pm[i],sg=i?-1:1;let y=.17;if(this.phase==='rally'&&s.h!==i&&s.bo)y=cl(b.y,.04,.5);p.y+=(y-p.y)*(1-Math.exp(-14*dt));p.sw=Math.max(0,p.sw-dt*4.5);const w=Math.sin(p.sw*Math.PI),top=c.mode==='local';g.position.set(p.x,p.y,p.z-sg*w*.07);const side=cl(p.x*1.5,-1,1);g.rotation.set((top?-1.05:-.28)*sg-w*.35*sg,(i?Math.PI:0)+side*-.12*sg,side*1.1*sg*(i?-1:1)*-1+0,'YXZ')}
    if(c.link&&(this.txt+=dt)>.033){this.txt=0;c.link.fast({k:'p',m:[+this.p[0].x.toFixed(3),+this.p[0].z.toFixed(3)]})}
    this.camera(dt)}
  // 自分のラケットと球にゆるくついていき、得点のあとは横へ回り込む
  camera(dt){if(this.eye)return this.player(dt);this.track(dt)}
  player(dt){const st=this.st,b=this.s.b,p=this.p[0],q=this.port;st.fov(q?64:48);this.lead=Math.max(0,this.lead-dt);const H=q?[.98,3]:[.74,2.46],ral=this.phase==='rally'||this.phase==='judge';let E=[p.x*.5,H[0],H[1]+(p.z-1.5)*.35],G=[p.x*.2,-.02,-.2],Te=.34,Tl=.3;
    if(!st.hd)st.gaze([-.7,H[0]+.35,H[1]+1.5],[0,.1,-1],0);
    if(this.phase==='over'){E=[0,H[0]+.12,H[1]+.5];G=[0,.05,-.4];Te=1.5;Tl=1.1}
    else if(this.pc>0){this.pc-=dt;E[1]+=.05;E[2]+=.12;G=[cl(this.px[0],-1.1,1.1)*.75,-.05,cl(this.px[1],-1.9,1.3)*.7];Te=.7;Tl=.35}
    else if(this.phase==='serve'){if(this.sv===0){E[1]-=.02;G=[b.x*.6,b.y*.35,-.1]}else{E[1]-=.08;G=[b.x*.45,.1,-.75]}Te=.5;Tl=.4}
    else if(ral){const k=cl((b.z+L)/(2*L),0,1);E[1]-=.06;E[2]-=(p.sw||0)*.1;G=[p.x*.15+b.x*(.45-.15*k),.02+cl(b.y,0,.5)*.35,mix(-.75,-.05,k)];Tl=.15}
    if(this.lead>0){Te=1.05;Tl=.7}
    st.gaze(E,G,dt,Te,Tl)}
  track(dt){const st=this.st,q=this.cam,b=this.s.b,p=this.p[0];if(this.c.mode==='local'||!st.motion)return st.follow(q,dt,.3);let g=q,T=.6;this.lead=Math.max(0,this.lead-dt);if(this.phase==='over'){g={...st.k,az:st.k.az+.12,el:.4,x:0,z:0};T=2}else if(this.pc>0){this.pc-=dt;const s=this.pw?-1:1;g={x:q.x+cl(this.px[0],-.9,.9)*.35,y:q.y+.04,z:q.z+cl(this.px[1],-1.4,1.4)*.25,az:s*.42,el:q.el*.72,r:q.r*.86};T=.75}else if(this.lead>0)T=1.2;else if(this.phase==='serve'){g={...q,x:q.x+p.x*.12,el:q.el*(this.sv?1:.9),r:q.r*(this.sv?1:.95),az:p.x*.05};T=.8}else{const far=cl(-b.z/L,0,1);g={...q,x:q.x+p.x*.12+b.x*.07,y:q.y+cl(b.y,0,.6)*.08,az:p.x*.07,r:q.r*(1-.045*far)};T=.7}st.follow(g,dt,T)}

  keys(dt){const k=this.kd,f=(i,a,b,u,d)=>{const x=(k[b]?1:0)-(k[a]?1:0),z=(k[d]?1:0)-(k[u]?1:0),p=this.p[i];if(x||z)p.key=1;if(!p.key)return;const sg=i?-1:1;p.tx=cl(p.x+x*2.6*dt*3,-1.1,1.1);p.tz=sg*cl(z?(p.z+z*2.4*dt*3)*sg:mix(p.z*sg,1.55,.12),1.05,1.95);if(!x&&!z&&Math.abs(p.z*sg-1.55)<.01)p.key=0};f(0,'ArrowLeft','ArrowRight','ArrowUp','ArrowDown');if(this.c.mode==='local')f(1,'KeyA','KeyD','KeyW','KeyS')}
  input(){const cv=this.st.canvas,id=new Map(),set=e=>{const i=id.get(e.pointerId);if(i==null)return;const g=this.st.ray(e,this.plane,this.st.ctl);if(!g)return;const p=this.p[i],sg=i?-1:1,off=e.pointerType==='touch'&&this.c.mode!=='local'?.13:0;p.key=0;p.tx=cl(g[0],-1.15,1.15);p.tz=sg*cl((g[1]-off*sg)*sg,1.05,1.95)};
    cv.onpointerdown=e=>{const g=this.st.ray(e,this.plane,this.st.ctl);if(!g)return;const i=this.c.mode==='local'&&g[1]<0?1:0;id.set(e.pointerId,i);if(e.pointerType==='mouse'&&this.phase==='serve'&&this.sv===i)this.tap=i;set(e)};cv.onpointermove=e=>{if(e.pointerType==='mouse'&&!id.has(e.pointerId)&&this.c.mode!=='local')id.set(e.pointerId,0);set(e)};cv.onpointerup=cv.onpointercancel=e=>{if(e.pointerType!=='mouse'||this.c.mode==='local')id.delete(e.pointerId)};
    this.kd={};this.kf=e=>{if(e.code==='Space'&&this.phase==='serve'&&e.type==='keydown'){this.tap=this.sv===0||this.c.mode==='local'?this.sv:-1;e.preventDefault()}if(/^(Arrow|Key[WASD])/.test(e.code)&&!e.target.closest?.('input')){this.kd[e.code]=e.type==='keydown';e.preventDefault()}};addEventListener('keydown',this.kf);addEventListener('keyup',this.kf)}
  destroy(){this.dead=true;removeEventListener('keydown',this.kf);removeEventListener('keyup',this.kf);this.st.destroy()}
}
