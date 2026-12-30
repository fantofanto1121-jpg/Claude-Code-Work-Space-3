// 車窓の景色。1枚の絵を式で描き、奥ほどゆっくり流す
const TH=[ // 空の上, 空の下, 遠い層, 近い層, 光の色, [星, 光x, 光y, 光の大きさ], [水, 雪, 街, 木], [極光, 霧, 雲, 荒さ]
 ['#050b22','#2a4a7e','#1a2f55','#060c1c','#fff3d0',[1,.68,.74,.055],[1,0,.35,0],[0,.15,.4,.45]],
 ['#0a1430','#5d7fb4','#8fa9cf','#141d33','#ffffff',[.8,.24,.8,.04],[0,1,.12,1],[0,.25,.35,1.25]],
 ['#0b0a20','#5a3a66','#2a2242','#0b0914','#ffd89a',[.35,.8,.7,.03],[.7,0,1,0],[0,.2,.5,.25]],
 ['#03101c','#0e4048','#0c2630','#040c12','#c8fff0',[1,.12,.82,.02],[.8,.7,.03,1],[1,.1,.1,.7]],
 ['#3a2350','#f08a4a','#a34a36','#2e1220','#ffd08a',[.12,.62,.40,.075],[0,0,.05,0],[0,.3,.55,.35]],
 ['#2a2f66','#f0a8b8','#a86a92','#3a1f3e','#fff0d8',[.35,.3,.68,.05],[.5,0,.30,2],[0,.3,.6,.55]],
 ['#5d86a0','#f6dcb8','#8fb0b8','#23424a','#fff0c8',[0,.5,.42,.06],[1,0,.10,1],[0,1,.7,.7]],
 ['#241c56','#e08aa8','#6a4a96','#2c1a4c','#ffe0b0',[.5,.76,.50,.05],[0,0,.18,3],[0,.2,.5,.4]]];
const h=c=>[1,3,5].map(i=>Math.pow(parseInt(c.substr(i,2),16)/255,2.2));
const FS=`precision highp float;uniform vec2 R;uniform float T,A;uniform vec3 a,b,c,d,l;uniform vec4 p,q,r;
float H(float n){return fract(sin(n*127.1)*43758.5453);}float H2(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(H(i),H(i+1.),f);}float n2(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(H2(i),H2(i+vec2(1,0)),f.x),mix(H2(i+vec2(0,1)),H2(i+vec2(1,1)),f.x),f.y);}
float rg(float x){return n1(x)*.55+n1(x*2.1+3.)*.27+n1(x*4.7+9.)*.12+n1(x*11.)*.06;}
vec3 sky(vec2 u){vec3 s=mix(b,a,pow(clamp(u.y*1.05,0.,1.),.62));vec2 g=u*vec2(A,1.)*46.;vec2 i=floor(g);float z=H2(i);if(z>.90)s+=p.x*smoothstep(.10,.0,length(fract(g)-.5-(vec2(H2(i+3.),H2(i+7.))-.5)*.7))*(.5+.5*sin(T*2.+z*90.))*smoothstep(.25,.8,u.y)*1.2;
 vec2 m=(u-p.yz)*vec2(A,1.);float D=length(m);s+=l*(smoothstep(p.w,p.w*.90,D)*1.5+.30*exp(-D*5.)+.10*exp(-D*1.6));
 float cl=n2(vec2(u.x*A*1.3+T*.006,u.y*5.))*.6+n2(vec2(u.x*A*3.+T*.01,u.y*11.))*.4;s=mix(s,mix(b,l,.35)*1.05,smoothstep(.5,.85,cl)*r.z*smoothstep(.2,.5,u.y)*.55);
 if(r.x>0.){float w=n2(vec2(u.x*A*1.1+T*.03,T*.05)),y=.50+.22*w+.06*sin(u.x*A*3.+T*.2);float e=smoothstep(y-.02,y+.01,u.y)*exp(-(u.y-y)*5.5)*(.45+.55*n1(u.x*A*24.+T*.35));s+=e*mix(vec3(.10,1.1,.55),vec3(.45,.20,.95),clamp((u.y-y)*2.6,0.,1.))*1.1;}return s;}
float win(vec2 v,float s){return step(.62,H2(floor(v)+s))*step(.25,fract(v.x))*step(fract(v.x),.75)*step(.3,fract(v.y))*step(fract(v.y),.72);}
void main(){vec2 u=gl_FragCoord.xy/R;float x=u.x*A;vec3 s=sky(u);float hz=.30;
 // 遠い山なみ 3枚
 for(int i=0;i<3;i++){float k=float(i),X=x*(1.1+k*.55)+T*(.010+k*.022)+k*31.,m=hz+(.34-k*.09)*r.w*(rg(X)-.18);if(u.y<m){vec3 q1=mix(mix(c,b,.45),c,k/2.);float sn=q.y*smoothstep(.0,.10,u.y-hz-.10*r.w+(n1(X*9.)-.5)*.12);q1=mix(q1,vec3(.80,.88,1.)*mix(.75,.5,k/2.),sn*.85);q1=mix(q1,b,r.y*.6*smoothstep(m,hz,u.y));s=q1;}}
 // 街: 高い建物の影と窓明かり
 if(q.z>.5){for(int i=0;i<2;i++){float k=float(i),X=x*(7.-k*2.)+T*(.12+k*.18)+k*17.,j=floor(X),g=.10+.30*H(j)*H(j+9.)+.10*H(j*3.)+.02*step(.7,H(j+2.))*step(abs(fract(X)-.5),.05)*4.;if(u.y<hz+g*(.95-k*.25)){s=mix(c,d,k*.8);s+=l*win(vec2(X*6.,u.y*60.),k)*(.75-.2*k);}}}
 else{float X=x*9.+T*.09;float j=floor(X);if(H(j)<q.z){vec2 v=vec2((fract(X)-.5)/9.,u.y-hz-.012-.03*H(j+4.));s+=l*.00009/(dot(v,v)+.00006)*.8;}}
 // 水面か野
 if(u.y<hz){float y=(hz-u.y)/hz;if(q.x>0.){vec2 w=vec2(u.x+(n2(vec2(x*9.+T*.5,y*46.-T*.6))-.5)*.06*(1.-y*.5),hz*2.-u.y+(n2(vec2(x*22.,y*80.-T))-.5)*.05);vec3 f=sky(vec2(w.x,clamp(w.y,0.,1.)));float gl=smoothstep(.09+.1*y,.0,abs(u.x-p.y))*step(.52,n2(vec2(x*26.+T*.4,y*70.-T*1.4)));s=mix(s,f*.62+l*gl*.75,1.);s=mix(s,b*.8,r.y*.5*(1.-y));}
  else{float v=1./(y+.10),X=(x-.5*A)*v+T*1.1;float g=n2(vec2(X*2.4,v*5.))*.6+n2(vec2(X*7.,v*17.))*.4;s=mix(mix(c,d,.35),d,y*.8)*(.72+.6*g);if(q.w>2.5){float ro=smoothstep(.35,.0,abs(fract(v*2.2)-.5));s=mix(s,vec3(.30,.13,.52)*(.6+.8*g),ro*.9);}s=mix(s,vec3(.66,.76,.95)*(.62+.4*g),q.y*.85);s=mix(s,b,r.y*.45*(1.-y));}}
 // 木立。近いほど速い
 if(q.w>0.){for(int i=0;i<2;i++){float k=float(i),X=x*(5.2-k*2.6)+T*(.40+k*.75)+k*7.,j=floor(X),f=fract(X)-.5,hh=(.10+.09*H(j))*(1.+k*1.5),ba=hz-.05-k*.17,y=(u.y-ba)/hh;if(H(j+5.)<.62&&y<1.&&y>-.1){float wd=q.w>1.5?(.34*sqrt(max(0.,1.-pow((y-.62)/.40,2.)))*(.86+.28*n2(vec2(X*22.,y*16.)))):(.30*(1.-y)*(.72+.28*fract(y*4.6)));float tr=step(abs(f),.025)*step(y,.4);if(abs(f)<wd*step(.0,y)||tr>0.){vec3 tc=d*(1.1-k*.35);if(q.w>1.5&&q.w<2.5&&tr<.5)tc=mix(vec3(.80,.36,.48),vec3(.98,.66,.74),n2(vec2(X*16.,y*11.)))*(.85-k*.25);if(q.y>0.&&tr<.5)tc=mix(tc,vec3(.62,.72,.90),smoothstep(.62,.15,fract(y*4.6))*smoothstep(.75,.35,n2(vec2(X*30.,y*20.)))*.75);s=tc;}}}}
 // 桜の花びら、雪
 if(q.w>1.5&&q.w<2.5||q.y>.9){for(int i=0;i<3;i++){float k=float(i)+1.;vec2 g=vec2(x*(5.+k*2.)+T*(.9+k*.5),u.y*(5.+k*2.)+T*(.30+k*.1)+sin(T+x*3.)*.2);vec2 j=floor(g);vec2 f=fract(g)-.5-(vec2(H2(j),H2(j+5.))-.5)*.7;float e=smoothstep(.055,.02,length(f*vec2(.6,1.)));s=mix(s,q.y>.9?vec3(1.):vec3(1.,.80,.86),e*.8*step(.45,H2(j+9.)));}}
 // 線路わきの柱と電線
 {float X=x*.62+T*1.35,f=fract(X)-.5;float po=smoothstep(.030,.012,abs(f));float ar=step(abs(f),.10)*step(abs(u.y-.90),.012);s=mix(s,d*.45,max(po,ar)*.86);float sag=.92-.10*(.25-f*f)*1.6;s=mix(s,d*.45,smoothstep(.007,.003,abs(u.y-sag))*.75);}
 s*=.86+.14*smoothstep(0.,.25,u.y);s=s*(1.+s*.12)/(1.+s*.42);gl_FragColor=vec4(pow(max(s,0.),vec3(.4545)),1.);}`;
export class View{constructor(cv){this.cv=cv;const g=this.g=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'low-power'});if(!g)return;const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));return o},p=this.p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(p);g.useProgram(p);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'v');g.vertexAttribPointer(g.getAttribLocation(p,'v'),2,g.FLOAT,false,0,0);this.u=Object.fromEntries(['R','T','A','a','b','c','d','l','p','q','r'].map(k=>[k,g.getUniformLocation(p,k)]));this.t=Math.random()*200;this.sp=1;this.set(0)}
  set(i){this.i=i;const g=this.g,u=this.u;if(!g)return;const[a,b,c,d,l,p,q,r]=TH[i];g.uniform3fv(u.a,h(a));g.uniform3fv(u.b,h(b));g.uniform3fv(u.c,h(c));g.uniform3fv(u.d,h(d));g.uniform3fv(u.l,h(l));g.uniform4fv(u.p,p);g.uniform4fv(u.q,q);g.uniform4fv(u.r,r)}
  size(w,h){const k=Math.min(devicePixelRatio||1,1.5);this.cv.width=Math.max(2,w*k|0);this.cv.height=Math.max(2,h*k|0)}
  draw(dt){const g=this.g;if(!g)return;this.t+=dt*this.sp;const c=this.cv;g.viewport(0,0,c.width,c.height);g.uniform2f(this.u.R,c.width,c.height);g.uniform1f(this.u.T,this.t);g.uniform1f(this.u.A,c.width/c.height);g.drawArrays(g.TRIANGLES,0,3)}}
