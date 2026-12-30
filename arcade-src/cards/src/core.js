// カードの規則。札は 0〜51(スパイダーは 0〜103)、色柄 = 札%52/13、数 = 札%13
export const RG=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const suit=c=>c%52/13|0,num=c=>c%13,red=c=>{const s=suit(c);return s===1||s===2};
const shuffle=(n,s)=>{const r=RG(s*7919+13),a=Array.from({length:n},(_,i)=>i);for(let i=n;i-->1;){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const top=a=>a[a.length-1];
export class Game{
  constructor(k,seed,o={}){this.k=k;this.seed=seed;this.o=o;this.moves=0;this.hist=[];const P=this.P=[],U=this.U=new Set();const add=(t,x=0)=>P.push(Object.assign([],{t,x}))-1;
    if(k==='kl'){this.stock=add('stock');this.waste=add('waste');this.fo=[0,1,2,3].map(i=>add('found',i));this.ta=[0,1,2,3,4,5,6].map(i=>add('tab',i));const D=shuffle(52,seed);let q=0;for(let i=0;i<7;i++)for(let j=0;j<=i;j++){P[this.ta[i]].push(D[q]);if(j===i)U.add(D[q]);q++}P[this.stock].push(...D.slice(q))}
    else if(k==='fc'){this.fr=[0,1,2,3].map(i=>add('free',i));this.fo=[0,1,2,3].map(i=>add('found',i));this.ta=Array.from({length:8},(_,i)=>add('tab',i));const D=shuffle(52,seed);D.forEach((c,i)=>{P[this.ta[i%8]].push(c);U.add(c)})}
    else{this.stock=add('stock');this.fo=[add('found',0)];this.ta=Array.from({length:10},(_,i)=>add('tab',i));const ns=o.suits||1,D=shuffle(104,seed).map(c=>{const r=c%13,q=c/13|0;return ns===4?c:ns===2?[c,c][0]:c});this.map=c=>{const q=(c/13|0),s=ns===4?q%4:ns===2?q%2:0;return s*13+c%13};let q=0;for(let i=0;i<54;i++){const t=P[this.ta[i%10]];t.push(D[q]);if(i>=44)U.add(D[q]);q++}P[this.stock].push(...D.slice(q))}
    this.face=this.map||(c=>c)}
  // スパイダーは黒と赤の柄だけを使う
  s(c){const f=this.face(c),q=f/13|0;return this.k==='sp'?(this.o.suits===2?[0,1][q]:q):q}
  n(c){return c%13}
  rd(c){const s=this.s(c);return s===1||s===2}
  snap(){return{P:this.P.map(p=>p.slice()),U:[...this.U],m:this.moves}}
  back(s){s.P.forEach((p,i)=>{const q=this.P[i];q.length=0;q.push(...p)});this.U=new Set(s.U);this.moves=s.m}
  push(){this.hist.push(this.snap());if(this.hist.length>800)this.hist.shift()}
  undo(){const s=this.hist.pop();if(!s)return false;const m=this.moves;this.back(s);this.moves=m+1;this.un=(this.un||0)+1;return true}
  pile(c){for(let i=0;i<this.P.length;i++){const j=this.P[i].indexOf(c);if(j>=0)return[i,j]}return null}
  cap(emp){const f=this.fr.filter(i=>!this.P[i].length).length,e=this.ta.filter(i=>!this.P[i].length).length-(emp?1:0);return(f+1)*2**Math.max(0,e)}
  // i枚目から下をまとめて持てるか
  can(p,i){const a=this.P[p],t=a.t;if(i<0||i>=a.length||!this.U.has(a[i]))return false;if(t==='stock')return false;if(t==='waste'||t==='found'||t==='free')return i===a.length-1&&this.k!=='sp';for(let j=i;j<a.length-1;j++){const x=a[j],y=a[j+1];if(this.n(x)!==this.n(y)+1)return false;if(this.k==='sp'?this.s(x)!==this.s(y):this.rd(x)===this.rd(y))return false}if(this.k==='fc'&&a.length-i>this.cap(0))return false;return true}
  ok(p,i,q){if(p===q)return false;const a=this.P[p],b=this.P[q],c=a[i],n=a.length-i;if(b.t==='found'){if(this.k==='sp'||n>1||a.t==='found')return false;return b.length?this.s(top(b))===this.s(c)&&this.n(c)===this.n(top(b))+1:this.n(c)===0}if(b.t==='free')return n===1&&!b.length&&a.t!=='free';if(b.t!=='tab')return false;if(this.k==='fc'&&n>this.cap(!b.length))return false;if(!b.length)return this.k==='kl'?this.n(c)===12:true;const d=top(b);if(!this.U.has(d)||this.n(d)!==this.n(c)+1)return false;return this.k==='sp'||this.rd(d)!==this.rd(c)}
  mv(p,i,q){this.push();this.moves++;const a=this.P[p],b=this.P[q],r=a.splice(i);b.push(...r);const f=this.flip(p);this.fin();return f}
  flip(p){const a=this.P[p];if(a.t==='tab'&&a.length&&!this.U.has(top(a))){this.U.add(top(a));return true}return false}
  fin(){if(this.k!=='sp')return;this.done=null;for(const t of this.ta){const a=this.P[t];if(a.length<13)continue;const i=a.length-13;if(this.n(a[i])===12&&this.n(top(a))===0&&this.can(t,i)){this.done=a.splice(i);this.P[this.fo[0]].push(...this.done);this.flip(t)}}}
  draw(){const s=this.P[this.stock];if(this.k==='sp'){if(!s.length||this.ta.some(t=>!this.P[t].length))return s.length?'empty':false;this.push();this.moves++;for(const t of this.ta){const c=s.pop();this.U.add(c);this.P[t].push(c)}this.fin();return true}const w=this.P[this.waste];if(!s.length){if(!w.length)return false;this.push();this.moves++;while(w.length){const c=w.pop();this.U.delete(c);s.push(c)}return true}this.push();this.moves++;for(let i=0;i<(this.o.d||1)&&s.length;i++){const c=s.pop();this.U.add(c);w.push(c)}return true}
  won(){return this.k==='sp'?this.P[this.fo[0]].length===104:this.fo.every(f=>this.P[f].length===13)}
  // たたいた札の、いちばん良い行き先
  best(p,i){if(!this.can(p,i))return-1;const a=this.P[p],n=a.length-i;let b=-1,bs=-1e9;for(let q=0;q<this.P.length;q++){if(!this.ok(p,i,q))continue;const d=this.P[q];let s=0;if(d.t==='found')s=a.t==='found'?-99:100;else if(d.t==='tab'){s=d.length?50+(this.k==='sp'&&this.s(top(d))===this.s(a[i])?30+d.length:0)+d.length*.01:10;if(!d.length&&i===0&&a.t==='tab')s=-50;if(a.t==='found')s-=60}else if(d.t==='free')s=1;if(s>bs){bs=s;b=q}}return bs<=-50?-1:b}
  // 手がかり。役に立つ順に並べた手の一覧
  hints(){const L=[];for(let p=0;p<this.P.length;p++){const a=this.P[p];if(!a.length||a.t==='stock'||a.t==='found')continue;for(let i=a.t==='tab'?0:a.length-1;i<a.length;i++){if(!this.can(p,i))continue;for(let q=0;q<this.P.length;q++){if(!this.ok(p,i,q))continue;const d=this.P[q],opens=a.t==='tab'&&i>0&&!this.U.has(a[i-1]),clear=a.t==='tab'&&i===0;let s=0;if(d.t==='found'){s=60-this.n(a[i]);if(opens)s+=30;if(this.n(a[i])<2)s+=60}else if(d.t==='free')s=2-(a.length-i)*.1+(i>0&&a.t==='tab'&&this.near(a[i-1])?6:0);else{if(!d.length){if(clear)continue;s=opens?40:this.k==='sp'?6:a.t==='waste'?35:4}else{s=opens?70+(i?1:0):clear?(this.k==='kl'?this.king()?38:3:44):a.t==='waste'?34:a.t==='free'?46:8;if(this.k==='sp'){const same=this.s(top(d))===this.s(a[i]),was=i>0&&this.U.has(a[i-1])&&this.n(a[i-1])===this.n(a[i])+1,ws=was&&this.s(a[i-1])===this.s(a[i]);s+=same?25:0;if(was&&!same||ws)s=-1}else if(i>0&&this.U.has(a[i-1])&&this.n(a[i-1])===this.n(a[i])+1&&this.rd(a[i-1])!==this.rd(a[i])){s=this.top_(a[i-1])?28:-1}}}if(s>0)L.push([s,p,i,q])}}}return L.sort((a,b)=>b[0]-a[0])}
  near(c){return this.fo.some(f=>{const t=this.P[f];return t.length?this.s(top(t))===this.s(c)&&this.n(top(t))+1===this.n(c):this.n(c)===0})}
  top_(c){return this.near(c)}
  king(){return this.ta.some(t=>{const a=this.P[t],i=a.findIndex(c=>this.U.has(c));return i>0&&this.n(a[i])===12})||this.P[this.waste].some(c=>this.n(c)===12)}
  // 全部めくれていれば、あとは自動で片づく
  easy(){if(this.k==='sp')return false;if(this.k==='kl')return!this.P[this.stock].length&&this.P[this.waste].length<=1&&this.ta.every(t=>this.P[t].every(c=>this.U.has(c)));return this.ta.every(t=>{const a=this.P[t];for(let i=1;i<a.length;i++)if(this.n(a[i])>this.n(a[i-1]))return false;return true})}
  next(){let b=null;for(let p=0;p<this.P.length;p++){const a=this.P[p];if(!a.length||a.t==='found'||a.t==='stock')continue;for(const f of this.fo)if(this.ok(p,a.length-1,f)&&(!b||this.n(top(a))<b[3]))b=[p,a.length-1,f,this.n(top(a))]}return b}
  // もう場に出しても困らない札か
  safe(c){const n=this.n(c);if(n<2)return true;const h=s=>this.fo.reduce((a,f)=>{const t=this.P[f];return t.length&&this.s(t[0])===s?t.length:a},0);return this.rd(c)?h(0)>=n&&h(3)>=n:h(1)>=n&&h(2)>=n}
  stuck(){if(this.hints().length)return false;if(this.k==='fc')return true;if(this.k==='sp')return!this.P[this.stock].length;const T=[...this.P[this.stock],...this.P[this.waste]];if(this.o.d===3){const s=this.P[this.stock].slice().reverse(),w=this.P[this.waste],a=[],f=[...w,...s];for(let i=2;i<f.length;i+=3)a.push(f[i]);if(f.length)a.push(f[f.length-1]);for(let i=w.length+2;i<f.length;i+=3)a.push(f[i]);T.length=0;T.push(...a)}for(const c of T){if(this.near(c))return false;for(const t of this.ta){const d=this.P[t];if(d.length?this.n(top(d))===this.n(c)+1&&this.rd(top(d))!==this.rd(c):this.n(c)===12)return false}}return true}
}
