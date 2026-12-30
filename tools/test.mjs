import {stage,daily,TOTAL,cells,big} from '../src/logic.js';
let n=0;const chk=s=>{for(const w of[...s.words,s.bonus]){const t=cells(s.n,w.a,w.z).map(i=>s.g[i]).join('');if(t!==w.b)throw new Error('bad '+w.w)}n++};
for(let i=0;i<TOTAL;i++)chk(stage(i));
for(let d=0;d<730;d++)chk(daily(new Date(Date.UTC(2026,11,30)+d*864e5).toISOString().slice(0,10)));
console.log('ok',n);
