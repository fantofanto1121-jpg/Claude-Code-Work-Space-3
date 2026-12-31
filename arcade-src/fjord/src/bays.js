// 入り江と夜ごとの決まり。xは沖(-)から港(+)、yは岸から岸
export const RG=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const NS=30;
const NM=['静かな入り江','二つ岩','烏の岬','流氷の夜','霧の底','赤い帆','三人の姉妹岩','鯨の背','凍る口','首領の夜'];
// 空: 0 宵 1 星月夜 2 極光 3 霧夜 4 雪の夜
const SK=[0,1,2,1,3,0,2,1,4,2];
// 夜ごとに出る船。w: 出やすさ
export function night(i){const r=RG(i*97+11),k=i%10,c=i/10|0,h=Math.min(1,i/26),rocks=[];const n=k===0&&!c?2:Math.min(7,3+(i>3)+(i/9|0)+(k===6?1:0));let gd=0;
  while(rocks.length<n&&gd++<600){const x=-8.5+15*r(),y=-4.3+8.6*r(),s=.55+r()*.45;if(x>5.2&&Math.abs(y)<2.4)continue;if(Math.hypot(x-LH[0],y-LH[1])<2.3)continue;if(rocks.some(q=>Math.hypot(q[0]-x,q[1]-y)<2.5))continue;rocks.push([x,y,s])}
  if(k===6){rocks.length=Math.min(rocks.length,n-3);for(const y of[-3.0,0,3.0])if(!rocks.some(q=>Math.hypot(q[0]+1.5,q[1]-y)<1.6))rocks.push([-1.5+(y?0:.8),y,.8])}
  const w={knarr:5};if(i>=2)w.skiff=2+h*2;if(i>=6)w.karve=2;const f={};if(i>=1)f.long=3;if(i>=8)f.iron=1+h*1.6;if(i>=12)f.ghost=1+h;
  return{id:i,name:NM[k]+(c?` ${['','二の夜','三の夜'][c]}`:''),sky:SK[k],rocks,goal:i===0?5:Math.min(14,6+Math.round(i*.28)),gap:Math.max(5.0,6.9-i*.065),foe:i===0?0:Math.min(.28,.13+i*.005),fr:w,fo:f,ice:k===3||k===8||i>18&&k%3===0?2+(c>1?1:0):0,whirl:i>3&&k%4===1?1:0,serp:i>=14&&(k===7||k===2)?1:0,boss:k===9?1:0,fog:SK[k]===3?.75:0}}
export const LH=[3.2,-3.9];
export const endless=()=>{const L=night(5);return{...L,id:99,name:'果てない夜',sky:2,goal:0,ice:0,whirl:0,serp:0,boss:0,end:1,rocks:[[-6.5,-1.6,.8],[-2.6,2.4,.9],[-.6,-2.2,.7],[2.4,.6,.75],[-6,3.2,.6]]}};
