import PZ from '../src/puzzles.js';import {solveVcf,sq} from '../src/gomoku.js';
let bad=0;PZ.forEach((p,i)=>{const b=new Uint8Array(225);p.b.split(' ').forEach(u=>b[sq(u)]=1);p.w.split(' ').forEach(u=>b[sq(u)]=2);if(solveVcf(b.slice(),p.n)<0||solveVcf(b.slice(),p.n-1)>=0){bad++;console.log('bad',i,p.n)}});console.log(PZ.length,'bad',bad);
