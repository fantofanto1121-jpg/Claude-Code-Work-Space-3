// 相手のねらい方。残ったピンの並びから入る場所を決める
import {PINS} from './phys.js';
export function plan(up,e,r=Math.random){const g=()=>(r()+r()+r()-1.5)*.95;let tx,sp=0;if(up.length===10){tx=.068*(r()<.5?1:-1);if(e<.9){sp=-Math.sign(tx)*.5}}else{const P=up.map(i=>PINS[i]);const hd=P.slice().sort((a,b)=>b[1]-a[1])[0],m=P.reduce((s,p)=>s+p[0],0)/P.length;tx=hd[0]+Math.max(-.075,Math.min(.075,(m-hd[0])*-.0+(m-hd[0])*.55))}
  let x=tx*.55,a=(tx-x)/18.3;if(sp){x=tx+.20*Math.sign(tx);a=.0008*Math.sign(tx);}x=Math.max(-.42,Math.min(.42,x));const v=7.4+g()*.35*Math.min(1.4,e);return{x:x+g()*.018*e,a:a+g()*.0052*e,v,s:sp+g()*.10*e}}
