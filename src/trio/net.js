// Firebase。会員・フレンド・アイコンは将棋「次の一手」と共通、レートと対局はゲームごと(arena/{ゲーム}/...)
import {initializeApp} from 'firebase/app';
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,sendPasswordResetEmail,deleteUser,reauthenticateWithCredential,EmailAuthProvider} from 'firebase/auth';
import {getFirestore,doc,collection,getDoc,setDoc,updateDoc,deleteDoc,getDocs,query,where,orderBy,limit,onSnapshot,runTransaction,writeBatch,serverTimestamp,getCountFromServer} from 'firebase/firestore';
import {FB} from './config.js';
let auth,db,me=null;const GA=globalThis.GAME.U.id,ALL=['reversi','chess','go'];
const AD=(c,i)=>doc(db,'arena',GA,c,i),AC=c=>collection(db,'arena',GA,c),ZERO={rating:1500,peak:1500,wins:0,losses:0,draws:0,lastGame:''};
export const delta=(w,l)=>{const d=Math.floor(16.0+(l-w)*0.04);return d<1?1:d>31?31:d};
const D=(c,i)=>doc(db,c,i),pairOf=(a,b)=>a<b?a+'_'+b:b+'_'+a;
const ERR={'auth/email-already-in-use':'このメールアドレスはすでに登録されています','auth/invalid-email':'メールアドレスの形が正しくありません','auth/weak-password':'パスワードは6文字以上にしてください','auth/invalid-credential':'メールアドレスかパスワードが違います。「表示」を押して、入力した文字を確かめてください','auth/user-not-found':'メールアドレスかパスワードが違います。「表示」を押して、入力した文字を確かめてください','auth/wrong-password':'メールアドレスかパスワードが違います。「表示」を押して、入力した文字を確かめてください','auth/too-many-requests':'まちがいが続いたため、一時的に止まっています。下の「パスワードを忘れたとき」から決め直すと、すぐに入れます。しばらく待っても戻ります','auth/network-request-failed':'通信できませんでした。接続を確認してください','permission-denied':'この操作はできませんでした','unavailable':'通信できませんでした。接続を確認してください','resource-exhausted':'本日の利用上限に達しました。明日またお試しください','auth/password-does-not-meet-requirements':'パスワードをもう少し複雑にしてください'};
export const msg=e=>ERR[e?.code]||e?.jp||'うまくいきませんでした。もう一度お試しください';
const fail=t=>{const e=new Error(t);e.jp=t;return e};
let registering=false,tell=()=>{};
// 全角の＠や英数字、空白が混ざっていても読めるようにする
const mail=e=>{e=e.normalize('NFKC').replace(/\s/g,'');if(!e.includes('@'))throw fail('ユーザー名ではなく、登録したときのメールアドレスを入れてください');return e};
const wait=t=>new Promise(r=>setTimeout(r,t));
async function enter(u){for(let i=0;;i++){try{return await load(u)}catch(e){if(i>1||e?.code==='permission-denied')throw e;await wait(1200*(i+1))}}}
export function init(onUser){
  tell=onUser;
  const app=initializeApp(FB);auth=getAuth(app);db=getFirestore(app);
  onAuthStateChanged(auth,async u=>{if(registering)return;if(!u){me=null;onUser(null);return}try{onUser(await enter(u))}catch(e){onUser(null,e)}});
}
async function load(u){
  const [a,p]=await Promise.all([getDoc(D('users',u.uid)),getDoc(D('profiles',u.uid))]);
  if(!p.exists()||!a.exists()){me={uid:u.uid,email:u.email,incomplete:true};return me}
  let st={data:()=>ZERO};if(GA!=='hub')try{st=await getDoc(AD('stats',u.uid));if(!st.exists()){await setDoc(AD('stats',u.uid),ZERO);st=await getDoc(AD('stats',u.uid))}}catch(e){if(e?.code!=='permission-denied')throw e;st={data:()=>ZERO}}
  me={uid:u.uid,email:u.email,settings:a.data()['settings_'+GA]||{},activeGame:a.data()['active_'+GA]||'',...p.data(),...st.data()};
  updateDoc(D('users',u.uid),{lastLoginAt:serverTimestamp()}).catch(()=>{});
  return me;
}
export const user=()=>me;
export function checkName(n){n=n.trim();if([...n].length<2||n.length>12)return 'ユーザー名は2〜12文字にしてください';if(/[\s\/\\.#$\[\]@<>"'`]|__/.test(n))return 'ユーザー名に使えない文字が入っています';return ''}
async function createDocs(u,name,icon,settings,img){
  const key=name.toLowerCase(),b=writeBatch(db);
  b.set(D('usernames',key),{uid:u.uid});
  b.set(D('profiles',u.uid),{username:name,key,icon,rating:1500,peak:1500,wins:0,losses:0,draws:0,lastGame:'',lastSeen:serverTimestamp(),createdAt:serverTimestamp()});
  if(icon==='custom')b.set(D('avatars',u.uid),{data:img,at:serverTimestamp()});
  b.set(D('users',u.uid),{username:name,icon,email:u.email,settings:{},['settings_'+GA]:settings,activeGame:'',createdAt:serverTimestamp(),lastLoginAt:serverTimestamp()});
  await b.commit();
}
export async function register(name,icon,email,pw,settings,img){
  name=name.normalize("NFKC").trim();const bad=checkName(name);if(bad)throw fail(bad);email=mail(email);pw=pw.trim();
  // 登録済みの人が会員登録の画面から入れたときは、パスワードが合えばそのままログインする
  const again=async t=>{try{return await enter((await signInWithEmailAndPassword(auth,email,pw)).user)}catch(e){if(!['auth/invalid-credential','auth/wrong-password','auth/user-not-found'].includes(e?.code))throw e;throw fail(t)}};
  registering=true;
  try{
    if((await getDoc(D('usernames',name.toLowerCase()))).exists())return await again('このユーザー名はすでに使われています。前に登録した方は、上の「ログイン」から入ってください');
    let c;try{c=await createUserWithEmailAndPassword(auth,email,pw)}catch(e){if(e?.code!=='auth/email-already-in-use')throw e;return await again('このメールアドレスはLapBitアカウントに登録済みです(対応作品で共通です)。上の「ログイン」を押し、最初に登録したときのパスワードで入ってください。分からないときは、そこで決め直せます')}
    try{await createDocs(c.user,name,icon,settings,img)}catch(e){await deleteUser(c.user).catch(()=>{});throw e}
    return await enter(c.user)}finally{registering=false}
}
export async function completeProfile(name,icon,settings,img){name=name.normalize("NFKC").trim();const bad=checkName(name);if(bad)throw fail(bad);if((await getDoc(D('usernames',name.toLowerCase()))).exists())throw fail('このユーザー名はすでに使われています');await createDocs(auth.currentUser,name,icon,settings,img);return load(auth.currentUser)}
// 名前とアイコンの変更(それぞれ30日に1回。サーバーのルールでも同じ制限をかけている)
export const DAYS=30;
export const nextChange=(p,k)=>{const t=p[k]?.toMillis?.();return t&&t+DAYS*864e5>Date.now()?new Date(t+DAYS*864e5):null};
export async function rename(name){
  name=name.normalize('NFKC').trim();const bad=checkName(name);if(bad)throw fail(bad);if(name===me.username)throw fail('今と同じ名前です');
  const key=name.toLowerCase();if(key!==me.key&&(await getDoc(D('usernames',key))).exists())throw fail('このユーザー名はすでに使われています');
  const b=writeBatch(db);b.update(D('profiles',me.uid),{username:name,key,nameAt:serverTimestamp()});b.update(D('users',me.uid),{username:name,updatedAt:serverTimestamp()});
  if(key!==me.key){b.set(D('usernames',key),{uid:me.uid});b.delete(D('usernames',me.key))}
  await b.commit();Object.assign(me,await profile(me.uid));
}
export async function avatar(uid){const d=await getDoc(D('avatars',uid));return d.exists()?d.data().data:''}
export async function setIcon(icon,img){
  const b=writeBatch(db);if(icon==='custom')b.set(D('avatars',me.uid),{data:img,at:serverTimestamp()});else if(me.icon==='custom')b.delete(D('avatars',me.uid));b.update(D('profiles',me.uid),{icon,iconAt:serverTimestamp()});b.update(D('users',me.uid),{icon,updatedAt:serverTimestamp()});await b.commit();Object.assign(me,await profile(me.uid));
}
export async function login(email,pw){const was=auth.currentUser?.uid,m=mail(email),c=await signInWithEmailAndPassword(auth,m,pw).catch(e=>{if(e?.code==='auth/invalid-credential'&&pw!==pw.trim())return signInWithEmailAndPassword(auth,m,pw.trim());throw e});if(was===c.user.uid)tell(await enter(c.user))}
export const logout=()=>signOut(auth);
export const resetPw=async email=>sendPasswordResetEmail(auth,mail(email));
export const saveSettings=s=>me&&!me.incomplete?updateDoc(D('users',me.uid),{['settings_'+GA]:s,updatedAt:serverTimestamp()}):null;
export const ping=()=>me&&!me.incomplete?updateDoc(D('profiles',me.uid),{lastSeen:serverTimestamp()}).catch(()=>{}):null;
export async function removeAccount(pw){
  const u=auth.currentUser;await reauthenticateWithCredential(u,EmailAuthProvider.credential(u.email,pw));
  const fs=await getDocs(query(collection(db,'friends'),where('users','array-contains',u.uid)));
  const b=writeBatch(db);fs.forEach(f=>b.delete(f.ref));if(me.key)b.delete(D('usernames',me.key));b.delete(D('profiles',u.uid));if(me.icon==='custom')b.delete(D('avatars',u.uid));b.delete(D('users',u.uid));const ar=writeBatch(db);ALL.forEach(g=>{ar.delete(doc(db,'arena',g,'stats',u.uid));ar.delete(doc(db,'arena',g,'queue',u.uid))});await ar.commit().catch(()=>{});b.delete(D('queue',u.uid));await b.commit();await deleteUser(u);
}
export async function profile(uid){const [p,st]=await Promise.all([getDoc(D('profiles',uid)),getDoc(AD('stats',uid)).catch(()=>({exists:()=>false}))]);return p.exists()?{uid,...p.data(),...(st.exists()?st.data():ZERO)}:{uid,username:'退会した人',icon:'',rating:0,gone:true}}
// ---- フレンド
export async function findUser(name){const k=await getDoc(D('usernames',name.normalize("NFKC").trim().toLowerCase()||'_'));return k.exists()?profile(k.data().uid):null}
export function watchFriends(cb){return onSnapshot(query(collection(db,'friends'),where('users','array-contains',me.uid)),s=>cb(s.docs.map(d=>{const v=d.data();return {id:d.id,status:v.status,mine:v.from===me.uid,uid:v.users.find(u=>u!==me.uid)}})),()=>cb([]))}
export const addFriend=uid=>setDoc(D('friends',pairOf(me.uid,uid)),{users:[me.uid,uid].sort((a,b)=>a<b?-1:1),from:me.uid,status:'pending',createdAt:serverTimestamp()});
export const acceptFriend=id=>updateDoc(D('friends',id),{status:'accepted'});
export const removeFriend=id=>deleteDoc(D('friends',id));
// ---- ランキング
export async function ranking(kind){
  const q=await getDocs(query(AC('stats'),orderBy(kind,'desc'),limit(30)));const list=(await Promise.all(q.docs.map(async d=>{const p=await getDoc(D('profiles',d.id));return p.exists()?{uid:d.id,...p.data(),...d.data()}:null}))).filter(Boolean);let rank=0;
  if(me&&!me.incomplete){Object.assign(me,await profile(me.uid));const c=await getCountFromServer(query(AC('stats'),where(kind,'>',me[kind])));rank=c.data().count+1}
  return {list,rank};
}
// ---- 対局
const conv=d=>({id:d.id,pending:d.metadata.hasPendingWrites,...d.data()});
// 一覧ページ用: 4つのゲームの申し込みと成績
export function hubInvites(cb){const L={},u=['shogi',...ALL].map(g=>onSnapshot(query(g==='shogi'?collection(db,'games'):collection(db,'arena',g,'games'),where('players','array-contains',me.uid),where('status','==','invited')),s=>{L[g]=s.docs.map(d=>({id:d.id,...d.data()})).filter(x=>x.host!==me.uid);cb({...L})},()=>{}));return ()=>u.forEach(f=>f())}
export async function hubStats(){const [p,...a]=await Promise.all([getDoc(D('profiles',me.uid)),...ALL.map(g=>getDoc(doc(db,'arena',g,'stats',me.uid)))]),R={shogi:p.data()||ZERO};ALL.forEach((g,i)=>R[g]=a[i].exists()?a[i].data():ZERO);return R}
export const watchGame=(id,cb)=>onSnapshot(AD('games',id),d=>cb(d.exists()?conv(d):null),()=>cb(null));
const newGame=(players,profs,o)=>({players,names:profs.map(p=>p.username),ratings:profs.map(p=>p.rating),moves:[],turn:0,winner:-2,reason:'',drawB:false,drawW:false,host:me.uid,pair:'',lastMoveAt:serverTimestamp(),createdAt:serverTimestamp(),...o});
export async function invite(uid,per,side,opt=''){
  const [a,b]=await Promise.all([profile(me.uid),profile(uid)]);if(side==='rand')side=Math.random()<.5?'b':'w';
  const w=side==='w',ref=doc(AC('games'));
  await setDoc(ref,newGame(w?[uid,me.uid]:[me.uid,uid],w?[b,a]:[a,b],{kind:'friend',rated:false,opt,per,status:'invited',pair:pairOf(me.uid,uid)}));return ref.id;
}
export function watchInvites(cb){return onSnapshot(query(AC('games'),where('players','array-contains',me.uid),where('status','==','invited')),s=>cb(s.docs.map(conv).filter(g=>g.host!==me.uid)),()=>cb([]))}
export const acceptInvite=id=>updateDoc(AD('games',id),{status:'playing',lastMoveAt:serverTimestamp()});
export const dropInvite=id=>deleteDoc(AD('games',id));
export const setActive=id=>me&&updateDoc(D('users',me.uid),{['active_'+GA]:id}).catch(()=>{});
// レート戦の相手探し
let seek=null;
export function startSeek(cb,onErr){
  stopSeek();const s=seek={on:true};const mine=AD('queue',me.uid);
  (async()=>{
    await deleteDoc(mine);const p=await profile(me.uid);if(!s.on)return;
    await setDoc(mine,{uid:me.uid,gameId:'',seen:serverTimestamp(),rating:p.rating});
    if(!s.on){deleteDoc(mine).catch(()=>{});return}
    s.un=onSnapshot(mine,d=>{const g=d.data()?.gameId;if(g&&s.on){s.on=false;clearInterval(s.t);s.un();deleteDoc(mine).catch(()=>{});cb(g)}},onErr);
    const tick=async()=>{
      if(!s.on||s.busy)return;s.busy=true;
      try{
        const q=await getDocs(query(AC('queue'),orderBy('seen','desc'),limit(12)));const newest=q.docs.reduce((a,d)=>Math.max(a,d.data().seen?.toMillis()||0),0);
        const c=q.docs.map(d=>d.data()).filter(d=>d.uid!==me.uid&&!d.gameId&&d.seen&&newest-d.seen.toMillis()<35000).sort((a,b)=>Math.abs(a.rating-p.rating)-Math.abs(b.rating-p.rating));
        for(const o of c){if(!s.on)break;const id=await pairUp(o.uid,mine).catch(()=>null);if(id&&s.on){s.on=false;clearInterval(s.t);s.un();cb(id);return}}
        if(s.on)await updateDoc(mine,{seen:serverTimestamp()}).catch(()=>{});
      }catch(e){onErr(e)}finally{s.busy=false}
    };
    s.t=setInterval(tick,7000);tick();
  })().catch(onErr);
}
async function pairUp(uid,mine){
  const ref=doc(AC('games')),oq=AD('queue',uid);
  await runTransaction(db,async t=>{
    const [a,b,pa,pb]=[await t.get(mine),await t.get(oq),await profile(me.uid),await profile(uid)];
    if(!a.exists()||a.data().gameId||!b.exists()||b.data().gameId||pb.gone)throw fail('');
    const w=Math.random()<.5;
    t.set(ref,newGame(w?[uid,me.uid]:[me.uid,uid],w?[pb,pa]:[pa,pb],{kind:'random',rated:true,opt:globalThis.GAME.U.ratedOpt||'',per:60,status:'playing'}));
    t.update(oq,{gameId:ref.id});t.delete(mine);
  });
  return ref.id;
}
export function stopSeek(){if(!seek)return;const s=seek;seek=null;if(!s.on)return;s.on=false;clearInterval(s.t);s.un?.();deleteDoc(AD('queue',me.uid)).catch(()=>{})}
export const sendMove=(g,usi)=>updateDoc(AD('games',g.id),{moves:[...g.moves,usi],turn:1-g.turn,drawB:false,drawW:false,lastMoveAt:serverTimestamp()});
export const flagDraw=(g,i)=>updateDoc(AD('games',g.id),i?{drawW:true}:{drawB:true});
export async function finish(id,winner,reason){
  await runTransaction(db,async t=>{
    const ref=AD('games',id),g=(await t.get(ref)).data();if(!g||g.status!=='playing')return;
    if(g.rated){const ps=[await t.get(AD('stats',g.players[0])),await t.get(AD('stats',g.players[1]))];
      const d=winner===0?delta(g.ratings[0],g.ratings[1]):delta(g.ratings[1],g.ratings[0]);
      ps.forEach((s,i)=>{const o=s.data(),r=winner===-1?o.rating:winner===i?o.rating+d:o.rating-d;
        t.update(s.ref,{rating:r,peak:Math.max(o.peak,r),wins:o.wins+(winner===i?1:0),losses:o.losses+(winner===1-i?1:0),draws:o.draws+(winner===-1?1:0),lastGame:id})})}
    t.update(ref,{status:'done',winner,reason});
  });
}
