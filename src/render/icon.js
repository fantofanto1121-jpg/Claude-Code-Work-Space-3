window.icon=async(o)=>{
 const S=o.S||1024;R.setSize(S,S);R.shadowMap.type=T.VSMShadowMap;const x=await load('/src3d/ken/3d/food/apple.glb');
 const s=new T.Scene();s.background=new T.Color(o.bg);s.environment=ENV;s.environmentIntensity=.36;
 const g=new T.Group();x.scene.updateMatrixWorld(true);
 const pr=[[0,.12],[.12,.05],[.3,0],[.46,.05],[.66,.22],[.86,.5],[.97,.82],[1,1.1],[.93,1.38],[.76,1.6],[.52,1.7],[.32,1.66],[.16,1.52],[.06,1.4],[0,1.36]].map(a=>new T.Vector2(a[0],a[1]));
 const lg=new T.LatheGeometry(new T.SplineCurve(pr).getPoints(220),220);{const p=lg.attributes.position,cs=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),r=Math.hypot(x,z);const lobe=1+.028*Math.cos(5*a)*Math.max(0,1-y/1.1)+.018*Math.cos(5*a)*Math.max(0,(y-1)/.7);p.setXYZ(i,x*lobe,y+.03*Math.cos(5*a)*r*(y<.4?-1:y>1.3?1:0),z*lobe);
  const t=Math.max(0,1-r/.42)*(y>1.2?1:0);const c=new T.Color('#c9170f').lerp(new T.Color('#e2a21c'),Math.min(1,t*1.1));const n=.5+.5*Math.sin(a*23+Math.sin(a*7)*2);c.lerp(new T.Color('#e8452a'),.22*n*(y/1.7));cs.push(c.r,c.g,c.b)}lg.setAttribute('color',new T.Float32BufferAttribute(cs,3));lg.computeVertexNormals();
  const n=lg.attributes.normal,H=221;for(let j=0;j<H;j++){const A=j,B=220*H+j;const v=new T.Vector3().fromBufferAttribute(n,A).add(new T.Vector3().fromBufferAttribute(n,B)).normalize();n.setXYZ(A,v.x,v.y,v.z);n.setXYZ(B,v.x,v.y,v.z)}}
 g.add(new T.Mesh(lg,mat('#ffffff',{vertexColors:true,side:T.DoubleSide,roughness:.34,clearcoat:.7,clearcoatRoughness:.16})));
 const cv=new T.CatmullRomCurve3([[0,1.33,0],[.01,1.6,0],[.05,1.85,0],[.16,2.1,-.02]].map(v=>new T.Vector3(...v)));const st=new T.TubeGeometry(cv,40,.055,20);g.add(new T.Mesh(st,mat('#5a3519',{roughness:.7,clearcoat:0})));const tip=new T.Mesh(new T.SphereGeometry(.062,24,16),mat('#6d4422',{roughness:.7,clearcoat:0}));tip.position.set(.16,2.1,-.02);g.add(tip);
 const ls=new T.PlaneGeometry(1,1,40,20);{const p=ls.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v=p.getY(i)*2;const w=.3*Math.pow(Math.sin(Math.PI*Math.pow(u,.8)),.9)*v;p.setXYZ(i,-u*1.05,.28*Math.sin(u*2.4)+Math.abs(v)*.09*Math.sin(Math.PI*u)-.03*(1-Math.abs(v)<.06?0:0),w)}ls.computeVertexNormals()}
 const lf=new T.Mesh(ls,mat('#4f9a2e',{side:T.DoubleSide,roughness:.42,clearcoat:.5}));lf.position.set(.04,1.78,0);lf.rotation.y=o.ly||0;g.add(lf);
 g.traverse(m=>{if(m.isMesh){m.castShadow=true}});
 const b=new T.Box3().setFromObject(g),d=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());const k=o.r*2/d.x;const w=new T.Group();g.position.set(-c.x,-b.min.y,-c.z);w.add(g);w.scale.setScalar(k);w.rotation.y=o.ay||.5;w.position.set(o.ax||0,0,o.az||0);s.add(w);
 // floor with question-mark shadow
 const C=document.createElement('canvas');C.width=C.height=2048;const q=C.getContext('2d');const F=o.floor||8;const px=v=>1024+v*2048/F;
 q.fillStyle=o.bg;q.fillRect(0,0,2048,2048);{const gr=q.createRadialGradient(px(-.9),px(.4),50,px(0),px(0),1150);gr.addColorStop(0,o.hi);gr.addColorStop(.75,o.bg);q.fillStyle=gr;q.fillRect(0,0,2048,2048)}
 const h=o.hook;q.strokeStyle=o.sh;q.lineCap='round';q.lineJoin='round';q.lineWidth=h.w*2048/F;q.filter='blur(2px)';q.beginPath();
 const X=o.ax||0,Z=o.az||0;const cx=X,cz=Z-h.d;q.moveTo(px(X),px(Z-.35));q.lineTo(px(X),px(cz+h.R*1.62));q.bezierCurveTo(px(X),px(cz+h.R*.95),px(cx+h.R),px(cz+h.R*.85),px(cx+h.R),px(cz));q.arc(px(cx),px(cz),h.R*2048/F,0,Math.PI*1.0,true);q.stroke();
 const tx=new T.CanvasTexture(C);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=16;
 const fl=new T.Mesh(new T.PlaneGeometry(F,F),new T.MeshBasicMaterial({map:tx}));fl.rotation.x=-Math.PI/2;s.add(fl);
 const sf=new T.Mesh(new T.PlaneGeometry(F,F),new T.ShadowMaterial({color:o.shc||'#6b3a00',opacity:.32}));sf.rotation.x=-Math.PI/2;sf.position.y=.002;sf.receiveShadow=true;s.add(sf);
 const K=new T.DirectionalLight('#fff3e0',2.6);K.position.set(-1.4,3.4,2.4);K.castShadow=true;K.shadow.mapSize.set(2048,2048);K.shadow.radius=14;K.shadow.blurSamples=25;Object.assign(K.shadow.camera,{left:-3,right:3,top:3,bottom:-3});K.shadow.bias=-.0005;K.shadow.normalBias=.02;s.add(K);s.add(new T.HemisphereLight('#fff4d8','#e08a1c',1.1));const Bk=new T.DirectionalLight('#fff',1.2);Bk.position.set(1,1.4,-2.5);s.add(Bk);
 const cam=new T.PerspectiveCamera(o.fov||24,1,.1,60);cam.position.set(...o.cam);cam.lookAt(...o.look);R.render(s,cam);return R.domElement.toDataURL('image/png')};
