import HELP from './help_chess.js';import * as M from './chess.js';
const COL={6:0,5:1,3:2,2:3,4:4,1:5},pos=p=>`background-position:${COL[Math.abs(p)]/5*100}% ${p<0?100:0}%`;
globalThis.GAME={M,U:{id:'chess',key:'ch_',title:'チェス',kind:'チェス',sides:['白','黒'],verb:'指す',verb0:'指せ',recName:'棋譜',setLabel:'音・盤',legalLabel:'動ける場所を示す',moves:true,flip:true,
 levels:['はじめて指す人','駒の動きを覚えた人','少し慣れてきた人','駒損しなくなった人','先を読める人','いちばん強い'],themes:[['wood','木','駒が見やすい'],['marble','大理石','白と黒の石']],defaults:{},
 geo:(o,s)=>s?{W:8.76,H:8.76,nx:8,ny:8,cw:1,ch:1,ox:.38,oy:.38,cx:[8.45],cy:-.01}:({W:9.589,H:8.122,nx:8,ny:8,cw:1,ch:.829,ox:.7945,oy:.661,cx:[7.42],cy:.26}),coords:()=>['abcdefgh','87654321'],boardImg:t=>`board-${t}.webp`,
 look:(d,p)=>{d.style.backgroundPosition=`${COL[Math.abs(p)]/5*100}% ${p<0?100:0}%`},squares:m=>[M.sidx(m),M.sidx(m.slice(2))],check:g=>g.p.check()?g.p.k[g.p.t]:-1,isCap:(m,g)=>!!g.p.b[M.sidx(m.slice(2))],
 promo:(m,t)=>{const v={q:5,r:4,b:3,n:2}[m[4]];return `<div class="pc" style="${pos(t?-v:v)}"></div>${{q:'クイーン',r:'ルーク',b:'ビショップ',n:'ナイト'}[m[4]]}`},
 tray(g,sd){const full={1:8,2:2,3:2,4:2,5:1},c={};for(const x of g.p.b)if(x&&(x<0)!==(sd===1))c[Math.abs(x)]=(c[Math.abs(x)]||0)+1;const s=sd?1:-1;return [5,4,3,2,1].map(k=>{const n=Math.max(0,full[k]-(c[k]||0));return n?`<span class="tk"><i class="pc" style="${pos(k*s)}${s<0?';filter:brightness(1.9)':''}"></i>${n>1?`<em class="num">${n}</em>`:''}</span>`:''}).join('')},
 spin:`<div class="pc" style="${pos(2)}"></div>`,record:(g,n)=>`[White "${n[0]}"]\n[Black "${n[1]}"]\n\n`+g.names().map((x,i)=>(i%2?'':i/2+1+'. ')+x).join(' '),
 help:HELP,
 credits:[['簡略表示の駒の形','DejaVu Sans','Bitstream Vera License'],['チェス駒と盤の3Dモデル','Poly Haven(Chess Set)','CC0 1.0'],['木目の画像','Poly Haven','CC0 1.0']]}};
