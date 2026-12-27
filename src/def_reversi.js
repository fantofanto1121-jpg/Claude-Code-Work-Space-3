import HELP from './help_reversi.js';import * as M from './reversi.js';
const P=(d,f)=>{d.style.backgroundPosition=`${f/8*100}% 0`};
globalThis.GAME={M,U:{id:'reversi',key:'rv_',title:'リバーシ',kind:'リバーシ',sides:['黒','白'],verb:'置く',verb0:'置け',recName:'棋譜',setLabel:'音・盤',legalLabel:'置ける場所を示す',showAll:true,autoPass:true,
 levels:['はじめて遊ぶ人','ルールを覚えた人','角の大事さを知った人','置く場所を選べる人','先を読める人','いちばん強い'],themes:[['green','緑','いつもの盤'],['navy','紺','落ち着いた色']],defaults:{},
 geo:()=>({W:9,H:9,nx:8,ny:8,cw:1,ch:1,ox:.5,oy:.5,cx:[.12],cy:-.02}),coords:()=>['abcdefgh','12345678'],boardImg:t=>`board-${t}.webp`,
 look:(d,p)=>P(d,p===1?0:8),turnOver(e,p,dl){const f=p===2?[1,2,3,4,5,6,7,8]:[7,6,5,4,3,2,1,0];clearTimeout(e.tm);let i=0;const st=()=>{P(e,f[i]);if(++i<8)e.tm=setTimeout(st,32)};e.tm=setTimeout(st,dl)},
 squares:m=>[M.sq(m)],tray(g,sd){const c=g.count()[sd];return `<i class="dc ${sd?'w':'k'}"></i><b class="cnt num">${c}</b>`},
 spin:'<div class="pc" style="background-position:0 0"></div>',record:g=>g.moves.join(' '),
 help:HELP,
 credits:[['木目と布の画像','Poly Haven','CC0 1.0']]}};
