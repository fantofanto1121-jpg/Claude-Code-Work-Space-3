// ボウリングの物理。長さはメートル、奥が -z
import RAPIER from '@dimforge/rapier3d-compat';
export const LW=1.054,LL=18.29,BR=.1085,PH=.381,GW=.235,HEAD=-LL,SP=.3048;
export const PINS=[];for(let r=0;r<4;r++)for(let i=0;i<=r;i++)PINS.push([(i-r/2)*SP,HEAD-r*SP*.866]);
// ピンの形 (半径,高さ)
export const PROF=[[.0258,0],[.0295,.012],[.0358,.040],[.0445,.075],[.0540,.105],[.0605,.1143],[.0605,.125],[.0570,.150],[.0470,.184],[.0350,.215],[.0262,.238],[.0233,.254],[.0240,.270],[.0283,.295],[.0320,.320],[.0323,.343],[.0290,.360],[.0190,.375],[.0060,.381]];
let R;export const ready=async()=>{await RAPIER.init();R=RAPIER};
const hull=(a,b,cy)=>{const P=[];for(const[r,y]of PROF){if(y<a-1e-6||y>b+1e-6)continue;for(let k=0;k<12;k++)P.push(Math.cos(k/12*6.2832)*r,y-cy,Math.sin(k/12*6.2832)*r)}return new Float32Array(P)};
export class Lane{
  constructor(){const w=this.w=new R.World({x:0,y:-9.81,z:0});w.timestep=1/240;this.CY=.147;const fx=(hx,hy,hz,x,y,z,f,e)=>{const c=w.createCollider(R.ColliderDesc.cuboid(hx,hy,hz).setTranslation(x,y,z).setFriction(f).setRestitution(e));return c};
    // 床、溝、わき、奥
    this.floor=fx(LW/2,.1,12,0,-.1,-12+2.0-0,.28,.12);fx(LW/2,.1,3,0,-.1,3.5,.28,.12);for(const s of[-1,1]){fx(GW/2,.02,14,s*(LW/2+GW/2),-.115,-10,.4,.1);fx(.03,.16,14,s*(LW/2+GW+.03),-.02,-10,.3,.2);fx(.03,.45,.95,s*(LW/2+GW+.03),.4,HEAD-.35,.3,.35)}
    fx(1.2,.6,.03,0,.45,HEAD-1.75,.4,.08);fx(1.2,.03,.5,0,-.18,HEAD-1.5,.6,.05);
    this.hb=hull(0,.215,this.CY);this.hh=hull(.215,.381,this.CY);this.pins=[];this.ball=null;this.t=0;this.ev=[];this.eq=new R.EventQueue(true)}
  rack(up=[0,1,2,3,4,5,6,7,8,9]){for(const p of this.pins)if(p)this.w.removeRigidBody(p.b);this.pins=PINS.map(([x,z],i)=>up.includes(i)?this.pin(i,x,z):null)}
  pin(i,x,z){const b=this.w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x,this.CY+.0005,z).setLinearDamping(.05).setAngularDamping(.35).setCcdEnabled(false).setCanSleep(true));for(const h of[this.hb,this.hh])this.w.createCollider(R.ColliderDesc.convexHull(h).setMass(h===this.hb?1.12:.42).setFriction(.32).setRestitution(.52).setActiveEvents(R.ActiveEvents.COLLISION_EVENTS),b);return{i,b,x,z,down:false}}
  // x 位置, a 角度(ラジアン, 右が+), v 速さ, s 曲がり(-1〜1)
  throw(x,a,v,s,hook=1){if(this.ball)this.w.removeRigidBody(this.ball);const b=this.ball=this.w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x,BR,-.15).setLinvel(Math.sin(a)*v,0,-Math.cos(a)*v).setAngvel({x:-v/BR*.42,y:0,z:-s*26*hook}).setCcdEnabled(true).setCanSleep(false));this.bc=this.w.createCollider(R.ColliderDesc.ball(BR).setMass(6.9).setFriction(.0).setFrictionCombineRule(R.CoefficientCombineRule.Min).setRestitution(.12).setActiveEvents(R.ActiveEvents.COLLISION_EVENTS),b);this.gut=false;this.t=0;this.hit=false}
  step(){const b=this.ball;if(b){const p=b.translation(),v=b.linvel(),w=b.angvel();if(p.y<BR+.012&&Math.abs(p.x)<LW/2+.02&&p.z>HEAD-1.4){
      // 油のある手前はすべり、奥でつかむ
      const oil=p.z>-12.6?.035:p.z>-14.2?.035+(-12.6-p.z)/1.6*.17:.205,sx=v.x+w.z*BR,sz=v.z-w.x*BR,S=Math.hypot(sx,sz);if(S>.02){const m=6.9,F=Math.min(oil*m*9.81,S*m*60),fx=-sx/S*F,fz=-sz/S*F,dt=1/240;b.applyImpulse({x:fx*dt,y:0,z:fz*dt},true);b.applyTorqueImpulse({x:-BR*fz*dt*1,y:0,z:BR*fx*dt},true)}}
      if(!this.gut&&Math.abs(p.x)>LW/2+.01&&p.z>HEAD+.3){this.gut=true}
      if(p.z<HEAD-1.9||p.y<-1){b.setLinvel({x:0,y:0,z:0},false);b.setTranslation({x:0,y:-3,z:-24},false);b.setEnabled(false);this.gone=1}}
    this.w.step(this.eq);this.eq.drainCollisionEvents((a,c,on)=>{if(on)this.ev.push([a,c])});this.t+=1/240}
  // 倒れたかどうか
  state(){return this.pins.map(p=>{if(!p||p.down)return false;const q=p.b.rotation(),t=p.b.translation(),uy=1-2*(q.x*q.x+q.z*q.z);return uy>.86&&t.y>.10&&t.y<.22&&Math.abs(t.x)<LW/2+.02})}
  still(){for(const p of this.pins){if(!p||!p.b.isEnabled())continue;const v=p.b.linvel(),w=p.b.angvel();if(Math.hypot(v.x,v.y,v.z)>.05||Math.hypot(w.x,w.y,w.z)>.5)return false}return true}
  // 倒れたピンを片づけ、立っているピンはまっすぐに置き直す
  clear(){const s=this.state();this.pins=this.pins.map((p,i)=>{if(!p)return null;if(!s[i]){this.w.removeRigidBody(p.b);return null}const t=p.b.translation();p.b.setTranslation({x:t.x,y:this.CY+.0005,z:t.z},true);p.b.setRotation({x:0,y:0,z:0,w:1},true);p.b.setLinvel({x:0,y:0,z:0},true);p.b.setAngvel({x:0,y:0,z:0},true);return p});return s}
  run(max=8){this.gone=0;for(let i=0;i<max*240;i++){this.step();if((this.gone||this.t>5)&&i%24===0&&this.t>1&&this.still())break}return this.state()}
}
