// 盤の決まりごと。画面を持たないので node でも確かめられる
export function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const hash=s=>[...s].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619),2166136261)>>>0;
// DIR: 0=上 1=右 2=下 3=左
const DIR=[[0,-1],[1,0],[0,1],[-1,0]];
export class Board{
  constructor(n,seed){this.n=n;this.seed=seed??(Math.random()*2**32)>>>0;this.turn=0;this.score=0;this.tiles=[];this.id=1}
  at(x,y){return this.tiles.find(t=>t.x===x&&t.y===y)}
  // 同じ種と手数なら同じ場所に出る(「今日の盤」は全員同じ条件になる)
  spawn(){const free=[];for(let y=0;y<this.n;y++)for(let x=0;x<this.n;x++)if(!this.at(x,y))free.push([x,y]);if(!free.length)return null;
    const r=rng((this.seed+Math.imul(this.turn*2+this.tiles.length+1,2654435761))>>>0),[x,y]=free[r()*free.length|0],t={id:this.id++,x,y,v:r()<.9?2:4};this.tiles.push(t);return t}
  move(d){const[dx,dy]=DIR[d],n=this.n,order=[...this.tiles].sort((a,b)=>(b.x*dx+b.y*dy)-(a.x*dx+a.y*dy)),done=new Set(),moves=[],merges=[];let gain=0,moved=false;
    for(const t of order){let x=t.x,y=t.y;for(;;){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=n||ny>=n)break;const o=this.at(nx,ny);if(o){if(o.v===t.v&&!done.has(o.id)){x=nx;y=ny}break}x=nx;y=ny}
      if(x===t.x&&y===t.y)continue;const o=this.at(x,y);moved=true;moves.push({id:t.id,x,y});t.x=x;t.y=y;
      if(o&&o!==t){const m={id:this.id++,x,y,v:t.v*2,from:[t.id,o.id]};gain+=m.v;this.tiles=this.tiles.filter(k=>k!==t&&k!==o);this.tiles.push(m);done.add(m.id);merges.push(m)}}
    if(!moved)return null;this.score+=gain;this.turn++;return{moves,merges,gain}}
  get max(){return this.tiles.reduce((m,t)=>Math.max(m,t.v),0)}
  stuck(){if(this.tiles.length<this.n*this.n)return false;return this.tiles.every(t=>[[1,0],[0,1]].every(([a,b])=>this.at(t.x+a,t.y+b)?.v!==t.v))}
  save(){return{n:this.n,seed:this.seed,turn:this.turn,score:this.score,id:this.id,t:this.tiles.map(t=>[t.id,t.x,t.y,t.v])}}
  static load(s){const b=new Board(s.n,s.seed);b.turn=s.turn;b.score=s.score;b.id=s.id;b.tiles=s.t.map(([id,x,y,v])=>({id,x,y,v}));return b}
}
