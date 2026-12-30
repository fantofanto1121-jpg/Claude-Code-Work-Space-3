// 五目並べ。盤は 0=空 1=黒 2=白。手は "h8"(左からa〜o、上から1〜15)
// opt ''=禁じ手あり(黒は三三・四四・長連が打てない) 'f'=禁じ手なし
export const N=15,NN=225;
const DIRS=[[1,0],[0,1],[1,1],[1,-1]];
export const name=s=>String.fromCharCode(97+s%N)+((s/N|0)+1),sq=u=>(+u.slice(1)-1)*N+u.charCodeAt(0)-97;
// 各点・各方向に、中心を含む前後5マスずつ(盤の外は -1)
const LINE=[...Array(NN)].map((_,s)=>DIRS.map(([dx,dy])=>{const a=new Int16Array(11);for(let k=-5;k<=5;k++){const x=s%N+dx*k,y=(s/N|0)+dy*k;a[k+5]=x>=0&&x<N&&y>=0&&y<N?y*N+x:-1}return a}));
const run=(b,a,p,i)=>{let l=i,r=i;while(l>0&&a[l-1]>=0&&b[a[l-1]]===p)l--;while(r<10&&a[r+1]>=0&&b[a[r+1]]===p)r++;return [l,r]};
// s に p があるときの、いちばん長い並び(石の番号の列)
export function fiveAt(b,s,p,exact){for(let d=0;d<4;d++){const a=LINE[s][d],[l,r]=run(b,a,p,5),n=r-l+1;if(exact?n===5:n>=5)return Array.from(a.slice(l,r+1))}return null}
const overAt=(b,s,p)=>LINE[s].some(a=>{const [l,r]=run(b,a,p,5);return r-l+1>5});
// その方向で「あと1手でちょうど五」になる形(四)。返り値は四の数と、五になる空点
function fours(b,s,p,d,exact){
  const a=LINE[s][d],seen=[],pts=[];
  for(let i=1;i<10;i++){const q=a[i];if(q<0||b[q])continue;b[q]=p;const [l,r]=run(b,a,p,i);b[q]=0;const n=r-l+1;
    if((exact?n===5:n>=5)&&l<=5&&r>=5){pts.push(q);let key=0;for(let k=l;k<=r;k++)if(k!==i)key|=1<<k;if(!seen.includes(key))seen.push(key)}}
  // 両端が空いた四(達四)は五になる点が2つでも、四は1つ
  let n=seen.length;if(n===2&&pts.length===2){const i=a.indexOf(pts[0]),j=a.indexOf(pts[1]);if(Math.abs(i-j)===5)n=1}
  return {n,pts};
}
// 次の1手で達四(両側が五になる四)を作れる形(活三)
function openThree(b,s,p,d,exact,depth){
  const a=LINE[s][d];
  for(let i=1;i<10;i++){const q=a[i];if(q<0||b[q])continue;b[q]=p;
    const f=fours(b,s,p,d,exact);let ok=false;
    if(f.n===1&&f.pts.length===2&&!fiveAt(b,s,p,exact))ok=!exact||!forbidden(b,q,true,depth+1);
    b[q]=0;if(ok)return true}
  return false;
}
// 黒の禁じ手の理由。placed=true は q にもう石がある状態で調べる
export function forbidden(b,q,placed=false,depth=0){
  if(!placed&&b[q])return null;const was=b[q];b[q]=1;let r=null;
  if(!fiveAt(b,q,1,true)){
    if(overAt(b,q,1))r='長連';else{
      let f=0,t=0;for(let d=0;d<4;d++){const x=fours(b,q,1,d,true);f+=x.n}
      if(f>=2)r='四四';else if(depth<2){for(let d=0;d<4;d++)if(!fours(b,q,1,d,true).n&&openThree(b,q,1,d,true,depth))t++;if(t>=2)r='三三'}
    }
  }
  b[q]=was;return r;
}
// 直前の手が作った形。'四三' '四四' '四' '三' など
export function shapeOf(b,s,opt){
  const p=b[s];if(!p)return '';const ex=!opt&&p===1;let f=0,t=0,open=false;
  for(let d=0;d<4;d++){const x=fours(b,s,p,d,ex);if(x.n){f+=x.n;if(x.pts.length>=2&&x.n===1)open=true}else if(openThree(b,s,p,d,ex,0))t++}
  if(f>=2)return '四四';if(f&&t)return '四三';if(open)return '達四';if(f)return '四';if(t>=2)return '三三';return t?'三':'';
}
export const canPlay=(b,s,p,opt)=>!b[s]&&!(p===1&&!opt&&forbidden(b,s));
const winLine=(b,s,p,opt)=>fiveAt(b,s,p,!opt&&p===1);

export class Game{
  constructor(opt=''){this.opt=opt;this.b=new Uint8Array(NN);this.t=0;this.moves=[];this.line=null}
  static from(opt,m){const g=new Game(opt);for(const u of m)g.push(u);return g}
  name(s){return name(s)}sq(u){return sq(u)}
  can(u){const s=sq(u);return !this.line&&canPlay(this.b,s,this.t+1,this.opt)}
  legal(){const o=[];if(this.line)return o;for(let s=0;s<NN;s++)if(canPlay(this.b,s,this.t+1,this.opt))o.push(name(s));return o}
  push(u){const s=sq(u),p=this.t+1;this.b[s]=p;this.moves.push(u);this.line=winLine(this.b,s,p,this.opt);this.t=1-this.t}
  pop(){const u=this.moves.pop();if(u===undefined)return;this.b[sq(u)]=0;this.line=null;this.t=1-this.t}
  result(){if(this.line)return {winner:1-this.t,reason:'five',line:this.line};if(this.moves.length>=NN||this.moves.length>190&&!this.legal().length)return {winner:-1,reason:'full'};return null}
  count(){let k=0,w=0;for(const x of this.b){if(x===1)k++;else if(x===2)w++}return [k,w]}
  names(){return this.moves.map((u,i)=>(i%2?'白 ':'黒 ')+u.toUpperCase())}
}

// ---- CPU
// 空点 s に p が打ったときの価値(4方向の形の合計)
const V5=1e7,V4O=4e5,V4=12000,V3O=10000,V3=900,V2O=600,V2=80,V1=12;
function lineVal(b,s,p,d,ex){
  const a=LINE[s][d];let best=0,fivePts=0,cntBest=0;
  // s を含む長さ5の窓を全部見る
  const win=[];
  for(let st=1;st<=5;st++){let c=0,ok=true;for(let k=st;k<st+5;k++){const q=a[k];if(q<0){ok=false;break}const v=k===5?p:b[q];if(v===p)c++;else if(v){ok=false;break}}
    if(!ok)continue;if(ex&&(a[st-1]>=0&&b[a[st-1]]===p&&st-1!==5||a[st+5]>=0&&b[a[st+5]]===p&&st+5!==5))continue;win.push([st,c]);if(c>cntBest){cntBest=c;best=1}else if(c===cntBest)best++}
  if(!cntBest)return 0;
  if(cntBest>=5)return V5;
  if(cntBest===4){const pts=new Set();for(const [st,c] of win)if(c===4)for(let k=st;k<st+5;k++)if(k!==5&&!b[a[k]])pts.add(a[k]);return pts.size>=2?V4O:V4}
  if(cntBest===3)return best>=2?V3O:V3;
  if(cntBest===2)return best>=3?V2O:V2*best;
  return V1*best;
}
export function pointVal(b,s,p,opt){let v=0,n4=0,n3=0;const ex=!opt&&p===1;for(let d=0;d<4;d++){const x=lineVal(b,s,p,d,ex);v+=x;if(x===V4)n4++;else if(x===V3O)n3++}
  if(v<V5){if(n4>=2||n4&&n3)v+=2e5;else if(n3>=2)v+=80000}return v}
const near=b=>{const o=[];let any=false;for(let s=0;s<NN;s++){if(b[s]){any=true;continue}const x=s%N,y=s/N|0;let n=false;for(let dy=-2;dy<=2&&!n;dy++)for(let dx=-2;dx<=2;dx++){const i=x+dx,j=y+dy;if(i>=0&&i<N&&j>=0&&j<N&&b[j*N+i]){n=true;break}}if(n)o.push(s)}return any?o:[112]};
function ranked(b,p,opt,k){
  const l=[];for(const s of near(b)){const a=pointVal(b,s,p,opt),d=pointVal(b,s,3-p,opt);l.push({s,a,d,v:a*1.1+d+(14-Math.abs(s%N-7)-Math.abs((s/N|0)-7))})}
  l.sort((x,y)=>y.v-x.v);const out=[];for(const m of l){if(!canPlay(b,m.s,p,opt))continue;out.push(m);if(out.length>=k)break}return out;
}
// p の石で五になる空点
function fivePoints(b,p,opt){const o=[];for(const s of near(b))if(pointVal(b,s,p,opt)>=V5)o.push(s);return o}
let stopAt=0,stop=false,nodes=0;
// 四を打ち続けて勝てるなら、最初の手を返す(四追い)。depth は自分の手数
export function vcf(b,p,opt,depth){
  if((++nodes&63)===0&&performance.now()>stopAt)stop=true;if(stop||depth<=0)return -1;
  const c=near(b);
  for(const s of c)if(pointVal(b,s,p,opt)>=V5&&canPlay(b,s,p,opt))return s;
  if(depth===1)return -1;
  const op=3-p,threat=fivePoints(b,op,opt);if(threat.length>1)return -1;
  for(const s of threat.length?threat:c){
    if(pointVal(b,s,p,opt)<V4||!canPlay(b,s,p,opt))continue;
    b[s]=p;const ex=!opt&&p===1,pts=new Set();for(let d=0;d<4;d++)for(const q of fours(b,s,p,d,ex).pts)pts.add(q);
    let ok=false;
    if(pts.size>=2)ok=true;else if(pts.size===1){const q=[...pts][0];
      if(!opt&&op===1&&forbidden(b,q))ok=true;else{b[q]=op;if(!fiveAt(b,q,op,!opt&&op===1))ok=vcf(b,p,opt,depth-1)>=0;b[q]=0}}
    b[s]=0;if(ok)return s;
  }
  return -1;
}
function evalFor(b,p,opt){let me=0,op=0,m2=0,o2=0;for(const s of near(b)){const a=pointVal(b,s,p,opt),d=pointVal(b,s,3-p,opt);if(a>me){m2=me;me=a}else if(a>m2)m2=a;if(d>op){o2=op;op=d}else if(d>o2)o2=d}
  return me+m2*.5-(op*.8+o2*.4)}
function ab(b,p,opt,d,al,be){
  if((++nodes&31)===0&&performance.now()>stopAt)stop=true;if(stop)return 0;
  if(d<=0)return evalFor(b,p,opt);
  const l=ranked(b,p,opt,d>2?10:7);if(!l.length)return 0;
  if(l.some(m=>m.a>=V5))return V5*10+d;
  const must=l.filter(m=>m.d>=V5);
  let best=-1e12;
  for(const m of must.length?must:l){b[m.s]=p;const v=-ab(b,3-p,opt,d-1,-be,-al);b[m.s]=0;if(stop)return 0;if(v>best){best=v;if(v>al)al=v;if(v>=be)break}}
  return best;
}
export const LEVELS=[
  {block4:.45,block3:.15,noise:1.6,top:8,vcf:0,d:0},
  {block4:.85,block3:.45,noise:.9,top:5,vcf:0,d:0},
  {block4:1,block3:.8,noise:.45,top:4,vcf:0,d:0},
  {block4:1,block3:1,noise:.12,top:3,vcf:4,d:0},
  {block4:1,block3:1,noise:.02,top:10,vcf:8,d:3},
  {block4:1,block3:1,noise:0,top:14,vcf:14,d:6}];
export const HINT=5;
export function think({moves,level,opt=''}){
  const g=Game.from(opt,moves),b=g.b,p=g.t+1,op=3-p,L=LEVELS[level];
  if(!moves.length)return {move:'h8'};
  stopAt=performance.now()+(level>=5?2200:1200);stop=false;nodes=0;
  const l=ranked(b,p,opt,Math.max(L.top,10));if(!l.length)return {move:g.legal()[0]};
  const out=m=>({move:name(m)});
  const win=l.find(m=>m.a>=V5);if(win)return out(win.s);
  const b4=l.find(m=>m.d>=V5);if(b4&&Math.random()<L.block4)return out(b4.s);
  if(L.vcf){const v=vcf(b,p,opt,L.vcf);if(v>=0)return out(v);stop=false}
  let c=l;
  // 弱いレベルは、相手の三を見落とすことがある
  if(Math.random()>=L.block3)c=l.map(m=>({...m,v:m.a*1.1+Math.min(m.d,V2O)})).sort((x,y)=>y.v-x.v);
  if(L.d){
    // 相手の四追いを許す手を外す
    let done=null;
    for(let d=2;d<=L.d;d++){const cur=[];for(const m of c.slice(0,L.top)){b[m.s]=p;let v=-ab(b,op,opt,d-1,-1e12,1e12);
          if(!stop&&v>-V5&&L.vcf){const t=vcf(b,op,opt,Math.min(10,L.vcf));if(t>=0)v=-V5*5+m.v}
          b[m.s]=0;if(stop)break;cur.push([v+m.v*.05,m.s])}
      if(!stop||cur.length>2&&!done)done=cur;if(stop)break}
    if(done?.length){done.sort((x,y)=>y[0]-x[0]);return out(done[0][1])}
  }
  let bm=c[0],bv=-1;for(const m of c.slice(0,L.top)){const x=m.v*(1+Math.random()*L.noise);if(x>bv){bv=x;bm=m}}
  return out(bm.s);
}

// 詰め五目用(黒番・禁じ手なし)
export const solveVcf=(b,d)=>{stop=false;stopAt=performance.now()+3000;return vcf(b,1,'f',d)};
export const fiveSpots=(b,p)=>{const o=[];for(let s=0;s<NN;s++)if(!b[s]&&pointVal(b,s,p,'f')>=V5)o.push(s);return o};
