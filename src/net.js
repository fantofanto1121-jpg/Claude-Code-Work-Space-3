// Firebase。会員・フレンド・アイコンは将棋「次の一手」などと共通、レートは種目ごと(sports/{種目}/stats)
import {initializeApp} from 'firebase/app';
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,sendPasswordResetEmail,deleteUser,reauthenticateWithCredential,EmailAuthProvider,connectAuthEmulator} from 'firebase/auth';
import {getFirestore,doc,collection,getDoc,setDoc,updateDoc,deleteDoc,getDocs,addDoc,query,where,orderBy,limit,onSnapshot,runTransaction,writeBatch,serverTimestamp,getCountFromServer,Timestamp,connectFirestoreEmulator} from 'firebase/firestore';
import {FB} from './config.js';
let auth,db,me=null;export const GAMES=['billiards','golf','hockey','pong'];const SK='settings_sports';
const ZERO={rating:1500,peak:1500,wins:0,losses:0,draws:0,lastGame:'',pts:0,best:0};
export const delta=(w,l)=>{const d=Math.floor(16.0+(l-w)*0.04);return d<1?1:d>31?31:d};
const D=(c,i)=>doc(db,c,i),SD=(g,c,i)=>doc(db,'sports',g,c,i),SC=(g,c)=>collection(db,'sports',g,c),pairOf=(a,b)=>a<b?a+'_'+b:b+'_'+a;
const ERR={'auth/email-already-in-use':'このメールアドレスはすでに登録されています','auth/invalid-email':'メールアドレスの形が正しくありません','auth/weak-password':'パスワードは6文字以上にしてください','auth/invalid-credential':'メールアドレスかパスワードが違います','auth/user-not-found':'メールアドレスかパスワードが違います','auth/wrong-password':'メールアドレスかパスワードが違います','auth/too-many-requests':'試行回数が多すぎます。しばらく待ってからもう一度どうぞ','auth/network-request-failed':'通信できませんでした。接続を確認してください','permission-denied':'この操作はできませんでした','unavailable':'通信できませんでした。接続を確認してください','resource-exhausted':'本日の利用上限に達しました。明日またお試しください','auth/password-does-not-meet-requirements':'パスワードをもう少し複雑にしてください'};
export const msg=e=>ERR[e?.code]||e?.jp||'うまくいきませんでした。もう一度お試しください';
const fail=t=>{const e=new Error(t);e.jp=t;return e};let registering=false;
export function init(onUser){const em=location.hostname==='localhost'&&new URLSearchParams(location.search).has('emu')||sessionStorage.emu;const app=initializeApp(em?{...FB,projectId:'demo-nice'}:FB);auth=getAuth(app);db=getFirestore(app);
  if(em){sessionStorage.emu=1;connectAuthEmulator(auth,'http://localhost:9099',{disableWarnings:true});connectFirestoreEmulator(db,'localhost',8080)}
  onAuthStateChanged(auth,async u=>{if(registering)return;if(!u){me=null;onUser(null);return}try{onUser(await load(u))}catch(e){onUser(null,e)}})}
async function load(u){const[a,p]=await Promise.all([getDoc(D('users',u.uid)),getDoc(D('profiles',u.uid))]);if(!p.exists()||!a.exists()){me={uid:u.uid,email:u.email,incomplete:true};return me}
  me={uid:u.uid,email:u.email,settings:merge(a.data()),...pub(p.data())};me.st=await statsOf(u.uid);updateDoc(D('users',u.uid),{lastLoginAt:serverTimestamp()}).catch(()=>{});return me}
const OWN={billiards:['aimGuide','billiardView','clothColor'],hockey:['hockeyGoal'],pong:['pongGoal','tableColor','assist']};
function merge(d){if(Object.keys(d[SK]||{}).length)return d[SK];const r={};for(const g of GAMES)Object.assign(r,d['settings_'+g]);for(const g in OWN)for(const k of OWN[g]){const v=d['settings_'+g]?.[k];if(v!==undefined)r[k]=v}return r}
const pub=({username,key,icon,nameAt,iconAt,lastSeen})=>({username,key,icon,nameAt,iconAt,lastSeen});
export async function statsOf(uid){const r={};await Promise.all(GAMES.map(async g=>{let s=null;try{s=await getDoc(SD(g,'stats',uid))}catch{}r[g]={...ZERO,...(s?.exists()?s.data():{})}}));return r}
export const user=()=>me;
async function ensure(g){const r=SD(g,'stats',me.uid);if(!(await getDoc(r)).exists())await setDoc(r,ZERO)}
export function checkName(n){n=n.trim();if([...n].length<2||n.length>12)return'ユーザー名は2〜12文字にしてください';if(/[\s\/\\.#$\[\]@<>"'`]|__/.test(n))return'ユーザー名に使えない文字が入っています';return''}
async function createDocs(u,name,icon,settings,img){const key=name.toLowerCase(),b=writeBatch(db);b.set(D('usernames',key),{uid:u.uid});
  b.set(D('profiles',u.uid),{username:name,key,icon,rating:1500,peak:1500,wins:0,losses:0,draws:0,lastGame:'',lastSeen:serverTimestamp(),createdAt:serverTimestamp()});if(icon==='custom')b.set(D('avatars',u.uid),{data:img,at:serverTimestamp()});
  b.set(D('users',u.uid),{username:name,icon,email:u.email,settings:{},[SK]:settings,activeGame:'',createdAt:serverTimestamp(),lastLoginAt:serverTimestamp()});await b.commit()}
const taken=async n=>{if((await getDoc(D('usernames',n.toLowerCase()))).exists())throw fail('このユーザー名はすでに使われています')};
export async function register(name,icon,email,pw,settings,img){name=name.normalize('NFKC').trim();const bad=checkName(name);if(bad)throw fail(bad);await taken(name);registering=true;
  try{const c=await createUserWithEmailAndPassword(auth,email.trim(),pw);try{await createDocs(c.user,name,icon,settings,img)}catch(e){await deleteUser(c.user).catch(()=>{});throw e}return await load(c.user)}finally{registering=false}}
export async function completeProfile(name,icon,settings,img){name=name.normalize('NFKC').trim();const bad=checkName(name);if(bad)throw fail(bad);await taken(name);await createDocs(auth.currentUser,name,icon,settings,img);return load(auth.currentUser)}
export const DAYS=30;export const nextChange=(p,k)=>{const t=p[k]?.toMillis?.();return t&&t+DAYS*864e5>Date.now()?new Date(t+DAYS*864e5):null};
export async function rename(name){name=name.normalize('NFKC').trim();const bad=checkName(name);if(bad)throw fail(bad);if(name===me.username)throw fail('今と同じ名前です');const key=name.toLowerCase();if(key!==me.key)await taken(name);
  const b=writeBatch(db);b.update(D('profiles',me.uid),{username:name,key,nameAt:serverTimestamp()});b.update(D('users',me.uid),{username:name,updatedAt:serverTimestamp()});if(key!==me.key){b.set(D('usernames',key),{uid:me.uid});b.delete(D('usernames',me.key))}await b.commit();Object.assign(me,await profile(me.uid))}
export async function avatar(uid){const d=await getDoc(D('avatars',uid));return d.exists()?d.data().data:''}
export async function setIcon(icon,img){const b=writeBatch(db);if(icon==='custom')b.set(D('avatars',me.uid),{data:img,at:serverTimestamp()});else if(me.icon==='custom')b.delete(D('avatars',me.uid));b.update(D('profiles',me.uid),{icon,iconAt:serverTimestamp()});b.update(D('users',me.uid),{icon,updatedAt:serverTimestamp()});await b.commit();Object.assign(me,await profile(me.uid))}
export const login=(email,pw)=>signInWithEmailAndPassword(auth,email.trim(),pw),logout=()=>signOut(auth),resetPw=email=>sendPasswordResetEmail(auth,email.trim());
export const saveSettings=s=>me&&!me.incomplete?updateDoc(D('users',me.uid),{[SK]:s,updatedAt:serverTimestamp()}):null;
export const ping=()=>me&&!me.incomplete?updateDoc(D('profiles',me.uid),{lastSeen:serverTimestamp()}).catch(()=>{}):null;
export async function removeAccount(pw){const u=auth.currentUser;await reauthenticateWithCredential(u,EmailAuthProvider.credential(u.email,pw));const fs=await getDocs(query(collection(db,'friends'),where('users','array-contains',u.uid)));
  const s=writeBatch(db);GAMES.forEach(g=>{s.delete(SD(g,'stats',u.uid));s.delete(SD(g,'queue',u.uid))});await s.commit().catch(()=>{});const ar=writeBatch(db);['reversi','chess','go'].forEach(g=>{ar.delete(doc(db,'arena',g,'stats',u.uid));ar.delete(doc(db,'arena',g,'queue',u.uid))});await ar.commit().catch(()=>{});
  const b=writeBatch(db);fs.forEach(f=>b.delete(f.ref));if(me.key)b.delete(D('usernames',me.key));b.delete(D('profiles',u.uid));if(me.icon==='custom')b.delete(D('avatars',u.uid));b.delete(D('users',u.uid));b.delete(D('queue',u.uid));await b.commit();await deleteUser(u)}
export async function profile(uid){const p=await getDoc(D('profiles',uid));return p.exists()?{uid,...pub(p.data())}:{uid,username:'退会した人',icon:'',gone:true}}
export async function stat(g,uid){const s=await getDoc(SD(g,'stats',uid)).catch(()=>null);return{...ZERO,...(s?.exists()?s.data():{})}}
// ---- フレンド
export async function findUser(name){const k=await getDoc(D('usernames',name.normalize('NFKC').trim().toLowerCase()||'_'));return k.exists()?profile(k.data().uid):null}
export const watchFriends=cb=>onSnapshot(query(collection(db,'friends'),where('users','array-contains',me.uid)),s=>cb(s.docs.map(d=>{const v=d.data();return{id:d.id,status:v.status,mine:v.from===me.uid,uid:v.users.find(u=>u!==me.uid)}})),()=>cb([]));
export const addFriend=uid=>setDoc(D('friends',pairOf(me.uid,uid)),{users:[me.uid,uid].sort((a,b)=>a<b?-1:1),from:me.uid,status:'pending',createdAt:serverTimestamp()}),acceptFriend=id=>updateDoc(D('friends',id),{status:'accepted'}),removeFriend=id=>deleteDoc(D('friends',id));
// ---- ランキング
export async function ranking(g,kind){const q=kind==='best'?query(SC(g,'stats'),where('best','>',0),orderBy('best','asc'),limit(30)):query(SC(g,'stats'),orderBy(kind,'desc'),limit(30));const s=await getDocs(q);
  const list=(await Promise.all(s.docs.map(async d=>{const p=await getDoc(D('profiles',d.id));return p.exists()?{uid:d.id,...pub(p.data()),...d.data()}:null}))).filter(Boolean);let rank=0,mine=null;
  if(me&&!me.incomplete){mine=me.st[g]=await stat(g,me.uid);if(kind!=='best'||mine.best){const c=await getCountFromServer(query(SC(g,'stats'),...(kind==='best'?[where('best','>',0),where('best','<',mine.best)]:[where(kind,'>',mine[kind])])));rank=c.data().count+1}}return{list,rank,mine}}
// CPUに勝ったときの点(強さの段階と同じ点数)とゴルフの自己ベスト
export async function solo(g,{pts=0,best=0}){if(!me||me.incomplete)return;await ensure(g);const s=await stat(g,me.uid);const u={};if(pts){u.pts=s.pts+pts;u.ptAt=serverTimestamp()}if(best&&(!s.best||best<s.best))u.best=best;if(Object.keys(u).length)await updateDoc(SD(g,'stats',me.uid),u);me.st[g]=await stat(g,me.uid);return u}
// ---- 対戦の部屋
const conv=d=>({id:d.id,...d.data({serverTimestamps:'estimate'})});
const room=(g,players,profs,rt,o)=>({game:g,players,names:profs.map(p=>p.username),ratings:rt,status:'playing',winner:-2,reason:'',host:me.uid,pair:'',opt:0,d0:false,d1:false,h0:serverTimestamp(),h1:serverTimestamp(),createdAt:serverTimestamp(),...o});
export async function invite(g,uid,opt){const[a,b,ra,rb]=await Promise.all([profile(me.uid),profile(uid),stat(g,me.uid),stat(g,uid)]);const ref=doc(collection(db,'rooms'));await setDoc(ref,room(g,[me.uid,uid],[a,b],[ra.rating,rb.rating],{kind:'friend',rated:false,status:'invited',pair:pairOf(me.uid,uid),opt}));return ref.id}
export const watchInvites=cb=>onSnapshot(query(collection(db,'rooms'),where('players','array-contains',me.uid),where('status','==','invited')),s=>cb(s.docs.map(conv).filter(r=>r.host!==me.uid&&Date.now()-r.createdAt.toMillis()<6e5)),()=>cb([]));
export const watchRoom=(id,cb)=>onSnapshot(D('rooms',id),d=>cb(d.exists()?conv(d):null),()=>cb(null));
export const acceptInvite=id=>updateDoc(D('rooms',id),{status:'playing',h0:serverTimestamp(),h1:serverTimestamp()}),dropInvite=id=>deleteDoc(D('rooms',id));
let seek=null;
export function startSeek(g,cb,onErr){stopSeek();const s=seek={on:true,g};const mine=SD(g,'queue',me.uid);(async()=>{await ensure(g);await deleteDoc(mine);const st=await stat(g,me.uid);if(!s.on)return;await setDoc(mine,{uid:me.uid,room:'',seen:serverTimestamp(),rating:st.rating});if(!s.on){deleteDoc(mine).catch(()=>{});return}
    s.un=onSnapshot(mine,d=>{const r=d.data()?.room;if(r&&s.on){s.on=false;clearInterval(s.t);s.un();deleteDoc(mine).catch(()=>{});cb(r)}},onErr);
    const tick=async()=>{if(!s.on||s.busy)return;s.busy=true;try{const q=await getDocs(query(SC(g,'queue'),orderBy('seen','desc'),limit(12)));const nw=q.docs.reduce((a,d)=>Math.max(a,d.data().seen?.toMillis()||0),0);const c=q.docs.map(d=>d.data()).filter(d=>d.uid!==me.uid&&!d.room&&d.seen&&nw-d.seen.toMillis()<35000).sort((a,b)=>Math.abs(a.rating-st.rating)-Math.abs(b.rating-st.rating));
        for(const o of c){if(!s.on)break;const id=await pairUp(g,o.uid,mine).catch(()=>null);if(id&&s.on){s.on=false;clearInterval(s.t);s.un();cb(id);return}}if(s.on)await updateDoc(mine,{seen:serverTimestamp()}).catch(()=>{})}catch(e){onErr(e)}finally{s.busy=false}};s.t=setInterval(tick,6000);tick()})().catch(onErr)}
async function pairUp(g,uid,mine){const ref=doc(collection(db,'rooms')),oq=SD(g,'queue',uid);await runTransaction(db,async t=>{const[a,b,pa,pb,sa,sb]=[await t.get(mine),await t.get(oq),await t.get(D('profiles',me.uid)),await t.get(D('profiles',uid)),await t.get(SD(g,'stats',me.uid)),await t.get(SD(g,'stats',uid))];if(!a.exists()||a.data().room||!b.exists()||b.data().room||!pb.exists()||!sb.exists())throw fail('');const w=Math.random()<.5,o=x=>w?[x[1],x[0]]:x;
    t.set(ref,room(g,o([me.uid,uid]),o([pa.data(),pb.data()]),o([sa.data().rating,sb.data().rating]),{kind:'random',rated:true}));t.update(oq,{room:ref.id});t.delete(mine)});return ref.id}
export function stopSeek(){if(!seek)return;const s=seek;seek=null;if(!s.on)return;s.on=false;clearInterval(s.t);s.un?.();deleteDoc(SD(s.g,'queue',me.uid)).catch(()=>{})}
export const flagDraw=(id,i)=>updateDoc(D('rooms',id),{['d'+i]:true});
export async function finish(id,winner,reason){await runTransaction(db,async t=>{const ref=D('rooms',id),g=(await t.get(ref)).data();if(!g||g.status!=='playing')return;if(g.rated){const ps=[await t.get(SD(g.game,'stats',g.players[0])),await t.get(SD(g.game,'stats',g.players[1]))],d=winner===0?delta(g.ratings[0],g.ratings[1]):delta(g.ratings[1],g.ratings[0]);
      ps.forEach((s,i)=>{const o=s.data(),r=winner===-1?o.rating:winner===i?o.rating+d:o.rating-d;t.update(s.ref,{rating:r,peak:Math.max(o.peak,r),wins:o.wins+(winner===i?1:0),losses:o.losses+(winner===1-i?1:0),draws:o.draws+(winner===-1?1:0),lastGame:id})})}t.update(ref,{status:'done',winner,reason})})}
// ---- 通信路: Firestoreの伝言で合図を送り、動きの速い種目は端末どうしを直接つなぐ
export class Link{
  constructor(r,rt,cb){this.id=r.id;this.seat=r.players.indexOf(me.uid);this.rt=rt;this.cb=cb;this.q=[];this.n=0;this.col=collection(db,'rooms',r.id,'msg');this.seen=new Set();this.next=0;this.buf={};
    this.hb=setInterval(()=>updateDoc(D('rooms',this.id),{['h'+this.seat]:serverTimestamp()}).catch(()=>{}),12000);
    this.un=onSnapshot(query(this.col,where('from','==',1-this.seat),where('users','array-contains',me.uid)),s=>s.docChanges().forEach(c=>{if(c.type!=='added')return;const m=c.doc.data();this.buf[m.n]=JSON.parse(m.d);while(this.next in this.buf){const x=this.buf[this.next];delete this.buf[this.next++];this.recv(x)}}),e=>cb.error?.(e));
    this.players=r.players;if(rt)this.rtc();else setTimeout(()=>cb.open?.(),0)}
  store(m){return addDoc(this.col,{from:this.seat,users:this.players,n:this.n++,d:JSON.stringify(m),at:serverTimestamp()}).catch(e=>this.cb.error?.(e))}
  async recv(m){if(m.sig){try{await this.sig(m)}catch(e){console.warn(e)}return}this.emit(m)}
  emit(m){if(this.h)this.h(m);else this.q.push(m)}
  on(h){this.h=h;const q=this.q;this.q=[];q.forEach(h)}
  send(m){if(this.rt){if(this.ch?.readyState==='open')this.ch.send(JSON.stringify(m))}else this.store(m)}
  fast(m){if(this.fc?.readyState==='open'&&this.fc.bufferedAmount<4096)this.fc.send(JSON.stringify(m))}
  rtc(){const pc=this.pc=new RTCPeerConnection({iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},{urls:'stun:stun.cloudflare.com:3478'}]});const up=()=>{if(this.ch?.readyState==='open'&&this.fc?.readyState==='open'&&!this.op){this.op=1;clearTimeout(this.to);this.cb.open?.()}};
    const hook=c=>{c.onopen=up;c.onmessage=e=>this.emit(JSON.parse(e.data));if(c.label==='r')this.ch=c;else this.fc=c;up()};
    if(this.seat===0){hook(pc.createDataChannel('r'));hook(pc.createDataChannel('u',{ordered:false,maxRetransmits:0}))}else pc.ondatachannel=e=>hook(e.channel);
    // 候補をまとめて送り、伝言の回数を減らす
    const full=()=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const t=setTimeout(r,2500);pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}}});this.full=full;
    pc.onconnectionstatechange=()=>{if(['failed','closed'].includes(pc.connectionState)&&!this.dead)this.cb.lost?.()};this.to=setTimeout(()=>{if(!this.op)this.cb.fail?.()},22000);
    if(this.seat===0)(async()=>{await pc.setLocalDescription(await pc.createOffer());await full();this.store({sig:'o',s:pc.localDescription.sdp})})()}
  async sig(m){const pc=this.pc;if(m.sig==='o'){await pc.setRemoteDescription({type:'offer',sdp:m.s});await pc.setLocalDescription(await pc.createAnswer());await this.full();this.store({sig:'a',s:pc.localDescription.sdp})}else await pc.setRemoteDescription({type:'answer',sdp:m.s})}
  close(){this.dead=true;clearInterval(this.hb);clearTimeout(this.to);this.un?.();try{this.pc?.close()}catch{}}
}
