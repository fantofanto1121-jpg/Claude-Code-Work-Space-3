import * as THREE from 'three';import {shape,furMat,LIGHT} from './fur.js';export const NI={value:0};
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t;
import {COATS} from './coats.js';
const eyeM=()=>new THREE.MeshPhysicalMaterial({color:'#0c0908',roughness:.08,clearcoat:1,envMapIntensity:1}),glint=()=>new THREE.MeshBasicMaterial({color:'#fff',fog:false});
// モモンガ: 毛を1本ずつ生やして描き出したコマを、動きに合わせて切り替え・回転・変形して見せる
import F from './momo.json';
const D=Math.PI/180,SC=1.75,REF={base:[.20,.098,.045],dark:[.06,.03,.018],belly:[.97,.90,.77]};let TX=null;
const tl=(u,srgb)=>new Promise((ok,ng)=>new THREE.TextureLoader().load(u,t=>{if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.anisotropy=4;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;ok(t)},0,ng));
export const loadMomo=()=>TX??=Promise.all([tl('tex/momo.webp?'+__TV__,true),tl('tex/momo-m.webp?'+__TV__)]).catch(e=>{TX=null;throw e});
export class Momonga{
  constructor(coat,[map,mask]){const v=a=>({value:new THREE.Vector3(...a)}),c=()=>({value:new THREE.Color()});
    this.u={map:{value:map},mask:{value:mask},sun:LIGHT.sun,sky:LIGHT.sky,gnd:LIGHT.gnd,time:LIGHT.time,ni:NI,b0:{value:new THREE.Vector4()},r0:{value:new THREE.Vector4()},k0:{value:new THREE.Vector2()},b1:{value:new THREE.Vector4()},r1:{value:new THREE.Vector4()},k1:{value:new THREE.Vector2()},mx:{value:1},tail:{value:0},fl:{value:0},rb:v(REF.base),rd:v(REF.dark),re:v(REF.belly),base:c(),dark:c(),belly:c(),own:{value:1}};
    const m=new THREE.Mesh(new THREE.PlaneGeometry(5.6,5.6),new THREE.ShaderMaterial({uniforms:this.u,transparent:true,depthWrite:false,
      vertexShader:`varying vec2 p;varying float wy;void main(){p=position.xy;vec4 w=modelMatrix*vec4(position,1.);wy=position.y;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader:`uniform sampler2D map,mask;uniform vec3 sun,sky,gnd,rb,rd,re,base,dark,belly;uniform vec4 b0,r0,b1,r1;uniform vec2 k0,k1;uniform float mx,tail,fl,time,own,ni;varying vec2 p;varying float wy;
 vec2 rt(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x-s*v.y,s*v.x+c*v.y);}
 // k.x=コマの体の角度 k.y=足す回転
 vec4 fr(vec4 b,vec4 r,vec2 k,out vec4 g){vec2 q=rt(p,-k.y-k.x);float t=max(0.,-q.x-.72);q.y-=t*t*(tail+sin(time*6.-t*2.6)*.055);float e=smoothstep(.3,.8,abs(q.y))*(1.-smoothstep(.5,1.,abs(q.x+.05)));q.y+=sin(time*34.+q.x*7.)*.022*e*fl;q=rt(q,k.x);
  vec2 u=vec2(q.x-b.x,b.y-q.y)/b.zw;vec2 c=r.xy+clamp(u,0.,1.)*r.zw;vec4 o=texture2D(map,c);g=texture2D(mask,c);if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)o.a=0.;o.rgb*=o.a;g*=o.a;return o;}
 void main(){vec4 g0,g1;vec4 A=fr(b0,r0,k0,g0),B=fr(b1,r1,k1,g1),o=mix(A,B,mx),g=mix(g0,g1,mx);if(o.a<.004)discard;vec3 c=o.rgb/o.a;g/=o.a;o.a=min(1.,o.a*(1.+4.*mx*(1.-mx)));
 vec3 ref=mix(mix(rb,rd,g.g),re,g.r),to=mix(mix(base,dark,g.g),belly,g.r);const vec3 W=vec3(.3,.55,.15);float s=dot(c,W)/max(dot(ref,W),.02)*mix(mix(.46,.34,g.g),1.05,g.r);s=s/(1.+max(0.,s-.8)*.35);c=mix(c,mix(to*s,c,smoothstep(.3,.7,g.b)),own);
 float h=clamp(wy*.3+.55,0.,1.);vec3 L=mix(gnd,sky,h)*.62+mix(vec3(dot(sun,vec3(.33))),sun,.6)*(.42+.4*h);c*=L*mix(1.12,1.5,ni);gl_FragColor=vec4(c,o.a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));m.renderOrder=6.5;m.frustumCulled=false;this.o=m;this.coat(coat);this.th=0;this.sq=this.vq=this.tz=this.tv=this.t=0;this.g=0;this.i=-1;this.j=0;this.mx=1;this.H=V()}
  coat(i){const c=COATS[i]||COATS[0],u=this.u;u.own.value=i?1:0;for(const k of['base','dark','belly'])u[k].value.set(c[k])}
  punch(v){this.vq+=v}
  // s: {x,y,vx,vy,ax,ay(つかまっている支点),glide}
  pose(s,dt){this.t+=dt;const on=s.ax!==undefined,sp=Math.hypot(s.vx,s.vy),P=Math.PI;let th=on?Math.atan2(s.ay-s.y,s.ax-s.x):Math.atan2(s.vy,s.vx)*.72+(s.glide?.06:0);let d=th-this.th;d=((d+P)%(2*P)+2*P)%(2*P)-P;this.th+=d*(1-Math.exp(-dt*(on?18:10)));this.th=((this.th+P)%(2*P)+2*P)%(2*P)-P;
    this.vq+=(-this.sq*260-this.vq*16)*dt;this.sq+=this.vq*dt;this.tv+=((-(d*5)-this.tz)*70-this.tv*9)*dt;this.tz=Math.max(-.5,Math.min(.5,this.tz+this.tv*dt));
    // いちばん近いコマを選ぶ(行き来してちらつかないよう、今のコマを少し優先)
    const ty=on?((s.vx>1.5?1:s.vx<-1.5?2:this.ty)||1):0;this.ty=ty||1;let b=0,bd=1e9;F.forEach((f,i)=>{if(f.t!==ty)return;const e=Math.abs(f.a-this.th/D)-(i===this.i?3:0);if(e<bd){bd=e;b=i}});
    this.mx=Math.min(1,this.mx+dt*(this.fast?20:11));if(this.i<0){this.i=this.j=b;this.mx=1}else if(b!==this.i&&(this.mx>=1||F[b].t!==F[this.i].t&&this.mx>.6)){this.fast=!F[b].t!==!F[this.i].t;this.j=this.i;this.i=b;this.mx=0}
    const u=this.u,set=(n,i)=>{const f=F[i];u['b'+n].value.set(...f.b);u['r'+n].value.set(...f.r);const w=n?1:1,r=this.th-f.a*D;u['k'+n].value.set(f.a*D,r)};set(0,this.j);set(1,this.i);const m=this.mx;u.mx.value=m*m*(3-2*m);u.tail.value=this.tz*.5;u.fl.value=on?.0:Math.min(1.3,sp/13);
    const st=1+this.sq*.5;this.o.position.set(s.x,s.y,.05);this.o.scale.set(SC*st,SC/st,1);const h=f=>{const r=this.th-f.a*D,c=Math.cos(r),n=Math.sin(r);return[f.h[0]*c-f.h[1]*n,f.h[0]*n+f.h[1]*c]},A=h(F[this.i]);this.H.set(s.x+A[0]*SC*st,s.y+A[1]*SC/st,0)}
  hand(){return this.H.clone()}
}
export class Owl{constructor(hq){const o=this.o=new THREE.Group(),c={base:'#a27c56',dark:'#4d382a',belly:'#efe0c6'};const b=new THREE.Mesh(shape('owl',hq?9:6),furMat(c,{len:.1,freq:20}));b.frustumCulled=false;o.add(b);for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.13,20,14),new THREE.MeshPhysicalMaterial({color:'#e9a21a',roughness:.15,clearcoat:1}));e.position.set(.87,.33,s*.18);o.add(e);const p=new THREE.Mesh(new THREE.SphereGeometry(.082,16,12),eyeM());p.position.set(.94,.335,s*.19);o.add(p)}const k=new THREE.Mesh(new THREE.ConeGeometry(.07,.2,10),new THREE.MeshStandardMaterial({color:'#2f2620',roughness:.5}));k.position.set(.99,.17,0);k.rotation.z=-2.5;o.add(k);
    const fm=new THREE.MeshStandardMaterial({color:'#b08a60',roughness:.95,side:THREE.DoubleSide}),fd=new THREE.MeshStandardMaterial({color:'#7a5a3e',roughness:.95,side:THREE.DoubleSide});const sh=new THREE.Shape();sh.moveTo(0,0);sh.bezierCurveTo(.13,.3,.13,.9,.02,1.15);sh.bezierCurveTo(-.13,.9,-.13,.3,0,0);const fg=new THREE.ShapeGeometry(sh,8);
    this.w=[1,-1].map(s=>{const a=new THREE.Group(),h=new THREE.Group();a.position.set(.1,.2,s*.4);h.position.set(0,0,s*1.15);a.add(h);o.add(a);for(let i=0;i<8;i++){const m=new THREE.Mesh(fg,i%2?fm:fd);m.rotation.set(Math.PI/2*-1,0,Math.PI/2+.1*(i-3));m.rotation.z=Math.PI*.5;m.position.set(.25,0,s*(.02+i*.16));m.scale.setScalar(1.05);a.add(m)}for(let i=0;i<9;i++){const m=new THREE.Mesh(fg,i%2?fd:fm);m.rotation.order='YXZ';m.rotation.y=s*(-.0+i*.17);m.rotation.x=-Math.PI/2;m.rotation.z=Math.PI/2;m.position.set(.28-i*.01,.01*i,s*i*.05);m.scale.setScalar(1.25+.05*i);h.add(m)}return{a,h,s}});o.scale.setScalar(1.75);this.t=0}
  tick(dt,x,y,ang,grab){this.t+=dt*(grab?1.5:1);const f=Math.sin(this.t*9);this.o.position.set(x,y+f*.18,-.2);this.o.rotation.set(-.35,.18,ang);for(const w of this.w){w.a.rotation.x=-w.s*(.25+f*.62);w.h.rotation.x=-w.s*(f*.5-.12)}}}
