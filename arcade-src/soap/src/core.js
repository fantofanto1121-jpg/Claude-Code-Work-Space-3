// 六角の石けんを重ねてそろえる。セルは [列,行] の並び(奇数行は半分右)
export const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const FULL=10;
const SH=[['.oo.','oooo','.oo.'],['.ooo','oooo','.ooo'],['ooo','oooo','ooo','oooo'].map(s=>s.padEnd(4,'.')),['.oo.','oooo','oooo','oooo','.oo.'],['ooo.','oooo','oo.oo','oooo','ooo.'].map(s=>s.padEnd(5,'.')),['.ooo.','oooo.','ooooo','oooo.','.ooo.'],['o.o.o','oooo.','ooooo','oooo.','o.o.o'],['ooooo','oo.oo','.ooo.','oo.oo','ooooo'].map(s=>s.padEnd(5,'.')),['.oo..','.ooo.','oooo.','ooooo','oooo.','.ooo.'],['ooooo','oooo.','oo.oo','oooo.','ooooo'],['.ooo.','oooo.','oo.oo','oo.o.','ooooo','.oo..']];
export function level(n){const R=rng(n*7919+13),d=clamp((n-1)/79,0,1),hard=n%10===0,rest=n%10===1&&n>1;let si=n===1?0:n<4?1:n<8?2:3+Math.floor(R()*(SH.length-3));if(n>7&&n<20)si=[3,5][n%2];if(n>=30&&SH[si].join('').split('o').length-1<18)si=[5,8,9][n%3];
  const S=SH[si],C=[];S.forEach((s,y)=>[...s].forEach((c,x)=>c==='o'&&C.push({x,y})));const cl=n<3?3:n<7?4:n<16?5:n<56?6:7,col=[...Array(8).keys()];for(let i=7;i;i--){const j=Math.floor(R()*(i+1));[col[i],col[j]]=[col[j],col[i]]}if(n<3){col.splice(0,8,0,2,4)}
  const goal=n===1?20:n===2?40:Math.round((60+d*110+(hard?30:0)-(rest?30:0)+R()*20)/10)*10,L=n<9?0:Math.min(4,Math.floor((n%5===4?3:n%3===0?2:hard?3:R()*2.4)));const id=[...C.keys()];for(let i=0;i<L&&C.length-i>12;i++){const j=Math.floor(R()*id.length),c=C[id.splice(j,1)[0]];c.u=Math.round(goal*(.22+.52*(i+1)/L)/10)*10}
  // はじめから置いてある石けん
  const pre=n<5?0:Math.min(6,Math.floor(1+R()*3+d*2));for(let i=0;i<pre;i++){const j=Math.floor(R()*id.length),c=C[id.splice(j,1)[0]];c.pre=1}
  return{n,C,col:col.slice(0,cl),goal,seed:n*104729+7,mix:lerp(.30,.42,d),as:lerp(.48,.72,d),hard}}
export const dayLevel=k=>{const b=level(30+k%40);return{...b,n:0,seed:k*31+5,goal:Math.round(b.goal/10)*10+20}};
export const endless=s=>({n:-1,C:SH[5].flatMap((s,y)=>[...s].map((c,x)=>c==='o'?{x,y}:null).filter(Boolean)),col:[0,1,2,3,4],goal:Infinity,seed:s,mix:.38,as:.46,end:1});
export class Board{
  constructor(L){this.L=L;this.R=rng(L.seed);this.S=L.C.map(()=>[]);this.lock=L.C.map(c=>c.u||0);this.done=0;this.score=0;this.nb=L.C.map((a,i)=>L.C.map((b,j)=>j).filter(j=>{const b=L.C[j],dy=b.y-a.y,dx=b.x-a.x;return dy===0?Math.abs(dx)===1:Math.abs(dy)===1&&(a.y%2?dx===0||dx===1:dx===0||dx===-1)}));this.col=[...L.col];this.tray=[null,null,null];this.pl=0;L.C.forEach((c,i)=>{if(c.pre)this.S[i]=this.mk(1)});for(let i=0;i<this.S.length;i++)if(this.S[i].length&&this.nb[i].some(j=>this.S[j].length&&this.top(j)===this.top(i)))this.S[i]=[];this.fill()}
  top(i){return this.S[i].at(-1)}run(i){const s=this.S[i];let n=0;while(n<s.length&&s[s.length-1-n]===s.at(-1))n++;return n}
  free(){return this.S.map((s,i)=>i).filter(i=>!this.S[i].length&&!this.lock[i])}
  mk(pre){const R=this.R,C=this.col,n=2+Math.floor(R()*4),k=R()<.34?1:R()<1-this.L.mix*.55?2:3,o=[];const tops=[...new Set(this.S.filter(s=>s.length).map(s=>s.at(-1)))].filter(c=>C.includes(c));let last=-1;for(let i=0;i<Math.min(k,n);i++){let c;do{c=i===Math.min(k,n)-1&&!pre&&tops.length>1&&R()<this.L.as?tops[Math.floor(R()*tops.length)]:C[Math.floor(R()*C.length)]}while(c===last&&C.length>1&&(tops.length>1||R()<.9));if(c===last)c=C[(C.indexOf(c)+1)%C.length];last=c;const m=i===Math.min(k,n)-1?n-o.length:1+Math.floor(R()*(n-o.length-(k-1-i)));for(let j=0;j<Math.max(1,m);j++)o.push(c)}return o}
  fill(){this.tray=[this.mk(),this.mk(),this.mk()]}
  // 置いたあとに起こることを順番に返す
  put(t,i){const s=this.tray[t];if(!s||this.S[i].length||this.lock[i])return null;this.S[i]=s;this.tray[t]=null;this.pl++;const ev=this.settle([i]);if(this.L.end&&this.pl%24===0&&this.col.length<8)this.col.push([0,1,2,3,4,5,7,6].find(c=>!this.col.includes(c)));if(this.tray.every(a=>!a))this.fill(),ev.push({t:'fill'});return ev}
  settle(q){const ev=[];let g=0,ch=0;q=[...q];while(q.length&&g++<400){const i=q.shift();if(!this.S[i].length)continue;const k=this.top(i),cl=[i],pr={[i]:-1};for(const a of cl)for(const b of this.nb[a])if(!(b in pr)&&!this.lock[b]&&this.S[b].length&&this.top(b)===k){pr[b]=a;cl.push(b)}
      if(cl.length>1){// 集め先: ほかの色がまじっていない山、なければ今置いた山
        const val=a=>{const p=this.run(a)===this.S[a].length;return(p?0:100)+(p?this.S[a].length:-this.S[a].length)*.1};
        // まじった山から出ていくほど次の色が見えるので、単色の山へ寄せる
        const to=cl.reduce((m,a)=>val(a)<val(m)?a:m,i),P={[to]:-1},O=[to];for(const a of O)for(const b of this.nb[a])if(!(b in P)&&cl.includes(b)){P[b]=a;O.push(b)}
        for(const a of O.slice(1).reverse()){const n=this.run(a),d=P[a];if(!this.S[a].length||this.top(a)!==k)continue;this.S[a].splice(-n);for(let z=0;z<n;z++)this.S[d].push(k);ev.push({t:'mv',a,b:d,k,n});if(this.S[a].length)q.push(a)}q.unshift(to);const n=this.run(to);if(n>=FULL)this.clear(to,ev,++ch),q.push(to);continue}
      if(this.run(i)>=FULL){this.clear(i,ev,++ch);q.push(i)}}return ev}
  clear(i,ev,ch){const n=this.run(i),k=this.top(i);this.S[i].splice(-n);this.done+=n;const p=n*10+(n-FULL)*10+(ch-1)*50;this.score+=p;ev.push({t:'cl',i,k,n,p,ch});this.lock.forEach((u,j)=>{if(u&&this.done>=u){this.lock[j]=0;ev.push({t:'un',i:j})}})}
  get win(){return this.done>=this.L.goal}get lose(){return!this.win&&!this.free().length}
  wash(i){if(!this.S[i].length||this.lock[i])return null;const n=this.S[i].length;this.S[i]=[];return[{t:'ws',i,n}]}
  move(a,b){if(!this.S[a].length||this.S[b].length||this.lock[b]||a===b)return null;this.S[b]=this.S[a];this.S[a]=[];return this.settle([b])}
  swap(){for(let i=0;i<3;i++)if(this.tray[i])this.tray[i]=this.mk();return[{t:'fill'}]}
}
