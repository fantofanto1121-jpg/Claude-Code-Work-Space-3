// 毛並み: 同じ形を何枚も重ね、外側ほど毛の点を細くして描く
import * as THREE from 'three';import META from './shape.json';
let BUF=null;export const loadShapes=()=>BUF?Promise.resolve():fetch('tex/shape.bin?'+__TV__).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>BUF=b);
export function shape(n,shells=0){const m=META[n],g=shells?new THREE.InstancedBufferGeometry():new THREE.BufferGeometry(),q=new Uint16Array(BUF,m.p,m.v*3),p=new Float32Array(m.v*3);for(let i=0;i<p.length;i++)p[i]=q[i]/65535*m.s[i%3]+m.lo[i%3];g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(BUF,m.n,m.v*3),3,true));g.setAttribute('mask',new THREE.BufferAttribute(new Uint8Array(BUF,m.c,m.v*3),3,true));g.setIndex(new THREE.BufferAttribute(new Uint16Array(BUF,m.x,m.i),1));if(shells)addShells(g,shells);return g}
export function addShells(g,n){const h=new Float32Array(n);for(let i=0;i<n;i++)h[i]=i/(n-1);g.setAttribute('shell',new THREE.InstancedBufferAttribute(h,1));g.instanceCount=n}
export const LIGHT={sun:{value:new THREE.Color('#fff')},sky:{value:new THREE.Color('#889')},gnd:{value:new THREE.Color('#554')},dir:{value:new THREE.Vector3(.45,.75,.5).normalize()},wind:{value:new THREE.Vector3()},time:{value:0}};
export const furMat=(c,{len=.1,freq=17,side=THREE.FrontSide}={})=>new THREE.ShaderMaterial({side,uniforms:{...LIGHT,base:{value:new THREE.Color(c.base)},dark:{value:new THREE.Color(c.dark)},belly:{value:new THREE.Color(c.belly)},pink:{value:new THREE.Color(c.pink||'#e9bcae')},len:{value:len},freq:{value:freq}},
 vertexShader:`attribute vec3 mask;attribute float shell;uniform float len,time;uniform vec3 wind;varying vec3 vP,vN,vM,vV;varying float vH;
 void main(){vP=position;vM=mask;vH=shell;float l=len*(1.-mask.b*.93);vec3 n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);w.xyz+=n*l*shell+(wind*.85+vec3(0,-.25,0)+.12*sin(time*9.+position.x*7.))*l*shell*shell;vN=n;vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform vec3 sun,sky,gnd,dir,base,dark,belly,pink;uniform float freq;varying vec3 vP,vN,vM,vV;varying float vH;
 float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 void main(){vec3 q=vP*freq;vec3 c=floor(q);float r=h3(c);if(vH>.01){float d=length(fract(q)-.5);if(d>(.92-vH*.62)*(.55+.6*r)||r<vH*.62)discard;}
 vec3 col=mix(base,dark,vM.g);col=mix(col,belly,vM.r);float pk=smoothstep(.45,.85,vM.b);col=mix(col,pink,pk);col*=mix(.86+.28*r,1.,pk);vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float w=dot(n,dir)*.5+.5;float rim=pow(1.-max(dot(n,vV),0.),2.5);
 vec3 L=mix(gnd,sky,n.y*.5+.5)+sun*w*w*1.15;col*=L*(.5+.55*vH);col+=sun*rim*.3*vH*(.35+.65*max(n.y,0.));gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
