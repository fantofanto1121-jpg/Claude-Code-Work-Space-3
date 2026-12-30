// 階を落として積む。長さの単位は階の幅=1。xは幅、yは上向き(1階=HF)
export const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
export const HF=.2856,G=3.4;
export class Tower{
  constructor(o={},R=Math.random){this.o=o;this.R=R;this.F=[{x:0,v:-1}];this.t=0;this.life=3;this.pop=0;this.combo=0;this.best=0;this.perf=0;this.ev=[];this.over='';this.ph=R()*6;this.d=null;this.fall=[];this.sw=0;this.swv=0;this.cr={x:0,a:0};this.wait=.5;this.v=0;this.wind=0;this.next()}
  get n(){return this.F.length-1}
  next(){this.v=Math.floor(this.R()*3);this.d=null}
  // つり荷のゆれ: 高くなるほど大きく速い
  amp(){return Math.min(1.35,.62+this.n*.012+(this.o.amp||0))}
  spd(){return Math.min(2.7,1.25+this.n*.018+(this.o.spd||0))}
  pos(){const s=Math.sin(this.ph);const c=this.F.at(-1).x*.75;return{x:c+s*this.amp(),a:Math.cos(this.ph)*-.10*this.amp()}}
  // 塔のゆれ: ずれの大きさで決まる
  lean(){let s=0;for(let i=1;i<this.F.length;i++)s+=Math.abs(this.F[i].x-this.F[i-1].x);return Math.min(.34,s*.035+this.n*.0012)*(this.n>5?1:this.n/5)}
  swayAt(i){const h=Math.max(0,i-(Math.max(0,this.n-9)));return Math.sin(this.sw)*this.lean()*Math.pow(h/9,1.5)}
  drop(){if(this.d||this.over||this.wait>0)return false;const p=this.pos();this.d={x:p.x,y:(this.n+1)*HF+1.32,vy:0,a:p.a,vx:Math.cos(this.ph)*this.amp()*this.spd()*.10};this.ev.push(['drop']);return true}
  step(dt){if(this.over)return;this.t+=dt;this.ph+=dt*this.spd();this.sw+=dt*1.7;if(this.wait>0)this.wait-=dt;const d=this.d;if(d){d.vy+=G*dt;d.y-=d.vy*dt;d.x+=d.vx*dt;d.a*=1-3*dt;const top=this.F.at(-1),ty=(this.n+1)*HF,tx=top.x+this.swayAt(this.n);if(!d.miss&&d.y<=ty){const o=d.x-tx,a=Math.abs(o),first=this.n===0;if(a>.56&&!first){d.miss=1;d.w=Math.sign(o)*(1.4+a);d.vx=Math.sign(o)*.5;this.combo=0;this.life--;this.ev.push(['miss',a<1,o]);if(this.life<=0)this.fin='落とした階が3つ'}
      else{const pf=a<.07+(this.o.easy?.03:0);let x=top.x+o;if(first)x=clamp(o,-.2,.2);if(pf)x=top.x;this.F.push({x,v:this.v,pf});let p;if(pf){this.combo++;this.perf++;this.best=Math.max(this.best,this.combo);p=4+Math.min(8,this.combo)}else{this.combo=0;p=Math.max(1,Math.round(4*(1-a/.6)))}this.pop+=p;this.ev.push(['land',pf,p,x,a]);
        // ずれが重なると重心が外れて崩れる
        let m=0,c=0;for(let i=this.F.length-1;i>1;i--){m+=this.F[i].x;c++;if(Math.abs(m/c-this.F[i-1].x)>.78){this.ev.push(['topple',i]);this.over='塔が崩れた';this.top=i;break}}
        if(this.o.goal&&this.n>=this.o.goal&&!this.over){this.win=1;this.over='できあがり'}this.next();this.wait=.18}}
      if(d.miss){d.a+=d.w*dt;if(d.y<(this.n)*HF-4){this.d=null;this.next();if(this.fin)this.over=this.fin}}}}
}
export const order=n=>{const d=(n-1)/39;return{goal:Math.round(8+d*27+(n%5===0?4:0)),amp:d*.35,spd:d*.7,st:(n-1)%4,min:Math.round((8+d*34)*(2.2+d*1.8))}};
