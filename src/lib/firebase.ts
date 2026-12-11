// Firebase 는 첫 화면을 그린 뒤 따로 불러온다(auth.ts 의 import('./firebase')). 첫 화면이 가볍게 뜬다.
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';
import { firebaseConfig } from './env';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
// 오프라인 지속성: 지하철 등에서 쌓인 쓰기가 연결되면 올라간다. 여러 탭이 같은 캐시를 쓴다.
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  ignoreUndefinedProperties: true,
});
export const google = new GoogleAuthProvider();
google.setCustomParameters({ prompt: 'select_account' });

export { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
export {
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
} from 'firebase/auth';
