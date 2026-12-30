// 重なった札。上に何ものっていない札だけ取れる
export const IT=['b0','b1','b2','b3','s0','s1','y0','y1','sc','pi','cu','ta','bo','la','st','he','ne','ch','th','zi','ho'],TRAY=7,LAST=120;
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const over=(a,b)=>a.z>b.z&&Math.abs(a.x-b.x)<2&&Math.abs(a.y-b.y)<2;
export const spec=n=>{const c=(n-1)%10,t=Math.min(1,(n-1)/90),hard=c===9?1:0;return{n,cnt:3*Math.round(n<=3?[3,5,8][n-1]:10+t*14+c*.45+hard*2),kind:n<=3?[3,4,6][n-1]:Math.round(6.2+t*4.6+c*.14+hard),open:n<=3?2:Math.round(2.4+t*1.0+hard*.6),layer:n<=3?[1,2,3][n-1]:Math.round(3+t*2.2),w:n<4?4:n<12?5:n<30?6:7,h:n<4?4:n<12?6:n<30?7:8}};
export function gen(o,seed){for(let q=0;q<60;q++){const R=rng(seed*7919+q*101),B=[],W=o.w*2,H=o.h*2,sty=Math.floor(R()*5);
    // 左右対称に、下の段ほど広く積む
    for(let z=0;z<o.layer;z++){const px=z%2,py=(z+(sty>2?1:0))%2,sh=z/o.layer,cand=[];for(let y=py;y<=H-2;y+=2)for(let x=px;x<=W-2;x+=2){if(x>W-2-x)continue;const cx=Math.abs(x+1-o.w)/o.w,cy=Math.abs(y+1-o.h)/o.h;const d=sty===0?Math.max(cx,cy):sty===1?(cx+cy)*.72:sty===2?Math.hypot(cx,cy)*.86:sty===3?Math.abs(cx-cy)*.55+Math.max(cx,cy)*.55:Math.max(cx*.55,cy);cand.push({x,y,z,d:d+R()*.45+sh*.12})}
      cand.sort((a,b)=>a.d-b.d);const want=o.cnt/o.layer*(1.35-.7*sh);let k=0;for(const c of cand){if(k>=want)break;B.push({x:c.x,y:c.y,z});k++;const m=W-2-c.x;if(m!==c.x){B.push({x:m,y:c.y,z});k++}}}
    if(B.length<o.cnt)for(let y=0;y<=H-2&&B.length<o.cnt;y+=2)for(let x=0;x<=W-2&&B.length<o.cnt;x+=2)if(!B.some(b=>b.z===0&&b.x===x&&b.y===y))B.push({x,y,z:0});
    // 数を合わせる: 上から、だれの下にもない札をへらす
    while(B.length>o.cnt){const F=B.filter(b=>!B.some(a=>over(a,b)));const m=F.reduce((a,b)=>b.z<a.z?b:a);B.splice(B.indexOf(m),1)}
    if(B.length!==o.cnt)continue;
    // 取る順をひとつ決め、その順なら必ずとけるように絵をわりふる
    const left=new Set(B),ord=[];while(left.size){const F=[...left].filter(b=>![...left].some(a=>over(a,b)));const b=F[Math.floor(R()*F.length)];left.delete(b);ord.push(b)}
    const kinds=IT.map((_,i)=>i).sort(()=>R()-.5).slice(0,o.kind),bag=[];while(bag.length<o.cnt/3)bag.push(...[...kinds].sort(()=>R()-.5));bag.length=o.cnt/3;
    const op=[];let held=0;for(let i=0;i<ord.length;i++){const rem=ord.length-i;let g;const need=op.reduce((a,b)=>a+3-b.n,0);const canNew=bag.length&&op.length<o.open&&held+1<TRAY&&held-0+1<=o.open*2-1;if(canNew&&(op.length===0||R()<.55)){let j=bag.findIndex(k=>!op.some(a=>a.k===k));if(j<0)j=-1;if(j>=0){g={k:bag.splice(j,1)[0],n:0};op.push(g)}}if(!g){const fin=held>=TRAY-2?op.filter(a=>a.n===Math.max(...op.map(b=>b.n))):op;g=fin[Math.floor(R()*fin.length)]}if(!g){g={k:bag.shift(),n:0};op.push(g)}ord[i].k=g.k;g.n++;held++;if(g.n===3){held-=3;op.splice(op.indexOf(g),1)}if(held>=TRAY){g=null;break}}
    if(ord.every(b=>b.k!==undefined)){B.forEach((b,i)=>{b.id=i});B.ord=ord.map(b=>b.id);return B}}return null}
export class Box{constructor(B){this.B=B;this.T=[];this.H=[];this.side=[];this.n=B.length;this.free();}
  free(){for(const b of this.B)b.f=!this.B.some(a=>over(a,b))}
  push(b){// 同じ絵のとなりへ入れる
    let i=this.T.map(t=>t.k).lastIndexOf(b.k);i=i<0?this.T.length:i+1;this.T.splice(i,0,b);const S=this.T.filter(t=>t.k===b.k);if(S.length>=3){const out=S.slice(0,3);this.T=this.T.filter(t=>!out.includes(t));this.H=this.H.filter(h=>!out.includes(h.b));return out}return null}
  take(b){if(this.T.length>=TRAY)return null;const s=this.side.indexOf(b);if(s>=0)this.side.splice(s,1);else{if(!b.f)return null;this.B.splice(this.B.indexOf(b),1)}this.H.push({b,s:s>=0});const o=this.push(b);this.free();return{out:o,win:!this.B.length&&!this.side.length&&!this.T.length,lose:this.T.length>=TRAY}}
  undo(){const h=this.H.pop();if(!h)return null;this.T.splice(this.T.indexOf(h.b),1);h.s?this.side.push(h.b):this.B.push(h.b);this.free();return h.b}
  mix(R){const L=[...this.B,...this.side],K=L.map(b=>b.k);for(let i=K.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[K[i],K[j]]=[K[j],K[i]]}
    // 手持ちの相方を、取れる札へ寄せる
    L.forEach((b,i)=>b.k=K[i]);const need=[...new Set(this.T.map(t=>t.k))],F=L.filter(b=>b.f||this.side.includes(b));let u=0;for(const k of need){const m=3-this.T.filter(t=>t.k===k).length;for(let q=0;q<m&&u<F.length;q++){const s=L.find(b=>b.k===k&&!F.slice(0,u).includes(b));if(!s)break;const t=F[u++];[s.k,t.k]=[t.k,s.k]}}}
  pull(){const o=this.T.splice(0,3);for(const b of o){this.side.push(b);this.H=this.H.filter(h=>h.b!==b)}return o}}
