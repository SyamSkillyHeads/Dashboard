// Firebase Configuration
export const firebaseConfig = {
  apiKey: "AIzaSyAOVxfQJmF6bdNiSDNMhDHzB6RyCf_K2cA",
  authDomain: "examplify-nam30.firebaseapp.com",
  projectId: "examplify-nam30",
  storageBucket: "examplify-nam30.firebasestorage.app",
  messagingSenderId: "841146582368",
  appId: "1:841146582368:web:b588cb57a2da79b5f64a05"
};

// Environment detection
export const isDevelopment = process.env.NODE_ENV === "development";

// Check if Firebase emulators are running
export async function useEmulators(): Promise<boolean> {
  // Disabled emulator check to prevent connection errors
  // Since you're using production Firebase, emulators are not needed
  return false;
}
