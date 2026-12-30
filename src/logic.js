// 盤の作り方。同じ面は、いつ開いても同じ並びになる
import {PACKS} from './words.js';
export const TOTAL=PACKS.length*8;
const SMALL={'ぁ':'あ','ぃ':'い','ぅ':'う','ぇ':'え','ぉ':'お','ゃ':'や','ゅ':'ゆ','ょ':'よ','っ':'つ'};
export const big=w=>[...w].map(c=>SMALL[c]||c).join('');
const R=[0,1],Dn=[1,0],DR=[1,1],UR=[-1,1],L=[0,-1],U=[-1,0],UL=[-1,-1],DL=[1,-1];
export const DIRS=[R,Dn,DR,UR,L,U,UL,DL];
const COMMON='いうんかしたのくきとこつるまさりらおあなにすけせもはちみれめやゆよわ';
const BAD=['うんこ','うんち','ちんこ','ちんちん','まんこ','まんまん','しね','ころす','ばか','あほ','くそ','きちがい','れいぷ','せくす','おつぱい','ぶす','でぶ','はげ','めくら','つんぼ','えろ','やりまん','ちくび','いんけい','きんたま','おめこ','かたわ','しな人'];
function rng(seed){let a=2166136261;for(const c of seed)a=Math.imul(a^c.charCodeAt(0),16777619);
  return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const shuffle=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function lines(g,n,s){const out=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(const[dy,dx]of DIRS){let i=0;for(;i<s.length;i++){const Y=y+dy*i,X=x+dx*i;if(Y<0||X<0||Y>=n||X>=n||g[Y*n+X]!==s[i])break}if(i===s.length)out.push([y*n+x,(y+dy*(i-1))*n+x+dx*(i-1)])}return out}
export function cells(n,a,b){const y=a/n|0,x=a%n,Y=b/n|0,X=b%n,len=Math.max(Math.abs(Y-y),Math.abs(X-x))+1,dy=Math.sign(Y-y),dx=Math.sign(X-x);return Array.from({length:len},(_,i)=>(y+dy*i)*n+x+dx*i)}
function make(seed,pack,n,count,dirs){
  for(let t=0;t<400;t++){
    const r=rng(seed+':'+t),pick=[];
    for(const w of shuffle(pack,r)){const b=big(w),rv=[...b].reverse().join('');if(b.length<2||b.length>n||b===rv)continue;
      if(pick.some(p=>p.b.includes(b)||b.includes(p.b)||p.b.includes(rv)||rv.includes(p.b)))continue;
      pick.push({w,b});if(pick.length>count)break}
    if(pick.length<=count)continue;
    const g=Array(n*n).fill('');let ok=true;
    for(const p of [...pick].sort((a,b)=>b.b.length-a.b.length)){
      const d=dirs[r()*dirs.length|0],cand=[];
      for(const[dy,dx]of [d,...shuffle(dirs,r)]){
        for(let y=0;y<n;y++)for(let x=0;x<n;x++){const len=p.b.length,ey=y+dy*(len-1),ex=x+dx*(len-1);if(ey<0||ex<0||ey>=n||ex>=n)continue;
          let over=0,i=0;for(;i<len;i++){const c=g[(y+dy*i)*n+x+dx*i];if(c&&c!==p.b[i])break;if(c)over++}
          if(i===len&&over<len)cand.push({y,x,dy,dx,s:Math.min(over,2)+r()*2.2})}
        if(cand.length)break}
      if(!cand.length){ok=false;break}
      const c=cand.sort((a,b)=>b.s-a.s)[0];for(let i=0;i<p.b.length;i++)g[(c.y+c.dy*i)*n+c.x+c.dx*i]=p.b[i]}
    if(!ok)continue;
    const pool=pick.map(p=>p.b).join('')+COMMON;
    for(let i=0;i<g.length;i++)if(!g[i])g[i]=pool[r()*pool.length|0];
    if(BAD.some(b=>lines(g,n,b).length))continue;
    if(pick.some(p=>lines(g,n,p.b).length!==1))continue;
    for(const p of pick){[p.a,p.z]=lines(g,n,p.b)[0]}
    const bonus=pick.pop();
    return{n,g,words:shuffle(pick,r),bonus}
  }
  throw new Error('make '+seed);
}
export function stage(i){const p=i/8|0,k=i%8,n=p===0?(k<4?6:7):p<3?7:p<6?8:9,count=n===6?4+(k>1):n===7?(p?6:5):n===8?7:8,
  dirs=p===0?(k<4?[R,Dn]:[R,Dn,DR]):p<3?[R,Dn,DR,UR]:p<6?[R,Dn,DR,UR,L,U]:DIRS;
  return{...make('s'+i,PACKS[p].words.split(' '),n,count,dirs),pack:p,k,veiled:k===7,pic:PACKS[p].pics[k]}}
export function daily(day){const r=rng('d'+day),p=r()*PACKS.length|0,k=r()*8|0;
  return{...make('d'+day,PACKS[p].words.split(' '),8,8,[R,Dn,DR,UR,L,U]),pack:p,k,veiled:false,pic:PACKS[p].pics[k]}}
