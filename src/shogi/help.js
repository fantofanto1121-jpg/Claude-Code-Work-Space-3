// 遊び方の図と文章。図は対局と同じ駒の画像を使って描く
const CH='kqbnrp';
const pc={
 reversi:t=>`<i class="pc" style="background-position:${t==='k'?0:100}% 0"></i>`,
 go:t=>`<i class="pc" style="background-position:${t==='k'?0:33.333}% 0"></i>`,
 chess:t=>{const l=t.toLowerCase();return `<i class="pc" style="background-position:${CH.indexOf(l)*20}% ${t===l?100:0}%"></i>`},
 shogi:t=>{const o=t[0]==='^',k=o?t.slice(1):t,n=['K','','R','B','G','S','N','L','P','+R','+B','+S','+N','+L','+P'].indexOf(k),i=n===0?(o?15:1):n+(o?15:0);return `<i class="pc" style="background-position:${i%8/7*100}% ${(i/8|0)/3*100}%"></i>`}
};
// 記号: . 空き / * 行ける所 / x 行けない所 / 末尾の ! 強調 ? 取れる駒 / 囲碁の kb wt は地
export function fig(kind,rows,cap='',o={}){
  const R=rows.map(r=>r.trim().split(/\s+/)),w=Math.max(...R.map(r=>r.length)),e=o.edge||'';
  return `<figure class="fg f-${kind}" style="--n:${w}${o.size?`;--f:${o.size}px`:''}"><div class="fb">${R.map((r,y)=>r.map((c,x)=>{
    let k='';if(/[!]$/.test(c)){k+=' hl';c=c.slice(0,-1)}if(/[?]$/.test(c)){k+=' tk2';c=c.slice(0,-1)}
    if(kind==='chess')k+=(x+y+(o.odd?1:0))%2?' dk':' lt';
    if(kind==='go')k+=(e.includes('t')&&y===0?' et':'')+(e.includes('b')&&y===R.length-1?' eb':'')+(e.includes('l')&&x===0?' el':'')+(e.includes('r')&&x===r.length-1?' er':'');
    return `<div class="c${k}">${c==='.'?'':c==='*'?'<u></u>':c==='x'?'<s></s>':c==='tb'?'<em class="b"></em>':c==='tw'?'<em></em>':pc[kind](c)}</div>`}).join('')).join('')}</div>${cap?`<figcaption>${cap}</figcaption>`:''}</figure>`;
}
export const steps=(...f)=>`<div class="fr seq">${f.join('<svg class="ar" viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>')}</div>`;
export const group=(...f)=>`<div class="fr">${f.join('')}</div>`;
export const helpHtml=H=>`<div class="help">${H.map(([t,...b],i)=>`<section><h3><span class="num">${i+1}</span>${t}</h3>${b.map(x=>x[0]==='<'?x:`<p>${x}</p>`).join('')}</section>`).join('')}</div>`;
