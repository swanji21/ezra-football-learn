import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, type Auth } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, type Firestore } from 'firebase/firestore';

const env = import.meta.env;
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

/** .env.local 에 Firebase 설정이 있으면 true. 없으면 로그인 없이 기기 저장만 한다. */
export const firebaseReady = !!(config.apiKey && config.projectId);

let auth: Auth | null = null;
let db: Firestore | null = null;
let google: GoogleAuthProvider | null = null;

if (firebaseReady) {
  const app = initializeApp(config);
  auth = getAuth(app);
  // 오프라인 지속성: 지하철 등에서 쌓인 쓰기가 연결되면 올라간다. 여러 탭이 같은 캐시를 쓴다.
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    ignoreUndefinedProperties: true,
  });
  google = new GoogleAuthProvider();
  google.setCustomParameters({ prompt: 'select_account' });
}

export { auth, db, google };
