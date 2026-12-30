// 盤: 線を引く、切る、つなぐ
export class Board{constructor(n,sol){this.n=n;this.sol=sol;this.K=sol.length;this.E=new Map();sol.forEach((p,i)=>{this.E.set(p[0],i);this.E.set(p.at(-1),i)});this.L=sol.map(()=>[]);this.act=-1;this.mv=0;this.lastC=-1}
  at(c){for(let i=0;i<this.K;i++){const j=this.L[i].indexOf(c);if(j>=0)return[i,j]}return null}
  done(i){const p=this.L[i];return p.length>1&&this.E.get(p[0])===i&&this.E.get(p.at(-1))===i&&p[0]!==p.at(-1)}
  adj(a,b){const n=this.n,x=Math.abs(a%n-b%n),y=Math.abs(Math.floor(a/n)-Math.floor(b/n));return x+y===1}
  down(c){const e=this.E.get(c),a=this.at(c);this.snap=this.L.map(p=>[...p]);if(e!==undefined){const p=this.L[e];this.act=e;if(a&&p[0]!==c&&p.at(-1)===c&&!this.done(e)){}else{this.L[e]=[c]}}else if(a){this.act=a[0];this.L[a[0]]=this.L[a[0]].slice(0,a[1]+1)}else return false;if(this.act!==this.lastC){this.mv++;this.lastC=this.act}this.base=this.L.map(p=>[...p]);return true}
  // 指の先まで1マスずつのばす
  to(c){const i=this.act;if(i<0)return null;let ev=null;for(let g=0;g<40;g++){const p=this.L[i],h=p.at(-1);if(h===c)return ev;const n=this.n,hx=h%n,hy=Math.floor(h/n),cx=c%n,cy=Math.floor(c/n),dx=cx-hx,dy=cy-hy;const back=p.indexOf(c);if(back>=0){this.L[i]=p.slice(0,back+1);this.heal();return'back'}const T=[];const X=dx?hy*n+hx+Math.sign(dx):-1,Y=dy?(hy+Math.sign(dy))*n+hx:-1;if(Math.abs(dx)>=Math.abs(dy))T.push(X,Y);else T.push(Y,X);let ok=false;for(const t of T){if(t<0)continue;const r=this.step(i,t);if(r){ev=r==='join'||ev!=='join'?r:ev;ok=true;break}}if(!ok)return ev;if(ev==='join')return ev}return ev}
  step(i,t){const p=this.L[i];if(this.done(i))return null;const e=this.E.get(t);if(e!==undefined&&e!==i)return null;const b=p.indexOf(t);if(b>=0){this.L[i]=p.slice(0,b+1);this.heal();return'back'}const a=this.at(t);let r='ext';if(a&&a[0]!==i){this.L[a[0]]=this.L[a[0]].slice(0,a[1]);if(this.L[a[0]].length<2)this.L[a[0]]=[];r='cut'}p.push(t);return this.done(i)?'join':r}
  // 指をもどしたら、切った線も元へ
  heal(){const i=this.act,s=new Set(this.L[i]);this.base.forEach((q,j)=>{if(j===i||q.length<=this.L[j].length)return;let k=0;while(k<q.length&&!s.has(q[k]))k++;if(k>this.L[j].length)this.L[j]=q.slice(0,k)})}
  up(){const i=this.act;this.act=-1;if(i>=0&&this.L[i].length<2)this.L[i]=[];const ch=JSON.stringify(this.snap)!==JSON.stringify(this.L);return ch?this.snap:null}
  fill(){return this.L.reduce((a,p)=>a+(p.length>1?p.length:0),0)}
  won(){return this.fill()===this.n*this.n&&this.L.every((_,i)=>this.done(i))}
  same(i){const a=this.L[i].join(),s=this.sol[i];return a===s.join()||a===[...s].reverse().join()}
  hint(){const c=this.sol.map((_,i)=>i).filter(i=>!this.same(i));if(!c.length)return-1;const i=c.sort((a,b)=>this.sol[a].length-this.sol[b].length)[0],s=new Set(this.sol[i]);this.L.forEach((p,j)=>{if(j===i)return;const k=p.findIndex(q=>s.has(q));if(k>=0)this.L[j]=k<2?[]:p.slice(0,k)});this.L[i]=[...this.sol[i]];return i}}
