// 合体砦のきまり(軍団どうしの自動戦闘)。画面を持たないので node で自動プレイできる。座標は 720x1280
export const LAY={gx:60,gy:632,cw:120,ch:112,cols:5,rows:3,top:215,left:50,right:670,bottom:985};
export const SLOTS=LAY.cols*LAY.rows,MAXLV=7,LAST=30,LIVES=3,STEP=1/30;
export const TYPES=['knight','axe','bow','fire','ice'];
export const U={
  knight:{name:'騎士',role:'前衛・盾',desc:'打たれ強い。前に置いて味方を守る',cost:30,hp:190,dmg:14,rate:1,range:66,sp:80},
  axe:{name:'斧兵',role:'前衛・なぎ払い',desc:'周りの敵もまとめて斬る。大物には1.6倍',cost:45,hp:130,dmg:24,rate:1.3,range:68,sp:88,cleave:72,boss:1.6},
  bow:{name:'弩兵',role:'後衛・連射',desc:'遠くから手数で攻める',cost:30,hp:62,dmg:13,rate:.75,range:330,sp:74,shot:900},
  fire:{name:'炎術師',role:'後衛・範囲',desc:'火球がはじけて群れを焼く',cost:50,hp:60,dmg:21,rate:1.7,range:300,sp:66,shot:560,splash:78},
  ice:{name:'氷術師',role:'後衛・足止め',desc:'敵の動きと攻撃を遅くする',cost:40,hp:70,dmg:9,rate:1.15,range:300,sp:66,shot:650,slow:.45}};
export const E={
  minion:{hp:75,dmg:9,rate:1.1,range:62,sp:72,pow:1},
  runner:{hp:58,dmg:11,rate:.85,range:60,sp:150,pow:1.2,jump:true},
  tank:{hp:270,dmg:17,rate:1.5,range:66,sp:54,pow:2.6},
  mage:{hp:62,dmg:14,rate:1.6,range:300,sp:58,pow:1.8,shot:520},
  boss:{hp:1000,dmg:34,rate:1.6,range:92,sp:46,pow:9,cleave:100}};
export const MULT=[1,2.3,5.2,11.5,25,54,115];
export const BLESS=[
  {id:'knight',name:'鋼の盾',text:'騎士の体力が35%上がる',max:3},{id:'axe',name:'研いだ大斧',text:'斧兵の攻撃が30%上がる',max:3},
  {id:'bow',name:'鷹の目',text:'弩兵の攻撃が30%上がる',max:3},{id:'fire',name:'延焼',text:'炎術師の爆発が広がり、威力が20%上がる',max:3},
  {id:'ice',name:'凍てつく杖',text:'氷の足止めが強くなり、威力が40%上がる',max:2},{id:'all',name:'行軍の太鼓',text:'全員の攻撃が10%速くなる',max:3},
  {id:'hp',name:'よい食事',text:'全員の体力が15%上がる',max:3},{id:'gold',name:'豊かな領地',text:'勝利の金貨が20%増える',max:3},
  {id:'wall',name:'城壁の修理',text:'城の耐久が1回復する',max:9},{id:'gift',name:'援軍',text:'3段目の兵が1人すぐに加わる',max:9},
  {id:'call',name:'王の号令',text:'号令の回復と勢いが強くなる',max:2}];
function rand(S){let t=S.seed=(S.seed+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
export const seedOf=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h|0};
const b=(S,id)=>S.bl[id]||0;
export const slotXY=i=>[LAY.gx+(i%LAY.cols+.5)*LAY.cw,LAY.gy+((i/LAY.cols|0)+.5)*LAY.ch];
export function create(seed,day=''){const S={seed:seed|0,day,wave:1,phase:'plan',gold:150,lives:LIVES,units:Array(SLOTS).fill(null),bl:{},army:[],allies:[],foes:[],shots:[],t:0,score:0,kills:0,top:1,offer:null,over:false,won:false,endless:false,called:false,boost:0,nid:1,ev:[]};S.army=formation(S);return S}
export const cost=(S,t)=>U[t].cost;
const empty=S=>S.units.map((u,i)=>u?-1:i).filter(i=>i>=0);
const FRONT=[2,1,3,0,4,7,6,8,5,9,12,11,13,10,14],BACK=[12,11,13,10,14,7,6,8,5,9,2,1,3,0,4];
export const statOf=(S,t,lv)=>({hp:U[t].hp*MULT[lv-1]*(1+.15*b(S,'hp'))*(t==='knight'?1+.35*b(S,'knight'):1),dmg:U[t].dmg*MULT[lv-1]*(1+({axe:.3,bow:.3,fire:.2,ice:.4}[t]||0)*b(S,t))});
function place(S,i,t,lv){S.units[i]={t,lv};S.top=Math.max(S.top,lv)}
export function hire(S,t){const c=cost(S,t),e=empty(S);if(S.over||S.offer||S.phase!=='plan'||!e.length||S.gold<c)return -1;S.gold-=c;const i=(U[t].range>100?BACK:FRONT).find(i=>!S.units[i]);place(S,i,t,1);S.ev.push({k:'summon',i});return i}
export const canMerge=(S,a,c)=>{const x=S.units[a],y=S.units[c];return a!==c&&!!x&&!!y&&x.t===y.t&&x.lv===y.lv&&x.lv<MAXLV};
export function move(S,a,c){if(S.over||S.offer||S.phase!=='plan'||a===c||!S.units[a])return'';if(canMerge(S,a,c)){const{t,lv}=S.units[a];S.units[a]=null;place(S,c,t,lv+1);S.ev.push({k:'merge',i:c,lv:lv+1,t});return'merge'}
  [S.units[a],S.units[c]]=[S.units[c],S.units[a]];return'swap'}
export const refund=(t,lv)=>Math.round(U[t].cost*Math.pow(2,lv-1)*.6);
export function sell(S,i){const u=S.units[i];if(!u||S.over||S.offer||S.phase!=='plan')return 0;const v=refund(u.t,u.lv);S.units[i]=null;S.gold+=v;S.ev.push({k:'sell',i,v});return v}
// ---- 敵軍の編成。戦場の番号が同じなら「今日の戦い」は全員同じ敵になる
export const HARD={a:1.0,g:.034};
export function formation(S){const w=S.wave,boss=w%5===0;
  // 敵の強さは、そこまでに手に入る金貨(=こちらが雇える兵の数)に合わせる
  let gold=150;for(let k=1;k<w;k++)gold+=55+k*9+(k%5===0?60:0);
  const budget=Math.min(20,2.6+w*.62)*(boss?.6:1);
  const pool=['minion','minion','minion'];if(w>=3)pool.push('runner');if(w>=4)pool.push('tank');if(w>=6)pool.push('mage','mage');
  const list=[];if(boss)list.push('boss');let used=0;while(used<budget&&list.length<17){const k=pool[rand(S)*pool.length|0];list.push(k);used+=E[k].pow}
  const sum=list.reduce((t,k)=>t+E[k].pow,0),scale=(HARD.a+HARD.g*Math.min(w,LAST))*(gold/36)/(sum+(boss?E.boss.pow*.3:0))*(w>LAST?Math.pow(1.12,w-LAST):1)*(boss?.92:1);
  const lv=Math.max(1,Math.min(MAXLV,1+Math.round(Math.log(scale)/Math.log(2.3))));
  const rows={tank:1,boss:1,minion:1,runner:2,mage:0},line=[[],[],[]];
  for(const k of list){let r=rows[k];if(k==='minion')r=line[1].length<6?1:line[2].length<6?2:0;line[r].push(k)}
  const Y=[255,365,462],out=[];line.forEach((l,r)=>{while(l.length>6){line[(r+1)%3].push(l.pop())}});
  line.forEach((l,r)=>l.forEach((k,i)=>out.push({k,lv,x:360+(i-(l.length-1)/2)*96+(r%2?18:-8),y:Y[r]+(i%2)*26,mul:scale})));return out}
export function fight(S){if(S.over||S.offer||S.phase!=='plan'||!S.units.some(u=>u))return false;S.phase='fight';S.t=0;S.called=false;S.boost=0;S.shots=[];
  S.allies=[];S.units.forEach((u,i)=>{if(!u)return;const[x,y]=slotXY(i),s=statOf(S,u.t,u.lv);S.allies.push({id:S.nid++,side:0,k:u.t,lv:u.lv,x,y,hp:s.hp,max:s.hp,dmg:s.dmg,cd:.2+rand(S)*.3,st:0,act:9,walk:0,up:true})});
  S.foes=S.army.map(a=>({id:S.nid++,side:1,k:a.k,lv:a.lv,x:a.x,y:a.y,hp:E[a.k].hp*a.mul,max:E[a.k].hp*a.mul,dmg:E[a.k].dmg*a.mul,cd:.3+rand(S)*.4,st:0,act:9,walk:0,up:false}));
  S.ev.push({k:'fight',boss:S.wave%5===0});return true}
// 号令: 1回の戦いで1度だけ。味方を回復して勢いをつける
export function rally(S){if(S.phase!=='fight'||S.called)return false;S.called=true;S.boost=5+b(S,'call')*2;for(const u of S.allies)if(u.hp>0)u.hp=Math.min(u.max,u.hp+u.max*(.3+.15*b(S,'call')));S.ev.push({k:'rally'});return true}
const def=u=>u.side?E[u.k]:U[u.k];
function hurt(S,o,d){if(o.hp<=0)return;o.hp-=d;o.hit=.1;if(o.hp<=0){S.ev.push({k:'die',u:o});if(o.side){S.kills++;S.score+=Math.round(E[o.k].pow*10)+S.wave}}}
function strike(S,a,o,x,y){const d=def(a),foes=a.side?S.allies:S.foes;let dmg=a.dmg;
  const R=d.splash?d.splash*(1+.25*b(S,'fire')):d.cleave;
  if(R){for(const f of foes)if(f.hp>0&&Math.hypot(f.x-x,f.y-y)<=R)hurt(S,f,(f===o?dmg:dmg*.65)*(f.k==='boss'&&d.boss?d.boss:1));S.ev.push({k:d.splash?'boom':'slash',x,y,R})}
  else{hurt(S,o,dmg*(o.k==='boss'&&d.boss?d.boss:1));S.ev.push({k:'hit',x,y,side:a.side,t:a.k,dmg})}
  if(d.slow&&o.hp>0){o.st=1.8;o.slow=Math.min(.75,d.slow+.02*a.lv+.12*b(S,'ice'))*(o.k==='boss'?.5:1)}}
function acts(S,a,dt){const d=def(a),others=a.side?S.allies:S.foes;a.act+=dt;a.hit=Math.max(0,(a.hit||0)-dt);
  let slow=0;if(a.st>0){a.st-=dt;slow=a.slow}const boost=!a.side&&S.boost>0?1.35:1;
  // ねらい: 近い敵。走り骨は後衛を先にねらう
  let t=null,best=1e9;for(const o of others){if(o.hp<=0)continue;let q=Math.hypot(o.x-a.x,o.y-a.y);if(d.jump&&U[o.k]?.range>100)q*=.45;if(o.id===a.target)q*=.8;if(q<best){best=q;t=o}}
  if(!t)return;a.target=t.id;const dx=t.x-a.x,dy=t.y-a.y,len=Math.hypot(dx,dy)||1;if(Math.abs(dy)>12)a.up=dy<0;
  const reach=d.range+(t.k==='boss'||a.k==='boss'?30:0);a.cd-=dt*(1-slow)*boost*(1+(a.side?0:.1*b(S,'all')));
  if(len>reach){const v=d.sp*(1-slow)*boost*dt;a.x+=dx/len*v;a.y+=dy/len*v;a.walk+=v;a.moving=true}
  else{a.moving=false;if(a.cd<=0){a.cd=d.rate;a.act=0;if(d.shot){const time=len/d.shot+.14;S.shots.push({a,o:t,x:a.x,y:a.y,left:time+.12,time})}else S.shots.push({a,o:t,x:a.x,y:a.y,left:.18,time:.18,melee:true})}}}
export function step(S,dt=STEP){if(S.over||S.offer||S.phase==='plan')return;S.t+=dt;
  if(S.phase==='end'){if((S.wait-=dt)<=0)settle(S);return}
  S.boost=Math.max(0,S.boost-dt);
  const all=[...S.allies,...S.foes];for(const u of all)if(u.hp>0)acts(S,u,dt);
  // 重ならないように押し合う
  for(let i=0;i<all.length;i++){const a=all[i];if(a.hp<=0)continue;for(let j=i+1;j<all.length;j++){const c=all[j];if(c.hp<=0)continue;const dx=c.x-a.x,dy=(c.y-a.y)*1.25,q=Math.hypot(dx,dy),min=(a.k==='boss'||c.k==='boss')?86:52;
      if(q<min){const p=(min-q)*.22,ux=q?dx/q:1,uy=q?dy/q:0;a.x-=ux*p;a.y-=uy*p;c.x+=ux*p;c.y+=uy*p}}
    a.x=Math.max(LAY.left,Math.min(LAY.right,a.x));a.y=Math.max(LAY.top,Math.min(LAY.bottom,a.y))}
  for(let i=0;i<S.shots.length;i++){const s=S.shots[i];if((s.left-=dt)>0)continue;S.shots.splice(i--,1);if(s.melee&&s.a.hp<=0)continue;const o=s.o;if(o.hp<=0&&!def(s.a).splash)continue;strike(S,s.a,o,o.x,o.y)}
  // 長引くと敵がいきり立つ
  if(S.t>45&&(S.rage??0)<S.t){S.rage=S.t+5;for(const f of S.foes)f.dmg*=1.3;S.ev.push({k:'rage'})}
  const a=S.allies.some(u=>u.hp>0),f=S.foes.some(u=>u.hp>0);
  if(!a||!f){S.phase='end';S.win=a&&!f;S.wait=1.3;S.shots=[];S.rage=0;S.ev.push({k:S.win?'victory':'defeat'})}}
function settle(S){const w=S.wave,win=S.win;S.phase='plan';S.allies=[];S.foes=[];
  if(win){const v=Math.round((55+w*9+(w%5===0?60:0))*(1+.2*b(S,'gold')));S.gold+=v;S.score+=w*100;S.ev.push({k:'reward',v});
    if(w===LAST&&!S.endless){S.won=true;S.over=true;S.score+=S.lives*1000;S.ev.push({k:'win'});return}
    S.wave++;S.army=formation(S);
    if(w%5===0){const pool=BLESS.filter(x=>b(S,x.id)<x.max&&!(x.id==='wall'&&S.lives>=LIVES));const o=[];while(o.length<3&&pool.length)o.push(pool.splice(rand(S)*pool.length|0,1)[0].id);S.offer=o;S.ev.push({k:'offer'})}}
  else{S.lives--;const v=40+w*6;S.gold+=v;S.ev.push({k:'reward',v,lost:true});if(S.lives<=0){S.over=true;S.ev.push({k:'lose'})}}}
export function choose(S,id){if(!S.offer||!S.offer.includes(id))return false;S.offer=null;S.bl[id]=b(S,id)+1;
  if(id==='wall')S.lives=Math.min(LIVES+1,S.lives+1);
  if(id==='gift'){const e=empty(S);if(e.length){const t=TYPES[rand(S)*5|0],i=(U[t].range>100?BACK:FRONT).find(i=>!S.units[i]);place(S,i,t,3);S.ev.push({k:'merge',i,lv:3,t})}else S.gold+=150}return true}
// 途中保存は戦いの前の状態だけ
export const freeze=S=>JSON.stringify({...S,phase:'plan',shots:[],ev:[],allies:[],foes:[]});
export const thaw=j=>{const S=JSON.parse(j);if(!S.army)throw 0;S.ev=[];return S};
