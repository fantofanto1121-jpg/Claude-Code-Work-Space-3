import L from '../src/levels.js';import {hint} from '../src/solver.js';
let bad=0;L.forEach((l,i)=>{const cars=l.c.map(([h,len,line,p])=>({h,len,line,pos:p}));let a=cars.map(c=>c.pos),n=0;while(a[0]!==4&&n<100){const m=hint(cars,l.w,a);if(!m)break;a[m.car]=m.to;n++}if(a[0]!==4||n!==l.p){bad++;console.log(i+1,n,l.p)}});console.log('checked',L.length,'bad',bad)
