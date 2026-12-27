// Firebase。会員・フレンド・アイコンは将棋「次の一手」などと共通、記録は giri と giriday
import {initializeApp} from 'firebase/app';
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,sendPasswordResetEmail,deleteUser,reauthenticateWithCredential,EmailAuthProvider,connectAuthEmulator} from 'firebase/auth';
import {getFirestore,doc,collection,getDoc,setDoc,updateDoc,deleteDoc,getDocs,query,where,orderBy,limit,onSnapshot,writeBatch,serverTimestamp,getCountFromServer,connectFirestoreEmulator} from 'firebase/firestore';
import {FB} from './config.js';
let auth,db,me=null;export const GAMES=['billiards','golf','hockey','pong'];const SK='settings_giri';
export const ZERO={best:0,plays:0,kami:0};
const D=(c,i)=>doc(db,c,i),SD=(g,c,i)=>doc(db,'sports',g,c,i),SC=(g,c)=>collection(db,'sports',g,c),pairOf=(a,b)=>a<b?a+'_'+b:b+'_'+a;
const ERR={'auth/email-already-in-use':'このメールアドレスはすでに登録されています','auth/invalid-email':'メールアドレスの形が正しくありません','auth/weak-password':'パスワードは6文字以上にしてください','auth/invalid-credential':'メールアドレスかパスワードが違います','auth/user-not-found':'メールアドレスかパスワードが違います','auth/wrong-password':'メールアドレスかパスワードが違います','auth/too-many-requests':'試行回数が多すぎます。しばらく待ってからもう一度どうぞ','auth/network-request-failed':'通信できませんでした。接続を確認してください','permission-denied':'この操作はできませんでした','unavailable':'通信できませんでした。接続を確認してください','resource-exhausted':'本日の利用上限に達しました。明日またお試しください','auth/password-does-not-meet-requirements':'パスワードをもう少し複雑にしてください'};
export const msg=e=>ERR[e?.code]||e?.jp||'うまくいきませんでした。もう一度お試しください';
const fail=t=>{const e=new Error(t);e.jp=t;return e};let registering=false;
export function init(onUser){const em=location.hostname==='localhost'&&new URLSearchParams(location.search).has('emu')||sessionStorage.emu;const app=initializeApp(em?{...FB,projectId:'demo-nice'}:FB);auth=getAuth(app);db=getFirestore(app);
  if(em){sessionStorage.emu=1;connectAuthEmulator(auth,'http://localhost:9099',{disableWarnings:true});connectFirestoreEmulator(db,'localhost',8080)}
  onAuthStateChanged(auth,async u=>{if(registering)return;if(!u){me=null;onUser(null);return}try{onUser(await load(u))}catch(e){onUser(null,e)}})}
async function load(u){const[a,p]=await Promise.all([getDoc(D('users',u.uid)),getDoc(D('profiles',u.uid))]);if(!p.exists()||!a.exists()){me={uid:u.uid,email:u.email,incomplete:true};return me}
  me={uid:u.uid,email:u.email,settings:a.data()[SK]||{},...pub(p.data())};me.st=await stat(u.uid);updateDoc(D('users',u.uid),{lastLoginAt:serverTimestamp()}).catch(()=>{});return me}
const pub=({username,key,icon,nameAt,iconAt,lastSeen})=>({username,key,icon,nameAt,iconAt,lastSeen});
export async function stat(uid){const s=await getDoc(D('giri',uid)).catch(()=>null);return{...ZERO,...(s?.exists()?s.data():{})}}
export const user=()=>me;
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
  await deleteDoc(D('giri',u.uid)).catch(()=>{});const s=writeBatch(db);GAMES.forEach(g=>{s.delete(SD(g,'stats',u.uid));s.delete(SD(g,'queue',u.uid))});await s.commit().catch(()=>{});const ar=writeBatch(db);['reversi','chess','go'].forEach(g=>{ar.delete(doc(db,'arena',g,'stats',u.uid));ar.delete(doc(db,'arena',g,'queue',u.uid))});await ar.commit().catch(()=>{});
  const b=writeBatch(db);fs.forEach(f=>b.delete(f.ref));if(me.key)b.delete(D('usernames',me.key));b.delete(D('profiles',u.uid));if(me.icon==='custom')b.delete(D('avatars',u.uid));b.delete(D('users',u.uid));b.delete(D('queue',u.uid));await b.commit();await deleteUser(u)}
export async function profile(uid){const p=await getDoc(D('profiles',uid));return p.exists()?{uid,...pub(p.data())}:{uid,username:'退会した人',icon:'',gone:true}}
// ---- フレンド
export async function findUser(name){const k=await getDoc(D('usernames',name.normalize('NFKC').trim().toLowerCase()||'_'));return k.exists()?profile(k.data().uid):null}
export const watchFriends=cb=>onSnapshot(query(collection(db,'friends'),where('users','array-contains',me.uid)),s=>cb(s.docs.map(d=>{const v=d.data();return{id:d.id,status:v.status,mine:v.from===me.uid,uid:v.users.find(u=>u!==me.uid)}})),()=>cb([]));
export const addFriend=uid=>setDoc(D('friends',pairOf(me.uid,uid)),{users:[me.uid,uid].sort((a,b)=>a<b?-1:1),from:me.uid,status:'pending',createdAt:serverTimestamp()}),acceptFriend=id=>updateDoc(D('friends',id),{status:'accepted'}),removeFriend=id=>deleteDoc(D('friends',id));
// ---- 記録とランキング
const DS=d=>collection(db,'giriday',d,'s');
const withProf=async docs=>(await Promise.all(docs.map(async d=>{const p=await getDoc(D('profiles',d.id));return p.exists()?{uid:d.id,...pub(p.data()),...d.data()}:null}))).filter(Boolean);
export async function save(score,kami){if(!me||me.incomplete)return null;const o=await stat(me.uid),n={best:Math.max(o.best,score),plays:o.plays+1,kami:Math.max(o.kami,kami),at:serverTimestamp()};await setDoc(D('giri',me.uid),n);me.st={best:n.best,plays:n.plays,kami:n.kami};return o}
export async function myDay(day){const s=await getDoc(doc(DS(day),me.uid));return s.exists()?s.data():null}
// 今日の10本は1日1回。始めるときに席を取り、終わったら点を書く
export const startDay=day=>setDoc(doc(DS(day),me.uid),{score:0,done:false,at:serverTimestamp()});
export const endDay=(day,score)=>updateDoc(doc(DS(day),me.uid),{score,done:true});
export async function ranking(kind,day){const k=kind==='day'?'score':kind,c=kind==='day'?DS(day):collection(db,'giri');const s=await getDocs(query(c,where(k,'>',0),orderBy(k,'desc'),limit(30)));const list=await withProf(s.docs);let mine=kind==='day'?await myDay(day):await stat(me.uid),rank=0;if(mine?.[k]){const n=await getCountFromServer(query(c,where(k,'>',mine[k])));rank=n.data().count+1}return{list,mine,rank}}
// 今の点のすぐ上にいる人
export async function rivals(){const s=await getDocs(query(collection(db,'giri'),where('best','>',0),orderBy('best','asc'),limit(60)));const l=s.docs.filter(d=>d.id!==me.uid),out=[];for(let i=0;i<l.length;i+=Math.max(1,Math.ceil(l.length/8)))out.push(l[i]);const last=l[l.length-1];if(last&&!out.includes(last))out.push(last);return withProf(out)}
