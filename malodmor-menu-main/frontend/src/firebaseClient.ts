import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import {
  getStorage,
  ref as storageRef,
  connectStorageEmulator,
} from "firebase/storage";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";

// 1. Build the Firebase config object from environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: "G-BRRYHSK9LT",
};

// 2. Validate that all variables were loaded
for (const key in firebaseConfig) {
  if (!firebaseConfig[key as keyof typeof firebaseConfig]) {
    throw new Error(
      `Firebase config error: Missing environment variable VITE_FIREBASE_${key.toUpperCase()}`
    );
  }
}

// 3. Initialize Firebase App and Services

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// 4. Connect to emulators if in development mode
if (import.meta.env.DEV) {
  console.log("Development mode: Connecting to local emulators.");
  connectFirestoreEmulator(db, "localhost", 8081);
  connectStorageEmulator(storage, "localhost", 9199);
}

const imageUploadBucketName = import.meta.env.VITE_IMAGE_UPLOAD_BUCKET_NAME;
export const imageUploadBucketRef = storageRef(
  storage,
  `gs://${imageUploadBucketName}`
);

export { auth, storage, db };
