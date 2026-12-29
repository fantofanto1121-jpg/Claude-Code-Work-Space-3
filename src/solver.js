// いまの配置から出口までの最短手順の1手目を返す
export function hint(cars,fix,start){
  const key=a=>a.join(''),q=[start.slice()],from=new Map([[key(start),null]]);
  for(let i=0;i<q.length&&i<200000;i++){
    const a=q[i];if(a[0]===4){let k=key(a),m=null;while(from.get(k)){m=from.get(k).m;k=from.get(k).p}return m}
    const occ=occupancy(cars,fix,a);
    cars.forEach((c,j)=>{for(const d of[-1,1]){let p=a[j];for(;;){const n=p+d,e=d<0?n:n+c.len-1;if(e<0||e>5||occ[c.h?c.line*6+e:e*6+c.line])break;p=n;const b=a.slice();b[j]=p;const k=key(b);if(!from.has(k)){from.set(k,{p:key(a),m:{car:j,to:p}});q.push(b)}}}});
  }
  return null;
}
export function occupancy(cars,fix,a){const o=new Uint8Array(36);for(const f of fix)o[f]=1;cars.forEach((c,i)=>{for(let k=0;k<c.len;k++)o[c.h?c.line*6+a[i]+k:(a[i]+k)*6+c.line]=1});return o}
