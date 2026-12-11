const env = import.meta.env;

/** Firebase 웹 앱 설정(.env.local / Vercel 환경 변수) */
export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: env.VITE_FIREBASE_APP_ID as string | undefined,
};

/** 설정이 있으면 true. 없으면 로그인 없이 기기 저장만 한다. */
export const firebaseReady = !!(firebaseConfig.apiKey && firebaseConfig.projectId);
