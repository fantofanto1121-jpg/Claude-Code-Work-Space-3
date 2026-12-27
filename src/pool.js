// ビリヤードの物理と8ボールのルール、CPU。平面は(x,y)、上がz
export const R=.028575,L=1.27,W=.635,G=9.8;
const A=.088,SM=.068,CB=.05;
export const POCKETS=[[-L-.018,-W-.018,.064],[L+.018,-W-.018,.064],[-L-.018,W+.018,.064],[L+.018,W+.018,.064],[0,-W-.046,.06],[0,W+.046,.06]];
const MOUTH=[[-L+.03,-W+.03],[L-.03,-W+.03],[-L+.03,W-.03],[L-.03,W-.03],[0,-W+.004],[0,W-.004]];
export const CUSH=[];for(const s of[-1,1]){for(const q of[-1,1])CUSH.push([[q*(L-A+.042),s*(W+CB)],[q*(L-A),s*W],[q*SM,s*W],[q*(SM-.014),s*(W+CB)]]);CUSH.push([[s*(L+CB),-(W-A+.042)],[s*L,-(W-A)],[s*L,W-A],[s*(L+CB),W-A+.042]])}
const SEG=[];CUSH.forEach(c=>{for(let i=0;i<3;i++){const[a,b]=[c[i],c[i+1]],dx=b[0]-a[0],dy=b[1]-a[1];SEG.push([...a,dx,dy,dx*dx+dy*dy,i!==1])}});
const MS=.2,MR=.0125;
export class Pool{
  constructor(){this.b=[];for(let n=0;n<16;n++)this.b.push({n,x:0,y:0,vx:0,vy:0,wx:0,wy:0,wz:0,on:true})}
  rack(rnd=Math.random){const d=R*2.004,o=[1,2,3,4,5,6,7,9,10,11,12,13,14,15];for(let i=o.length-1;i>0;i--){const j=rnd()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}
    // 奥の両角は別の組にする
    const s=o.findIndex(n=>n<8),t=o.findIndex(n=>n>8);const c1=o[s],c2=o[t];const rest=o.filter(n=>n!==c1&&n!==c2);const seq=[];for(let r=0;r<5;r++)for(let k=0;k<=r;k++)seq.push(r===2&&k===1?8:r===4&&k===0?c1:r===4&&k===4?c2:rest.pop());
    let i=0;for(let r=0;r<5;r++)for(let k=0;k<=r;k++){const b=this.b[seq[i++]];Object.assign(b,{x:L/2+r*d*.8661,y:(k-r/2)*d,on:true})}
    this.b.forEach(b=>Object.assign(b,{vx:0,vy:0,wx:0,wy:0,wz:0}));Object.assign(this.b[0],{x:-L/2,y:0,on:true});return this}
  pack(){return this.b.map(b=>b.on?[Math.round(b.x*1e5),Math.round(b.y*1e5)]:0).map(v=>v?v.join('_'):'').join('/')}
  load(s){s.split('/').forEach((v,i)=>{const b=this.b[i];b.vx=b.vy=b.wx=b.wy=b.wz=0;b.on=!!v;if(v){const[x,y]=v.split('_');b.x=x/1e5;b.y=y/1e5}});return this}
  clone(){const p=new Pool();this.b.forEach((b,i)=>Object.assign(p.b[i],b));return p}
  begin(){this.rec={first:-1,rail:false,pot:[],after:false,ev:[]};return this}
  shoot({ang,pow,a=0,b=0}){this.begin();const v=.25+pow*pow*7.2,c=this.b[0],dx=Math.cos(ang),dy=Math.sin(ang);c.vx=dx*v;c.vy=dy*v;const k=2.5*b*v/R;c.wx=-dy*k;c.wy=dx*k;c.wz=2.5*a*v/R*.5;this.rec.ev.push(['cue',pow]);return this}
  moving(){return this.b.some(b=>b.on&&(b.vx||b.vy||b.wz))}
  // tだけ進める
  step(t){let n=0;while(t>1e-6&&n++<200){let m=0;for(const b of this.b)if(b.on)m=Math.max(m,b.vx*b.vx+b.vy*b.vy);const h=Math.min(t,1/120,.009/Math.sqrt(m||1e-9));this.sub(h);t-=h}}
  sub(h){const B=this.b,rec=this.rec;
    for(const b of B){if(!b.on)continue;if(b.vx||b.vy||b.wx||b.wy){const ux=b.vx-R*b.wy,uy=b.vy+R*b.wx,u=Math.hypot(ux,uy),f=MS*G*h;
        if(u>3.5*f){const fx=-ux/u*f,fy=-uy/u*f;b.vx+=fx;b.vy+=fy;const k=2.5/R;b.wx+=k*fy;b.wy-=k*fx}
        else{b.vx-=ux/3.5;b.vy-=uy/3.5;const v=Math.hypot(b.vx,b.vy),d=MR*G*h;if(v<=d+.002){b.vx=b.vy=0}else{b.vx*=1-d/v;b.vy*=1-d/v}b.wx=-b.vy/R;b.wy=b.vx/R}}
      if(b.wz){const d=16*h;b.wz=Math.abs(b.wz)<d?0:b.wz-Math.sign(b.wz)*d}
      b.x+=b.vx*h;b.y+=b.vy*h}
    for(let i=0;i<16;i++){const p=B[i];if(!p.on)continue;for(let j=i+1;j<16;j++){const q=B[j];if(!q.on)continue;const dx=q.x-p.x,dy=q.y-p.y,d2=dx*dx+dy*dy;if(d2>=4*R*R||d2===0)continue;const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,o=(2*R-d)/2;p.x-=nx*o;p.y-=ny*o;q.x+=nx*o;q.y+=ny*o;const v=(p.vx-q.vx)*nx+(p.vy-q.vy)*ny;if(v<=0)continue;const k=v*.975;p.vx-=k*nx;p.vy-=k*ny;q.vx+=k*nx;q.vy+=k*ny;
        if(rec){if(i===0&&rec.first<0)rec.first=j;rec.ev.push(['hit',v])}}}
    for(const b of B){if(!b.on)continue;
      if(Math.abs(b.x)>L-R||Math.abs(b.y)>W-R)for(const s of SEG){let t=((b.x-s[0])*s[2]+(b.y-s[1])*s[3])/s[4];t=t<0?0:t>1?1:t;const dx=b.x-s[0]-s[2]*t,dy=b.y-s[1]-s[3]*t,d2=dx*dx+dy*dy;if(d2>=R*R||d2===0)continue;const d=Math.sqrt(d2),nx=dx/d,ny=dy/d;b.x+=nx*(R-d);b.y+=ny*(R-d);const vn=b.vx*nx+b.vy*ny;if(vn>=0)continue;const e=s[5]?.5:Math.max(.62,.86-.03*-vn),tx=-ny,ty=nx,vt=b.vx*tx+b.vy*ty,sl=vt-R*b.wz,mx=.16*(1+e)*-vn,j=Math.max(-mx,Math.min(mx,-sl/3.5));
          b.vx+=-(1+e)*vn*nx+j*tx;b.vy+=-(1+e)*vn*ny+j*ty;b.wz-=2.5*j/R;b.wx*=.75;b.wy*=.75;if(rec&&!s[5]){if(rec.first>=0)rec.rail=true;rec.ev.push(['rail',-vn])}}
      for(let i=0;i<6;i++){const p=POCKETS[i],dx=b.x-p[0],dy=b.y-p[1];if(dx*dx+dy*dy<p[2]*p[2]||i===0&&(Math.abs(b.x)>L+.045||Math.abs(b.y)>W+.06)){let k=i;if(dx*dx+dy*dy>=p[2]*p[2])k=POCKETS.reduce((m,q,j)=>Math.hypot(b.x-q[0],b.y-q[1])<Math.hypot(b.x-POCKETS[m][0],b.y-POCKETS[m][1])?j:m,0);b.on=false;b.pk=k;b.pv=[b.vx,b.vy];b.vx=b.vy=b.wx=b.wy=b.wz=0;rec?.pot.push(b.n);rec?.ev.push(['pot',b.n,k]);break}}}
  }
  run(max=14){let t=0;while(this.moving()&&t<max){this.step(1/60);t+=1/60}return this}
  free(x,y,ig=0){return Math.abs(x)<=L-R&&Math.abs(y)<=W-R&&this.b.every(b=>!b.on||b.n===ig||Math.hypot(b.x-x,b.y-y)>2*R+.0005)}
}
// 8ボールの状態: turn, grp([0:未定 1:1〜7 2:9〜15] を各人), brk(ブレイク前), hand(手玉を置ける)
export const newState=()=>({turn:0,grp:[0,0],brk:true,hand:true,win:-1,why:''});
const inG=(n,g)=>g===1?n>0&&n<8:n>8;
export const left=(p,g)=>g?p.b.filter(b=>b.on&&inG(b.n,g)).length:7;
export const legal=(p,st,n)=>{const g=st.grp[st.turn];if(!g)return n!==8;return left(p,g)?inG(n,g):n===8};
export function judge(before,p,st){const r=p.rec,me=st.turn,op=1-me,g=st.grp[me],n={...st,grp:[...st.grp],hand:false,brk:false,note:''},pots=r.pot.filter(x=>x),scr=r.pot.includes(0);
  const need8=g&&!left(before,g);let foul='';if(scr)foul='手玉が落ちました';else if(r.first<0)foul='どの球にも当たりませんでした';else if(!st.brk&&!legal(before,st,r.first))foul=r.first===8?'8番に先に当たりました':'相手の球に先に当たりました';else if(!st.brk&&!pots.length&&!r.rail)foul='当てたあと、どの球もクッションに入りませんでした';
  if(pots.includes(8)){if(st.brk){n.spot8=true}else{n.win=need8&&!foul?me:op;n.why=need8&&!foul?'8番を沈めました':need8?'8番と同時に反則':'自分の球が残っているのに8番が落ちました';return n}}
  const own=pots.filter(x=>x!==8);let keep=false;
  if(!foul){if(st.brk)keep=own.length>0;else if(!g){const s=own.some(x=>x<8),t=own.some(x=>x>8);if(own.length){const k=inG(r.first,1)?1:2;const c=(k===1?s:t)?k:(s?1:2);n.grp[me]=c;n.grp[op]=3-c;n.note='grp';keep=true}}else keep=own.some(x=>inG(x,g))}
  if(foul){n.turn=op;n.hand=true;n.foul=foul}else{n.foul='';if(!keep)n.turn=op}
  return n}
export function spot8(p){const b=p.b[8];b.on=true;for(let x=L/2;x<L;x+=.004)if(p.free(x,0,8)){b.x=x;b.y=0;return}}
// ---- CPU
const clear=(p,x0,y0,x1,y1,ig,w=2*R*.985)=>{const dx=x1-x0,dy=y1-y0,l2=dx*dx+dy*dy;return p.b.every(b=>{if(!b.on||ig.includes(b.n))return true;let t=((b.x-x0)*dx+(b.y-y0)*dy)/l2;t=t<0?0:t>1?1:t;return Math.hypot(b.x-x0-dx*t,b.y-y0-dy*t)>w})};
export function options(p,st,cx=p.b[0].x,cy=p.b[0].y){const o=[];for(const b of p.b){if(!b.on||!b.n||!legal(p,st,b.n))continue;MOUTH.forEach((m,k)=>{const dx=m[0]-b.x,dy=m[1]-b.y,d=Math.hypot(dx,dy)||1e-6,gx=b.x-dx/d*2*R,gy=b.y-dy/d*2*R,ax=gx-cx,ay=gy-cy,c=Math.hypot(ax,ay)||1e-6,cut=(ax*dx+ay*dy)/(c*d);if(cut<.22||Math.abs(gx)>L-R||Math.abs(gy)>W-R)return;if(k>3&&Math.abs(dx/d)>.72)return;if(!clear(p,cx,cy,gx,gy,[0,b.n])||!clear(p,b.x,b.y,m[0],m[1],[0,b.n]))return;o.push({ang:Math.atan2(ay,ax),s:cut*cut/(.35+d)/(1+c*.35),d,c,cut,n:b.n})})}return o.sort((a,b)=>b.s-a.s)}
const gs=()=>{let s=0;for(let i=0;i<6;i++)s+=Math.random();return (s-3)/.7071};
export const LV=[{e:.05,n:2,p:1},{e:.026,n:3,p:1},{e:.0125,n:4,p:2},{e:.0055,n:6,p:3},{e:.0018,n:9,p:4}];
export async function think(p,st,lv,wait=()=>new Promise(r=>setTimeout(r)),alive=()=>true){const V=LV[lv];let place=null,q=p.clone();
  if(st.brk)return{place:[-L/2,(Math.random()-.5)*.3],ang:null,brk:true,pow:.86+Math.random()*.12-(lv<2?.15:0),a:0,b:0};
  if(st.hand){let bs=-1;for(let i=0;i<14+lv*14;i++){const x=(Math.random()*2-1)*(L-.1),y=(Math.random()*2-1)*(W-.1);if(!q.free(x,y))continue;const o=options(q,st,x,y)[0],s=o?o.s:0;if(s>bs||!place){bs=s;place=[x,y]}}if(place){q.b[0].x=place[0];q.b[0].y=place[1];q.b[0].on=true}}
  const O=options(q,st).slice(0,V.n);let best=null,t=performance.now();
  const ev=async(ang,pow,b)=>{const s=q.clone().shoot({ang,pow,b}).run(),r=judge(q,s,st);let v=r.win===st.turn?100:r.win>=0?-100:r.foul?-20:r.turn===st.turn?20:0;if(v>0&&v<100)v+=(options(s,r)[0]?.s||0)*3;if(v===0)v-=(options(s,r)[0]?.s||0)*(lv>3?2:.5);if(!best||v>best.v)best={v,ang,pow,b,a:0};if(performance.now()-t>9){await wait();t=performance.now();}return v};
  for(const o of O){const base=Math.min(.95,.3+.2*(o.c+o.d*1.5)/Math.max(.35,o.cut));for(let i=0;i<V.p;i++){if(!alive())return null;await ev(o.ang,Math.min(1,base*[1,1.35,.85,1.15][i]),[0,0,.3,-.3][i])}}
  if(!best||best.v<0){const c=q.b[0],T=q.b.filter(b=>b.on&&b.n&&legal(q,st,b.n));for(const b of T){if(!alive())return null;const d=Math.atan2(b.y-c.y,b.x-c.x);for(const k of[-.6,0,.6])await ev(d+k*2*R/Math.max(.1,Math.hypot(b.x-c.x,b.y-c.y)),.35+Math.random()*.25,0);if(best.v>=0)break}if(best.v<0)for(let i=0;i<10+lv*18&&best.v<0;i++){if(!alive())return null;await ev(Math.random()*6.283,.5+Math.random()*.4,0)}}
  best.ang+=gs()*V.e*.5;best.pow=Math.max(.12,Math.min(1,best.pow*(1+gs()*V.e*2)));return{place,...best}}
