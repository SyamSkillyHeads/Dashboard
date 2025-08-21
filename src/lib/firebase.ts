import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";
import { firebaseConfig, isDevelopment, useEmulators } from "./firebase-config";

// Validate Firebase config
const requiredFields = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'];
const missingFields = requiredFields.filter(field => !firebaseConfig[field as keyof typeof firebaseConfig]);

if (missingFields.length > 0) {
  console.error('Missing Firebase configuration fields:', missingFields);
  // Don't throw error, just log it to prevent crashes
}

// Initialize Firebase with error handling
let app: any;
let db: any;
let auth: any;
let storage: any;

try {
  if (!getApps().length) {
    app = initializeApp(firebaseConfig);
    console.log('Firebase initialized successfully with project:', firebaseConfig.projectId);
  } else {
    app = getApp();
    console.log('Using existing Firebase app');
  }

  // Initialize services
  db = getFirestore(app);
  auth = getAuth(app);
  storage = getStorage(app);

  // Connect to emulators if they're running
  const initializeEmulators = async () => {
    if (isDevelopment) {
      try {
        const emulatorsRunning = await useEmulators();
        if (emulatorsRunning) {
          connectAuthEmulator(auth, 'http://localhost:9099');
          connectFirestoreEmulator(db, 'localhost', 8080);
          connectStorageEmulator(storage, 'localhost', 9199);
          console.log('✅ Connected to Firebase emulators');
          return true;
        }
      } catch (error) {
        console.log('ℹ️ Firebase emulators not running, using production Firebase');
      }
    }
    return false;
  };

  // Initialize emulators
  initializeEmulators().catch(console.error);

} catch (error) {
  console.error('Failed to initialize Firebase:', error);
  // Create fallback objects to prevent crashes
  app = null;
  db = null;
  auth = null;
  storage = null;
}

export { app, db, auth, storage };
