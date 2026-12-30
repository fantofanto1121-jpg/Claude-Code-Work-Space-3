const P='arc:nine:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const SK=[{n:'クロ',d:'夜目がきく黒猫',p:0},{n:'ミケ',d:'商店街の看板猫',p:300},{n:'チャトラ',d:'魚屋の裏に住む',p:600},{n:'シロ',d:'写真館の白猫',p:900},{n:'サバ',d:'川べりの釣り名人',p:1300},{n:'シャム',d:'洋館からぬけ出した',p:1800},{n:'ハチワレ',d:'路面電車の停留所の主',p:2500},{n:'キンイロ',d:'招き猫と呼ばれている',p:4000}];
const Q=[['rw','あわせて{n}列わたる',[80,250,600,1200,2200,4000],1],['ds','1回で{n}列わたる',[25,45,70,100,140,180]],['fi','魚を{n}匹ひろう',[10,30,70,140,240,380],1],['tr','電車道を{n}回わたる',[4,12,30,60,100,160],1],['bo','舟に{n}回のる',[6,20,45,90,160,250],1],['lf','命を{n}こまで増やす',[2,3,3,4,4,5]],['gm','{n}回遊ぶ',[2,6,15,30,50,80],1]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,set:0,prog:[0,0,0],at:0,tut:0},st.get('save',{}))}
  write(){this.d.at=Date.now();st.set('save',this.d)}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i*2)%Q.length;if(!u.includes(j))u.push(j);else if(i>20)u.push((u[0]+u.length)%Q.length)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/3))];return{k:m[0],n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(n,this.d.prog[i]),done:this.d.prog[i]>=n}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n){o.push(m.t);this.d.coins+=50}});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=150;return true}return false}}
