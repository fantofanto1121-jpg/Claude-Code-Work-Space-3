import {spec,LAST,IT} from './core.js';export {spec,LAST,IT};
const P='arc:thim:';
export const st={get(k,d){try{const v=localStorage.getItem(P+k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v))}catch{}}};
export const NM=['赤いボタン','金ぶちのボタン','木のトグル','貝のボタン','緑の糸巻き','橙の糸巻き','桃色の毛糸','青緑の毛糸','金の握りばさみ','安全ピン','トマトの針山','巻き尺','赤いリボン','レースの花','星のワッペン','ハートのワッペン','縫い針と糸','チャコ','指ぬき','ファスナー','かぎ針'];
export const SK=[{n:'裁断マット',d:'目もりのついた緑の台',p:0},{n:'くるみの机',d:'長く使いこんだ板',p:500},{n:'デニムの布',d:'厚手の藍色',p:1200}];
export const TOOL=[{k:'un',n:'もどす',c:20},{k:'mx',n:'まぜる',c:60},{k:'pu',n:'3つよける',c:80}];
const Q=[['cl','箱を{n}つ片づける',[2,6,14,25,40,60],1],['tr','3つそろえを{n}回',[30,80,200,400,700,1000],1],['cb','{n}連続でそろえる',[2,3,4,5,6,7]],['nt','道具なしで{n}箱',[1,4,8,15,25,35],1],['fa','{n}秒以内に片づける',[150,140,130,120,110,100]],['da','今日の箱を{n}回',[1,2,3,5,7,10],1]];
export class Save{constructor(){this.d=Object.assign({coins:0,best:0,own:[0],sk:0,lv:1,cr:{},un:5,mx:3,pu:3,day:'',days:0,set:0,prog:[0,0,0],at:0,tut:0},st.get('save',{}))}
  write(){this.d.at=Date.now();this.d.best=this.score();st.set('save',this.d)}
  score(){return(this.d.lv-1)*100+Object.keys(this.d.cr).length*50+this.d.days*30}
  missions(){const s=this.d.set,u=[];for(let i=0;u.length<3;i++){const j=(s*3+i)%Q.length;if(!u.includes(j))u.push(j)}return u.map((j,i)=>{const m=Q[j],n=m[2][Math.min(5,Math.floor(s/2))],inv=m[0]==='fa';return{k:m[0],n:inv?1:n,lim:n,sum:!!m[3],t:m[1].replace('{n}',n.toLocaleString()),v:Math.min(inv?1:n,this.d.prog[i]),done:this.d.prog[i]>=(inv?1:n)}})}
  add(k,v=1){const o=[];this.missions().forEach((m,i)=>{if(m.done||m.k!==k)return;if(k==='fa'){if(v<=m.lim)this.d.prog[i]=1}else this.d.prog[i]=m.sum?this.d.prog[i]+v:Math.max(this.d.prog[i],v);if(this.d.prog[i]>=m.n)o.push(m.t)});return o}
  nextSet(){if(this.missions().every(m=>m.done)){this.d.set++;this.d.prog=[0,0,0];this.d.coins+=200;this.d.mx++;this.d.pu++;return true}return false}}
export const today=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
