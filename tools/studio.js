// 撮影スタジオ(ブラウザの中で動く)。KayKit(CC0)の3Dモデルからコマ絵・背景・アイコンを撮る
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';
const L=new GLTFLoader(),cache={},load=u=>cache[u]||(cache[u]=L.loadAsync(u));
const A='/a/KayKit-Character-Pack-Adventures-1.0/addons/kaykit_character_pack_adventures/Characters/gltf/';
const S='/a/KayKit-Character-Pack-Skeletons-1.0/addons/kaykit_character_pack_skeletons/Characters/gltf/';
const H='/a/KayKit-Medieval-Hexagon-Pack-1.0/addons/kaykit_medieval_hexagon_pack/Assets/gltf/';
const R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
const EL=38*Math.PI/180;
function world(shadow=10){const s=new THREE.Scene();s.add(new THREE.HemisphereLight(0xfff4e0,0x56607a,1.6));
  const d=new THREE.DirectionalLight(0xfff0d8,2.6);d.position.set(-4,9,5);d.castShadow=true;d.shadow.mapSize.set(2048,2048);
  const c=d.shadow.camera;c.left=c.bottom=-shadow;c.right=c.top=shadow;d.shadow.bias=-0.0005;d.shadow.radius=4;s.add(d);
  const r=new THREE.DirectionalLight(0xbcd4ff,1.2);r.position.set(5,4,-6);s.add(r);return s}
function cam(w,h,cx,cy,cz,el=EL){const c=new THREE.OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,400);c.position.set(cx,cy+100*Math.sin(el),cz+100*Math.cos(el));c.lookAt(cx,cy,cz);return c}
const shade=o=>o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false}});
// 使う持ち物だけ見せる
const WEAPON=/Crossbow|Knife|Throwable|Spellbook|Wand|Staff|Shield|Sword|Axe|Mug/;
async function hero(def){const g=await load(def.url),o=clone(g.scene);shade(o);
  o.traverse(m=>{if(m.isMesh){if(WEAPON.test(m.name))m.visible=def.keep.includes(m.name);
    if(def.tint&&def.tint.re.test(m.name)){m.material=m.material.clone();m.material.color.set(def.tint.color);if(def.tint.glow){m.material.emissive.set(def.tint.glow);m.material.emissiveIntensity=.25}}}});
  return{o,clips:g.animations}}
function pose(h,mixer,name,t){mixer.stopAllAction();const clip=h.clips.find(c=>c.name===name);if(!clip)throw new Error('no clip '+name);const a=mixer.clipAction(clip);a.play();mixer.setTime(clip.duration*t)}
const UNITS={
  bow:{url:A+'Rogue_Hooded.glb',keep:['2H_Crossbow'],walk:'Running_A',idle:'2H_Ranged_Aiming',atk:'2H_Ranged_Shoot'},
  fire:{url:A+'Mage.glb',keep:['2H_Staff'],back:1.9,walk:'Walking_A',idle:'Idle',atk:'Spellcast_Shoot',tint:{re:/Hat|Cape|Body|Arm/,color:'#ff8a66'}},
  ice:{url:A+'Mage.glb',keep:['1H_Wand','Spellbook_open'],back:1.9,walk:'Walking_A',idle:'Idle',atk:'Spellcast_Shoot',tint:{re:/Hat|Cape|Body|Arm/,color:'#86c8ff',glow:'#0d2a55'}},
  axe:{url:A+'Barbarian.glb',keep:['2H_Axe'],walk:'Running_B',idle:'2H_Melee_Idle',atk:'2H_Melee_Attack_Chop'},
  knight:{url:A+'Knight.glb',keep:['1H_Sword','Badge_Shield'],walk:'Walking_A',idle:'Idle',atk:'1H_Melee_Attack_Slice_Diagonal'}};
const FOES={
  minion:{url:S+'Skeleton_Minion.glb',keep:[],walk:'Walking_D_Skeletons',idle:'Idle',atk:'1H_Melee_Attack_Chop'},
  runner:{url:S+'Skeleton_Rogue.glb',keep:[],walk:'Running_A',idle:'Idle',atk:'1H_Melee_Attack_Stab'},
  tank:{url:S+'Skeleton_Warrior.glb',keep:[],walk:'Walking_A',idle:'Idle',atk:'1H_Melee_Attack_Slice_Diagonal',scale:1.18},
  mage:{url:S+'Skeleton_Mage.glb',keep:[],walk:'Walking_B',idle:'Idle',atk:'Spellcast_Shoot',tint:{re:/Hat|Body/,color:'#8fe0a0'}},
  boss:{url:S+'Skeleton_Warrior.glb',keep:[],walk:'Walking_C',idle:'Idle',atk:'2H_Melee_Attack_Chop',tint:{re:/Helmet|Cloak|Body|Arm|Leg/,color:'#ff6a55',glow:'#3a0800'}}};
function grid(frames,w,h){const c=document.createElement('canvas');c.width=w*frames.length;c.height=h;const x=c.getContext('2d');frames.forEach((f,i)=>x.drawImage(f,i*w,0));return c}
const snap=()=>{const c=document.createElement('canvas');c.width=R.domElement.width;c.height=R.domElement.height;c.getContext('2d').drawImage(R.domElement,0,0);return c};
// コマ絵: 足元が (W/2, H*0.82) に来るように撮る
// 段が上がるほどゴツくする: 胴と腕を太く、肩当てと武器を大きく(tier 1〜3)
const TIER=[null,{chest:1.28,arm:1.22,leg:1.14,head:.9,pad:.27,spike:0,weapon:1.15,color:'#aeb6c2',trim:'#6d7480'},
  {chest:1.55,arm:1.45,leg:1.3,head:.82,pad:.37,spike:3,weapon:1.38,color:'#7f899b',trim:'#eef1f7'},
  {chest:1.75,arm:1.62,leg:1.42,head:.78,pad:.46,spike:4,weapon:1.55,color:'#e8b53c',trim:'#fff0b8',gold:true}];
function armor(s,h,t){const T=TIER[t],bone={};h.o.traverse(o=>{if(o.isBone)bone[o.name.replace(/[._]/g,'').toLowerCase()]=o});
  for(const k of['chest','head','upperarml','upperarmr','upperlegl','upperlegr','handslotl','handslotr'])if(!bone[k])console.log('no bone '+k+' / '+Object.keys(bone).join(','));
  const mat=(c)=>new THREE.MeshStandardMaterial({color:c,metalness:.6,roughness:.36,flatShading:true});
  if(T.gold)h.o.traverse(m=>{if(m.isMesh&&/Body|Arm|Leg|Helmet/.test(m.name)){m.material=m.material.clone();m.material.color.multiply(new THREE.Color('#ffd57e'))}});
  const pads=[-1,1].map(()=>{const g=new THREE.Group();const dome=new THREE.Mesh(new THREE.SphereGeometry(T.pad,9,6,0,Math.PI*2,0,Math.PI*.58),mat(T.color));
    const rim=new THREE.Mesh(new THREE.TorusGeometry(T.pad*.93,T.pad*.14,5,12),mat(T.trim));rim.rotation.x=Math.PI/2;rim.position.y=-T.pad*.2;g.add(dome,rim);
    for(let i=0;i<T.spike;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(T.pad*.22,T.pad*1.05,6),mat(T.trim));const a=(i/(T.spike-1)-.5)*1.7;c.position.set(Math.sin(a)*T.pad*.9,Math.cos(a)*T.pad*1.05,0);c.rotation.z=-a;g.add(c)}
    shade(g);s.add(g);return g});
  return()=>{bone.chest?.scale.set(T.chest,1+(T.chest-1)*.35,T.chest);bone.head?.scale.setScalar(T.head/T.chest*1.04);
    for(const k of['upperarml','upperarmr'])bone[k]?.scale.setScalar(T.arm/T.chest*1.08);
    for(const k of['upperlegl','upperlegr'])bone[k]?.scale.set(T.leg,1,T.leg);
    for(const k of['handslotl','handslotr'])bone[k]?.scale.setScalar(T.weapon/T.arm);
    h.o.updateMatrixWorld(true);
    [bone.upperarml,bone.upperarmr].forEach((b,i)=>{if(!b)return;const p=b.getWorldPosition(new THREE.Vector3()),c=bone.chest.getWorldPosition(new THREE.Vector3()),out=p.clone().sub(c).setY(0).normalize();
      pads[i].position.copy(p).addScaledVector(out,T.pad*.42);pads[i].position.y+=T.pad*.3;pads[i].rotation.set(0,h.o.rotation.y,0);pads[i].rotateZ(i?.32:-.32)})}}
async function sheet(def,rows,W,H2,unit,tier=0){const s=world(3),h=await hero(def);s.add(h.o);const dress=tier?armor(s,h,tier):null;
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(10,10),new THREE.ShadowMaterial({opacity:.33}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;s.add(floor);
  const wu=W/unit,hu=H2/unit,c=cam(wu,hu,0,hu*.32/Math.cos(EL),0),mixer=new THREE.AnimationMixer(h.o);R.setSize(W,H2,false);
  const out=[];for(const r of rows){const fr=[];for(let i=0;i<r.n;i++){h.o.rotation.y=r.yaw;pose(h,mixer,r.clip,(i+(r.once?.5:0))/r.n);h.o.updateMatrixWorld(true);dress?.();h.o.updateMatrixWorld(true);R.render(s,c);fr.push(snap())}out.push(grid(fr,W,H2))}
  const all=document.createElement('canvas');all.width=Math.max(...out.map(o=>o.width));all.height=H2*out.length;const x=all.getContext('2d');out.forEach((o,i)=>x.drawImage(o,0,i*H2));return all}
// 行: 0 待機(正面) 1 前へ歩く(下向き) 2 攻撃(下向き) 3 歩く(上向き) 4 攻撃(上向き)
const rows=d=>[{clip:d.idle,n:8,yaw:.25},{clip:d.walk,n:8,yaw:.2},{clip:d.atk,n:8,yaw:.2,once:true},{clip:d.walk,n:8,yaw:d.back||Math.PI-.35},{clip:d.atk,n:8,yaw:d.back||Math.PI-.35,once:true}];
window.unitSheet=async(k,t=0)=>(await sheet(UNITS[k],rows(UNITS[k]),200,210,t?58:62,t)).toDataURL('image/webp',.86);
window.foeSheet=async k=>{const d=FOES[k];return (await sheet(d,rows(d),168,180,46*(d.scale||1))).toDataURL('image/webp',.9)};
// 台座(段ごとの色)
window.pedestals=async()=>{const s=world(3),C=['#8a6a48','#8d9098','#b0713d','#c9d2dc','#e8b53c','#4fc3c9','#b2414f'],fr=[];R.setSize(128,96,false);
  const c=cam(2.1,2.1*96/128,0,0,0);for(let i=0;i<7;i++){const g=new THREE.Group(),m=(col,met)=>new THREE.MeshStandardMaterial({color:col,roughness:met?.34:.8,metalness:met?.55:0,flatShading:true});
    const a=new THREE.Mesh(new THREE.CylinderGeometry(.82,.95,.26,8),m(C[i],i>=2));a.position.y=-.14;const b=new THREE.Mesh(new THREE.CylinderGeometry(.68,.68,.08,8),m(new THREE.Color(C[i]).multiplyScalar(1.25),i>=2));b.position.y=.02;g.add(a,b);
    for(let k=0;k<(i>=4?8:0);k++){const j=new THREE.Mesh(new THREE.OctahedronGeometry(.09),m(i===4?'#fff0a8':i===5?'#e6ffff':'#ffd166',true));const t=k/8*Math.PI*2+Math.PI/8;j.position.set(Math.cos(t)*.86,.0,Math.sin(t)*.86);g.add(j)}
    shade(g);s.add(g);R.render(s,c);fr.push(snap());s.remove(g)}
  return grid(fr,128,96).toDataURL('image/webp',.95)};
// 背景: 画面の座標(720x1280)をそのまま地面に写す
const U=80,W2=x=>(x-360)/U,Z2=y=>(y-640)/U/Math.sin(EL);
function rnd(seed){return()=>(seed=(seed*16807)%2147483647)/2147483647}
async function prop(s,name,x,y,scale=1,yaw=0){const dir=name.startsWith('building')?'buildings/blue/':/^(tree|trees|rock|hill)/.test(name)?'decoration/nature/':'decoration/props/';const g=await load(H+dir+name+'.gltf').catch(()=>null);if(!g){console.log('missing '+name);return}const o=g.scene.clone();shade(o);o.position.set(W2(x),0,Z2(y));o.scale.setScalar(scale);o.rotation.y=yaw;s.add(o);return o}
const box=(s,x0,y0,x1,y1,h,color,y=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry((x1-x0)/U,h,(y1-y0)/U/Math.sin(EL)),new THREE.MeshStandardMaterial({color,roughness:.95,flatShading:true}));m.position.set(W2((x0+x1)/2),y+h/2,Z2((y0+y1)/2));m.receiveShadow=true;m.castShadow=true;s.add(m);return m};
window.background=async P=>{const s=world(14),r=rnd(7);box(s,-200,-200,920,1500,.1,'#56813a',-.1);
  for(let i=0;i<900;i++){const x=r()*720,y=r()*1280;const m=box(s,x,y,x+6+r()*14,y+4+r()*7,.012,['#66923f','#4d7433','#6f9b45'][i%3],0);m.rotation.y=r()*3}
  // 踏み固められた土の戦場
  box(s,34,190,686,612,.02,'#8f7449');for(let i=0;i<420;i++){const x=40+r()*620,y=196+r()*400;box(s,x,y,x+10+r()*30,y+6+r()*16,.012,['#9c8154','#836a42','#a58a5c','#7b633d'][i%4],.018).rotation.y=r()*3}
  // 布陣のマス
  const gx=P.gx-12,gy=P.gy-12,gw=P.cw*P.cols+24,gh=P.ch*P.rows+24;box(s,gx-8,gy-8,gx+gw+8,gy+gh+8,.06,'#31364a');box(s,gx,gy,gx+gw,gy+gh,.09,'#4f566c');
  for(let j=0;j<P.rows;j++)for(let i=0;i<P.cols;i++){const x=P.gx+i*P.cw,y=P.gy+j*P.ch;box(s,x+5,y+5,x+P.cw-5,y+P.ch-5,.035,(i+j)%2?'#666d82':'#6f768b',.08)}
  for(let y=170;y<1280;y+=70){for(const x of[6+r()*12,714-r()*12])await prop(s,['trees_A_small','tree_single_A','tree_single_B','trees_B_small'][r()*4|0],x,y+r()*26,.7+r()*.25,r()*6)}
  for(let x=20;x<720;x+=74){await prop(s,['trees_A_medium','trees_B_medium','trees_A_small','hills_B_trees'][r()*4|0],x+r()*18,118+r()*30,.55+r()*.2,r()*6)}
  await prop(s,'building_tower_A_blue',62,1040,.85,.35);await prop(s,'building_tower_A_blue',658,1040,.85,-.35);await prop(s,'building_castle_blue',360,1140,.95,0);
  for(const x of[130,590])await prop(s,'flag_blue',x,612,1.5);
  for(const[n,x,y,k]of[['barrel',150,1010,1.8],['crate_A_big',190,1030,1.5],['weaponrack',545,1010,1.7],['tent',600,985,.9],['sack',505,1035,1.7],['rock_single_C',62,215,1.8],['rock_single_E',655,230,1.7],['rock_single_C',665,590,1.2]])await prop(s,n,x,y,k,r()*6);
  R.setSize(720,1280,false);const c=cam(720/U,1280/U,0,0,0);R.render(s,c);return R.domElement.toDataURL('image/webp',.9)};
// アイコンと一覧の絵: 兵を並べた一枚絵
window.hero=async(W,H2,kind)=>{const s=world(6);s.background=new THREE.Color('#24345c');
  const add=async(k,def,x,z,yaw,clip,t,sc=1)=>{const h=await hero(def);const m=new THREE.AnimationMixer(h.o);h.o.position.set(x,k==='e'?1.05:0,z);h.o.rotation.y=yaw;h.o.scale.setScalar(sc);s.add(h.o);pose(h,m,clip,t);h.o.updateMatrixWorld(true)};
  const tile=new THREE.Mesh(new THREE.CylinderGeometry(3.4,3.9,.6,8),new THREE.MeshStandardMaterial({color:'#4f566c',flatShading:true,roughness:.85}));tile.position.y=-.3;tile.receiveShadow=true;s.add(tile);
  await add('knight',UNITS.knight,0,.5,0,'1H_Melee_Attack_Slice_Diagonal',.28,1.12);
  if(kind!=='icon'){await add('fire',UNITS.fire,-1.9,-.3,.45,'Spellcast_Shoot',.4);await add('axe',UNITS.axe,1.95,-.3,-.45,'2H_Melee_Idle',.2);
    await add('bow',UNITS.bow,-3.2,.9,.8,'2H_Ranged_Aiming',.5,.9);await add('ice',UNITS.ice,3.2,.9,-.8,'Spellcast_Shoot',.4,.9);
    for(const[x,z]of[[-2.2,-2.8],[0,-3.3],[2.2,-2.8]])await add('e',FOES.minion,x,z,0,'Walking_D_Skeletons',Math.abs(x)/4,.95)}
  else{await add('fire',UNITS.fire,-1.35,-.75,.5,'Spellcast_Shoot',.4);await add('axe',UNITS.axe,1.4,-.75,-.5,'2H_Melee_Idle',.2)}
  R.setSize(W,H2,false);const a=W/H2,el=(kind==='icon'?14:22)*Math.PI/180,vh=kind==='icon'?3.7:5.2;const c=cam(vh*a,vh,0,kind==='icon'?1.45:1.5,0,el);R.render(s,c);return R.domElement.toDataURL('image/png')};
window.ready=true;
