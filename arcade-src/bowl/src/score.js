// 10フレームの点の数えかた
export class Card{constructor(name){this.name=name;this.f=[[]];this.cum=[]}
  get cur(){return this.f.length-1}
  // いまの投球の前に立っている本数
  left(){const f=this.f[this.cur];if(this.cur<9)return f.length?10-f[0]:10;let r=10;for(const n of f){r-=n;if(r<=0)r=10}return r}
  add(n){const f=this.f[this.cur],i=this.cur;f.push(n);let done=false,over=false;if(i<9){if(n===10&&f.length===1||f.length===2)done=true}else{const a=f[0],b=f[1];if(f.length===3||f.length===2&&a!==10&&a+b<10)over=true}const full=this.left()===10||done;if(done)this.f.push([]);this.calc();return{done:done||over,over,full}}
  calc(){const R=this.f.flat(),C=[];let k=0,s=0;for(let i=0;i<this.f.length&&i<10;i++){const f=this.f[i];if(!f.length)break;if(i===9){const need=f[0]===10||f[0]+(f[1]??0)===10?3:2;s+=f.reduce((a,b)=>a+b,0);C.push(f.length>=need?s:null);break}if(f[0]===10){if(k+2<R.length){s+=10+R[k+1]+R[k+2];C.push(s)}else{C.push(null);s+=10}k+=1}else if(f.length===2){if(f[0]+f[1]===10){if(k+2<R.length){s+=10+R[k+2];C.push(s)}else{C.push(null);s+=10}}else{s+=f[0]+f[1];C.push(s)}k+=2}else{C.push(null);k+=1}}this.cum=C;this.now=s;return C}
  get total(){let t=0;for(const c of this.cum)if(c!==null)t=c;return t}
  // 表に書く記号
  marks(i){const f=this.f[i]||[];if(i<9){if(f[0]===10)return['','X'];return[f[0]===undefined?'':f[0]||'-',f[1]===undefined?'':f[0]+f[1]===10?'/':f[1]||'-']}const o=[];let r=10,fr=1;for(const n of f){if(n===10&&fr){o.push('X');r=10;fr=1}else if(!fr&&n===r){o.push('/');r=10;fr=1}else{o.push(n||'-');r-=n;fr=0;if(o.length===2)r=10,fr=1}}while(o.length<3)o.push('');return o}
}
