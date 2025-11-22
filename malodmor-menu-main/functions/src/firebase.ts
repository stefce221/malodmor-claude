// functions/src/firebase.ts

import * as admin from "firebase-admin";
import { setGlobalOptions } from "firebase-functions/v2";

// Initialize Firebase ONCE, at the top of this file.
admin.initializeApp();

setGlobalOptions({ region: "europe-west1" });

// Export the initialized services for the rest of our app to use.
export const db = admin.firestore();
export const storage = admin.storage(); // This exports the main storage service

export const formatDoc = <T>(doc: admin.firestore.DocumentSnapshot): T => {
  return { id: doc.id, ...doc.data() } as T;
};
