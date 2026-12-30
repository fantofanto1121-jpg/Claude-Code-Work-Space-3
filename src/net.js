// LapBitアカウント(将棋「次の一手」などと共通の Firebase)。記録は wordatlas と wordatlasday
import {initializeApp} from 'firebase/app';
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,sendPasswordResetEmail,deleteUser,connectAuthEmulator} from 'firebase/auth';
import {getFirestore,doc,collection,getDoc,setDoc,updateDoc,getDocs,query,where,orderBy,limit,writeBatch,serverTimestamp,getCountFromServer,connectFirestoreEmulator} from 'firebase/firestore';
import {FB} from './config.js';
let auth,db,me=null,registering=false;
const D=(...p)=>doc(db,...p),fail=t=>Object.assign(new Error(t),{jp:t});
const ERR={'auth/email-already-in-use':'このメールアドレスはすでに登録されています。ログインしてください','auth/invalid-email':'メールアドレスの形が正しくありません','auth/weak-password':'パスワードは6文字以上にしてください','auth/invalid-credential':'メールアドレスかパスワードが違います','auth/too-many-requests':'試行回数が多すぎます。しばらく待ってからもう一度どうぞ','auth/network-request-failed':'通信できませんでした。接続を確認してください','auth/password-does-not-meet-requirements':'パスワードをもう少し複雑にしてください','permission-denied':'ランキングはまだ準備中です','unavailable':'通信できませんでした。接続を確認してください','resource-exhausted':'本日の利用上限に達しました。明日またお試しください'};
export const msg=e=>ERR[e?.code]||e?.jp||'うまくいきませんでした。もう一度お試しください';
export const user=()=>me;
export function init(onUser){const em=location.hostname==='localhost'&&new URLSearchParams(location.search).has('emu');
  const app=initializeApp(em?{...FB,projectId:'demo-wa'}:FB,'kasane');auth=getAuth(app);db=getFirestore(app);
  if(em){connectAuthEmulator(auth,'http://localhost:9099',{disableWarnings:true});connectFirestoreEmulator(db,'localhost',8080)}
  onAuthStateChanged(auth,async u=>{if(registering)return;try{me=u?await load(u):null}catch{me=null}onUser(me)})}
async function load(u){const p=await getDoc(D('profiles',u.uid));if(!p.exists())return{uid:u.uid,email:u.email,incomplete:true};return{uid:u.uid,email:u.email,username:p.data().username}}
function cleanName(n){n=n.normalize('NFKC').trim();if([...n].length<2||n.length>12)throw fail('ユーザー名は2〜12文字にしてください');if(/[\s\/\\.#$\[\]@<>"'`]|__/.test(n))throw fail('ユーザー名に使えない文字が入っています');return n}
const taken=async n=>{if((await getDoc(D('usernames',n.toLowerCase()))).exists())throw fail('このユーザー名はすでに使われています')};
async function createDocs(u,name){const key=name.toLowerCase(),b=writeBatch(db);b.set(D('usernames',key),{uid:u.uid});
  b.set(D('profiles',u.uid),{username:name,key,icon:'hoshi',rating:1500,peak:1500,wins:0,losses:0,draws:0,lastGame:'',lastSeen:serverTimestamp(),createdAt:serverTimestamp()});
  b.set(D('users',u.uid),{username:name,icon:'hoshi',email:u.email,settings:{},activeGame:'',createdAt:serverTimestamp(),lastLoginAt:serverTimestamp()});await b.commit()}
export async function register(name,email,pw){name=cleanName(name);await taken(name);registering=true;
  try{const c=await createUserWithEmailAndPassword(auth,email.trim(),pw);try{await createDocs(c.user,name)}catch(e){await deleteUser(c.user).catch(()=>{});throw e}return me=await load(c.user)}finally{registering=false}}
export async function complete(name){name=cleanName(name);await taken(name);await createDocs(auth.currentUser,name);return me=await load(auth.currentUser)}
export const login=async(email,pw)=>me=await load((await signInWithEmailAndPassword(auth,email.trim(),pw)).user);
export const logout=async()=>{await signOut(auth);me=null},resetPw=e=>sendPasswordResetEmail(auth,e.trim());
// ---- 記録
// clear:クリアした面の数 stars:星の合計 st:面ごとの星(0〜3の文字を面の順に並べたもの)
const sum=s=>[...s].reduce((a,c)=>a+ +c,0),cnt=s=>[...s].filter(c=>c!=='0').length;
export const merge=(a,b)=>{let o='';for(let i=0;i<Math.max(a.length,b.length);i++)o+=Math.max(+a[i]||0,+b[i]||0);return o};
// 端末の記録と雲の記録を面ごとに良いほうでまとめて、結果を返す
export async function push(st){if(!me||me.incomplete)return null;const r=D('wordatlas',me.uid),s=await getDoc(r),old=s.exists()?s.data().st||'':'',n=merge(old,st);
  if(n!==old&&sum(n)>0)await setDoc(r,{st:n,clear:cnt(n),stars:sum(n),at:serverTimestamp()});return n}
export async function pushDay(day,sec){if(!me||me.incomplete||!sec)return;const r=D('wordatlasday',day,'s',me.uid),s=await getDoc(r);if(!s.exists()||s.data().score>sec)await setDoc(r,{score:sec,at:serverTimestamp()})}
export async function ranking(kind,day){const isDay=kind==='day',k=isDay?'score':'stars',c=isDay?collection(db,'wordatlasday',day,'s'):collection(db,'wordatlas');
  const s=await getDocs(query(c,where(k,'>',0),orderBy(k,isDay?'asc':'desc'),limit(30)));
  const list=(await Promise.all(s.docs.map(async d=>{const p=await getDoc(D('profiles',d.id));return p.exists()?{uid:d.id,name:p.data().username,score:d.data()[k]}:null}))).filter(Boolean);
  let mine=null;if(me&&!me.incomplete){const m=await getDoc(isDay?D('wordatlasday',day,'s',me.uid):D('wordatlas',me.uid)),v=m.exists()?m.data()[k]:0;
    if(v){const n=await getCountFromServer(query(c,where(k,isDay?'<':'>',v)));mine={rank:n.data().count+1,score:v}}}
  return{list,mine}}
