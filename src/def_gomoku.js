import HELP from './help_gomoku.js';import * as M from './gomoku.js';
const L='ABCDEFGHIJKLMNO',u=9.6/15.44,geo=()=>({W:9.6,H:9.6,nx:15,ny:15,cw:u,ch:u,ox:.22*u,oy:.22*u,cx:[.02],cy:-.06});
globalThis.GAME={M,U:{id:'gomoku',key:'gm_',title:'五目並べ',kind:'五目並べ',sides:['黒','白'],verb:'打つ',verb0:'打て',recName:'棋譜',setLabel:'音・盤',legalLabel:'打てない場所(禁じ手)に印をつける',ratedOpt:'',ratedNote:'禁じ手ありのルールです。',
 optTitle:'ルール',opts:[['f','禁じ手なし','気軽に遊ぶ'],['','禁じ手あり','黒の三三・四四・長連は禁止']],
 levels:['はじめて打つ人','四を止められる人','三に気づける人','四三をねらえる人','先を読める人','いちばん強い'],themes:[['kaya','榧','明るい木目'],['dark','欅','濃い木目']],defaults:{showCoords:false,confirmMove:matchMedia('(pointer:coarse)').matches,showThreat:true},
 lines:n=>{const P=[];for(let i=0;i<n;i++)P.push(`M.5 ${i+.5}H${n-.5} M${i+.5} .5V${n-.5}`);return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}"><path d="${P.join('')}" stroke="#3a2508" stroke-width=".04" stroke-linecap="square"/>${[[3,3],[11,3],[7,7],[3,11],[11,11]].map(([x,y])=>`<circle cx="${x+.5}" cy="${y+.5}" r=".12" fill="#3a2508"/>`).join('')}</svg>`},
 geo,coords:()=>[L,[...Array(15)].map((_,i)=>i+1)],boardImg:t=>`board-${t}-15.webp`,
 look:(d,p,s=0)=>{d.style.backgroundPosition=`${(p===1?0:1+(s*7+(s>>2))%3)/3*100}% 0`},squares:m=>[M.sq(m)],
 tray:(g,sd)=>`<i class="dc ${sd?'w':'k'}"></i><small>${sd?'後手':'先手'}${!sd&&!g.opt?'　禁じ手あり':''}</small>`,
 spin:'<div class="pc" style="background-position:0 0"></div>',record:g=>g.moves.join(' ').toUpperCase(),
 help:HELP,
 credits:[['木目の画像','Poly Haven','CC0 1.0']]}};
