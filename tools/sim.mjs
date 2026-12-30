// node tools/sim.mjs … 3通りの腕前の自動プレイで、難しさを確かめる
import * as G from '../src/logic.js';
function plan(S,skill){const mergeOne=()=>{let best=null;for(let a=0;a<G.SLOTS;a++)for(let c=0;c<G.SLOTS;c++)if(G.canMerge(S,a,c)&&(!best||S.units[a].lv<best[2]))best=[c,a,S.units[a].lv];if(best)G.move(S,best[0],best[1]);return!!best};
  const want=()=>{const n={};for(const t of G.TYPES)n[t]=0;for(const u of S.units)if(u)n[u.t]+=2**(u.lv-1);
    if(skill===0)return G.TYPES[Math.random()*5|0];const share={knight:.28,axe:.18,bow:.24,fire:.18,ice:.12};return G.TYPES.slice().sort((a,b)=>n[a]/share[a]-n[b]/share[b])[0]};
  for(let i=0;i<60;i++){if(skill===2||S.units.every(u=>u))while(mergeOne());const t=want();if(G.hire(S,t)<0){if(!mergeOne())break}}
  if(skill===1)while(mergeOne()&&Math.random()<.5);}
function play(seed,skill){const S=G.create(seed);let fights=0;
  while(!S.over&&S.wave<=60&&fights<80){
    if(S.offer){const order=['gift','all','hp','knight','wall','gold','bow','axe','fire','call','ice'];G.choose(S,skill?order.find(o=>S.offer.includes(o)):S.offer[0])}
    plan(S,skill);if(!G.fight(S))break;fights++;let n=0;while(S.phase!=='plan'&&n++<9000){G.step(S);if(skill===2&&S.t>5)G.rally(S);S.ev.length=0}}
  return{w:S.wave,won:S.won,fights}}
for(const sk of[0,1,2]){const r=[];for(let i=1;i<=100;i++)r.push(play(i*7919,sk));const w=r.map(x=>x.w).sort((a,b)=>a-b);
  console.log(['ゆっくり','ふつう','上手'][sk],'戦場 下位10%',w[10],'中央',w[50],'上位10%',w[90],'クリア',r.filter(x=>x.won).length+'%','戦闘数',(r.reduce((a,x)=>a+x.fights,0)/100).toFixed(0))}
