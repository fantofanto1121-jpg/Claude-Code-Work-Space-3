import fs from 'node:fs';
import {Game,think,vcf,canPlay,pointVal,sq,name} from '../src/gomoku.js';
const want={2:20,3:25,4:15},got={2:[],3:[],4:[]},seen=new Set();
const solve=(b,d)=>{const o=[];for(let s=0;s<225;s++){if(b[s]||pointVal(b,s,1,'f')<12000)continue;const c=b.slice();c[s]=1;
  // その手のあとも四追いが続くか
  const five=[];for(let q=0;q<225;q++)if(!c[q]&&pointVal(c,q,1,'f')>=1e7)five.push(q);
  if(five.length>=2){if(d>=2)o.push(s)}else if(five.length===1&&d>2){c[five[0]]=2;if(vcf(c,1,'f',d-1)>=0)o.push(s)}}return o};
const t0=Date.now();let n=0;
while(Object.keys(want).some(k=>got[k].length<want[k])&&Date.now()-t0<420000){
  const g=new Game('f');n++;
  while(!g.result()&&g.moves.length<70){const k=g.moves.length;
    if(k>=8){const me=g.t+1,b=g.b.map(x=>x?(x===me?1:2):0);
      let skip=false;for(let s=0;s<225;s++)if(!b[s]&&(pointVal(b,s,1,'f')>=1e7||pointVal(b,s,2,'f')>=1e7))skip=true;
      if(!skip){let d=0;for(let x=2;x<=6;x++)if(vcf(b,1,'f',x)>=0){d=x;break}
        const key=d>=4?4:d;
        if(d&&got[key].length<want[key]){const sol=solve(b,d),id=''+g.moves.slice(0,8);if(sol.length>=1&&sol.length<=2&&!seen.has(id)){seen.add(id);
          got[key].push({n:d,b:[...b.keys()].filter(i=>b[i]===1).map(name).join(' '),w:[...b.keys()].filter(i=>b[i]===2).map(name).join(' ')});break}}}}
    const r=think({moves:g.moves,level:Math.random()<.5?2:3,opt:'f'});g.push(r.move)}
}
const all=[...got[2],...got[3],...got[4]];
fs.writeFileSync('src/puzzles.js','// 詰め五目(四追い)。黒番。n=黒が打つ手数。tools/puzzles.mjs が作る\nexport default '+JSON.stringify(all)+';\n');
console.log('games',n,Object.values(got).map(a=>a.length),(Date.now()-t0)/1000);
