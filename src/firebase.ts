import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBillBossDemoFirebaseApiKey1234567",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "billboss-app.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "billboss-app",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "billboss-app.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "281071627823",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:281071627823:web:billbossinvoicing"
};

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;

try {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
} catch (err) {
  console.warn("Firebase initial load note:", err);
}

export { app, db, auth };
