// リバーシ。盤は 0=空 1=黒 2=白。手は "d3" か "pass"
export const N=8;
const DIR=[-9,-8,-7,-1,1,7,8,9];
const RAYS=[];for(let s=0;s<64;s++){RAYS[s]=[];for(const d of DIR){const a=[];let r=s>>3,c=s&7;const dr=Math.round(d/8),dc=d-dr*8;r+=dr;c+=dc;while(r>=0&&r<8&&c>=0&&c<8){a.push(r*8+c);r+=dr;c+=dc}if(a.length>1)RAYS[s].push(a)}}
export const sq=u=>(+u[1]-1)*8+u.charCodeAt(0)-97,name=s=>String.fromCharCode(97+(s&7))+((s>>3)+1);
export function flips(b,s,me){if(b[s])return [];const op=3-me,out=[];for(const a of RAYS[s]){let i=0;while(i<a.length&&b[a[i]]===op)i++;if(i&&i<a.length&&b[a[i]]===me)for(let k=0;k<i;k++)out.push(a[k])}return out}
export function canPut(b,s,me){if(b[s])return false;const op=3-me;for(const a of RAYS[s]){if(b[a[0]]!==op)continue;let i=1;while(i<a.length&&b[a[i]]===op)i++;if(i<a.length&&b[a[i]]===me)return true}return false}
export const legal=(b,me)=>{const o=[];for(let s=0;s<64;s++)if(!b[s]&&canPut(b,s,me))o.push(s);return o};
export class Game{
  constructor(){this.b=new Uint8Array(64);this.b[27]=this.b[36]=2;this.b[28]=this.b[35]=1;this.t=0;this.moves=[];this.hist=[]}
  static from(o,m){const g=new Game();for(const u of m)g.push(u);return g}
  legal(){const l=legal(this.b,this.t+1).map(name);return l.length?l:this.over()?[]:['pass']}
  push(u){const me=this.t+1;this.hist.push(this.b.slice());this.last=null;if(u!=='pass'){const s=sq(u),f=flips(this.b,s,me);this.b[s]=me;for(const x of f)this.b[x]=me;this.last={s,f}}this.moves.push(u);this.t=1-this.t}
  pop(){if(!this.moves.length)return;this.b=this.hist.pop();this.moves.pop();this.t=1-this.t;this.last=null}
  over(){return !legal(this.b,1).length&&!legal(this.b,2).length}
  count(){let k=0,w=0;for(const x of this.b){if(x===1)k++;else if(x===2)w++}return [k,w]}
  result(){if(!this.over())return null;const [k,w]=this.count();return {winner:k>w?0:w>k?1:-1,reason:'count',text:`黒 ${k}　白 ${w}`}}
  names(){return this.moves.map((u,i)=>(i%2?'白 ':'黒 ')+(u==='pass'?'パス':u))}
}
// ---- CPU
const W=[120,-28,18,6,6,18,-28,120,-28,-48,-4,-3,-3,-4,-48,-28,18,-4,10,3,3,10,-4,18,6,-3,3,2,2,3,-3,6,6,-3,3,2,2,3,-3,6,18,-4,10,3,3,10,-4,18,-28,-48,-4,-3,-3,-4,-48,-28,120,-28,18,6,6,18,-28,120];
const CORN=[[0,1,8,9],[7,6,15,14],[56,57,48,49],[63,62,55,54]];
let stopAt=0,stop=false,nodes=0;
function ev(b,me){const op=3-me;let v=0,n=0;for(let s=0;s<64;s++){const x=b[s];if(x){n++;v+=x===me?W[s]:-W[s]}}
  for(const [c,...r] of CORN)if(b[c])for(const s of r)if(b[s])v+=(b[s]===me?1:-1)*((b[c]===b[s]?14:0)-W[s]);
  let m=0;for(let s=0;s<64;s++)if(!b[s]){if(canPut(b,s,me))m++;if(canPut(b,s,op))m--}
  return v+m*(n<46?9:4)}
const ORD=[...Array(64).keys()].sort((a,b)=>W[b]-W[a]);
function ab(b,me,d,al,be,passed,end){
  if((++nodes&511)===0&&performance.now()>stopAt)stop=true;if(stop)return 0;
  if(d<=0&&!end)return ev(b,me);let any=false,best=-1e9;
  for(const s of ORD){if(b[s])continue;const f=flips(b,s,me);if(!f.length)continue;any=true;b[s]=me;for(const x of f)b[x]=me;const v=-ab(b,3-me,d-1,-be,-al,false,end);b[s]=0;for(const x of f)b[x]=3-me;if(stop)return 0;if(v>best){best=v;if(v>al)al=v;if(v>=be)break}}
  if(any)return best;if(passed){let k=0;for(const x of b)if(x===me)k++;else if(x)k--;return k*1000}return -ab(b,3-me,d,-be,-al,true,end)}
export const LEVELS=[{d:0,miss:.5,noise:60,end:0},{d:0,miss:.18,noise:36,end:0},{d:1,miss:.08,noise:26,end:2},{d:2,miss:.03,noise:14,end:5},{d:3,miss:0,noise:7,end:8},{d:5,miss:0,noise:2,end:10},{d:9,miss:0,noise:0,end:13}];
export const HINT=6;
export function think({moves,level}){
  const g=Game.from(0,moves),b=g.b,me=g.t+1,L=LEVELS[level],l=legal(b,me);if(!l.length)return {move:'pass'};
  if(Math.random()<L.miss)return {move:name(l[Math.random()*l.length|0])};
  let em=0;for(const x of b)if(!x)em++;stopAt=performance.now()+(level===HINT?1500:1200);const end=em<=L.end;let done=null;
  for(let d=end?60:Math.min(1,L.d);d<=(end?60:L.d);d++){stop=false;const cur=[];for(const s of l){const f=flips(b,s,me);b[s]=me;for(const x of f)b[x]=me;const v=-ab(b,3-me,d,-1e9,1e9,false,end);b[s]=0;for(const x of f)b[x]=3-me;if(stop)break;cur.push([v,s])}if(cur.length===l.length)done=cur;if(stop)break}
  if(!done)done=l.map(s=>[W[s],s]);
  let bv=-1e9,bm=l[0];for(const [v,s] of done){const x=v+(end?0:(Math.random()+Math.random()-1)*L.noise);if(x>bv){bv=x;bm=s}}return {move:name(bm),score:bv}
}
