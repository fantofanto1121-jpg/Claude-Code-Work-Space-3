import HELP from './help_go.js';import * as M from './go.js';
const L='ABCDEFGHJKLMNOPQRST',geo=o=>{const n=+o||9,u=9.6/(n-1+1.44);return {W:9.6,H:9.6,nx:n,ny:n,cw:u,ch:u,ox:.22*u,oy:.22*u,cx:[n>13?.02:.08],cy:n>13?-.06:0}};
globalThis.GAME={M,U:{id:'go',key:'go_',title:'囲碁',kind:'囲碁',sides:['黒','白'],verb:'打つ',verb0:'打て',recName:'棋譜',setLabel:'音・盤',legalLabel:'',ratedOpt:'9',ratedNote:'9路盤で打ちます。',
 optTitle:'盤の大きさ',opts:[['9','9路','短い対局'],['13','13路','ほどよい長さ'],['19','19路','本格的']],
 levels:['はじめて打つ人','石の取り方を覚えた人','少し慣れてきた人','地を囲える人','先を読める人','いちばん強い'],themes:[['kaya','榧','明るい木目'],['dark','欅','濃い木目']],defaults:{confirmMove:true},
 geo,coords:o=>{const n=+o||9;return [L.slice(0,n),[...Array(n)].map((_,i)=>n-i)]},boardImg:(t,o)=>`board-${t}-${o||9}.webp`,
 look:(d,p,s=0)=>{d.style.backgroundPosition=`${(p===1?0:1+(s*7+(s>>2))%3)/3*100}% 0`},squares:(m,g)=>[g.sq(m)],
 tray(g,sd){return `<i class="dc ${sd?'k':'w'}"></i><b class="cnt num">${g.cap[sd]}</b><small>アゲハマ</small>${sd?'<small class="km">コミ 6目半</small>':''}`},
 spin:'<div class="pc" style="background-position:0 0"></div>',record:(g,n,o)=>`(;GM[1]FF[4]SZ[${o||9}]KM[6.5]PB[${n[0]}]PW[${n[1]}]`+g.moves.map((m,i)=>`;${i%2?'W':'B'}[${m==='pass'?'':m}]`).join('')+')',
 help:HELP,
 credits:[['木目の画像','Poly Haven','CC0 1.0']]}};
