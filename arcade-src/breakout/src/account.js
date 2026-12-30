// LapBitアカウント(将棋「次の一手」などと共通のFirebase)。記録は users/{uid}.arcade と arcade/{ゲーム}/s/{uid}
import {initializeApp} from 'firebase/app';
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,sendPasswordResetEmail,deleteUser} from 'firebase/auth';
import {getFirestore,doc,collection,getDoc,setDoc,updateDoc,getDocs,query,where,orderBy,limit,writeBatch,serverTimestamp,getCountFromServer} from 'firebase/firestore';
const FB={apiKey:'AIzaSyAVB0wX4QA1wd5OUEU4baz8Rwlqjy1fS-A',authDomain:'next-move-shogi.firebaseapp.com',projectId:'next-move-shogi',storageBucket:'next-move-shogi.firebasestorage.app',messagingSenderId:'138211408600',appId:'1:138211408600:web:bf11685187911d3447f5ad'};
const app=initializeApp(FB),auth=getAuth(app),db=getFirestore(app),D=(c,i)=>doc(db,c,i);
const ERR={'auth/email-already-in-use':'このメールアドレスはすでに登録されています','auth/invalid-email':'メールアドレスの形が正しくありません','auth/weak-password':'パスワードは6文字以上にしてください','auth/invalid-credential':'メールアドレスかパスワードが違います','auth/too-many-requests':'しばらく待ってからもう一度どうぞ','auth/network-request-failed':'通信できませんでした','unavailable':'通信できませんでした','resource-exhausted':'本日の利用上限に達しました','auth/password-does-not-meet-requirements':'パスワードをもう少し複雑にしてください'};
export const msg=e=>e?.jp||ERR[e?.code]||'うまくいきませんでした。もう一度お試しください';
const fail=t=>Object.assign(new Error(t),{jp:t});
let me=null,registering=false,subs=[];
const ready=new Promise(res=>onAuthStateChanged(auth,async u=>{if(registering)return;try{me=u?await load(u):null}catch{me=null}res();subs.forEach(f=>f(me))}));
async function load(u){const[a,p]=await Promise.all([getDoc(D('users',u.uid)),getDoc(D('profiles',u.uid))]);
  if(!a.exists()||!p.exists())return{uid:u.uid,email:u.email,incomplete:true,arcade:{}};
  return{uid:u.uid,email:u.email,username:p.data().username,arcade:a.data().arcade||{},save:a.data().arcadeSave||{}}}
export async function user(){await ready;return me}
export const onUser=f=>subs.push(f);
export function checkName(n){if([...n].length<2||[...n].length>12)return'ユーザー名は2〜12文字にしてください';if(/[\s\/\\.#$\[\]@<>"'`]|__/.test(n))return'ユーザー名に使えない文字が入っています';return''}
async function createDocs(u,name){const key=name.toLowerCase(),b=writeBatch(db),icon='p1';b.set(D('usernames',key),{uid:u.uid});
  b.set(D('profiles',u.uid),{username:name,key,icon,rating:1500,peak:1500,wins:0,losses:0,draws:0,lastGame:'',lastSeen:serverTimestamp(),createdAt:serverTimestamp()});
  b.set(D('users',u.uid),{username:name,icon,email:u.email,settings:{},activeGame:'',createdAt:serverTimestamp(),lastLoginAt:serverTimestamp()});await b.commit()}
const taken=async n=>{if((await getDoc(D('usernames',n.toLowerCase()))).exists())throw fail('このユーザー名はすでに使われています')};
export async function register(name,email,pw){name=name.normalize('NFKC').trim();const bad=checkName(name);if(bad)throw fail(bad);await taken(name);registering=true;
  try{const c=await createUserWithEmailAndPassword(auth,email.trim(),pw);try{await createDocs(c.user,name)}catch(e){await deleteUser(c.user).catch(()=>{});throw e}me=await load(c.user);subs.forEach(f=>f(me))}finally{registering=false}}
export async function completeProfile(name){name=name.normalize('NFKC').trim();const bad=checkName(name);if(bad)throw fail(bad);await taken(name);await createDocs(auth.currentUser,name);me=await load(auth.currentUser);subs.forEach(f=>f(me))}
export const login=async(e,p)=>{const c=await signInWithEmailAndPassword(auth,e.trim(),p);me=await load(c.user);subs.forEach(f=>f(me))};
export const logout=()=>signOut(auth),resetPw=e=>sendPasswordResetEmail(auth,e.trim());
export async function record(game,best,save){await ready;if(!me||me.incomplete)return;
  const up={};if(best>(me.arcade[game]||0)){up['arcade.'+game]=best;me.arcade[game]=best}if(save){up['arcadeSave.'+game]=save;me.save[game]=save}
  if(Object.keys(up).length)await updateDoc(D('users',me.uid),up).catch(()=>{});
  const b=me.arcade[game]||0;if(b>0){const r=doc(db,'arcade',game,'s',me.uid);try{const s=await getDoc(r);if(!s.exists()||s.data().best<b)await setDoc(r,{best:b,at:serverTimestamp()})}catch{}}}
export async function ranking(game){await ready;const c=collection(db,'arcade',game,'s');const s=await getDocs(query(c,orderBy('best','desc'),limit(30)));
  const list=(await Promise.all(s.docs.map(async d=>{const p=await getDoc(D('profiles',d.id));return p.exists()?{uid:d.id,name:p.data().username,best:d.data().best}:null}))).filter(Boolean);
  let rank=0;const b=me?.arcade?.[game];if(b)rank=(await getCountFromServer(query(c,where('best','>',b)))).data().count+1;return{list,rank,me:me?.uid}}
