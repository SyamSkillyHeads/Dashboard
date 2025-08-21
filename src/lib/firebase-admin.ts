
// Dynamic import for Firebase Admin to avoid Next.js module loading issues
let admin: any = null;
let adminApp: any = null;
let adminDb: any = null;
let adminAuth: any = null;

// Function to initialize Firebase Admin
async function initializeFirebaseAdmin() {
  try {
    console.log("🚀 Loading Firebase Admin SDK...");
    
    // Dynamic import
    const firebaseAdmin = await import('firebase-admin');
    admin = firebaseAdmin;
    
    console.log("✅ Firebase Admin SDK loaded successfully");
    
    // Check if any app is already initialized
    if (admin.apps.length > 0) {
      adminApp = admin.app();
      console.log("✅ Using existing Firebase Admin app");
    } else {
      // Create new app
      const serviceAccount = {
        type: "service_account",
        project_id: "examplify-nam30",
        private_key_id: "63b61db31401e6e2a571e08f74ce617855d94fcf",
        private_key: "-----BEGIN PRIVATE KEY-----\nMIIEvAIBADANBgkqhkiG9w0BAQEFAASCBKYwggSiAgEAAoIBAQCueyA7o97RGybP\nYzp6q7CAMIEm0Q8niB1jvcuWUI5zXJwGr7svg2mwn7YyRKxGvPUQ85cFRl08ZvPr\nflQiGqqSDAJIOopgWqmENN0BNhQiRFKay0zR/tA8Ryd8U3smz2TpEnvN8ZX0Go9x\nVrzs+860/b5vwu6maKIpfopKFWThOebLB5daSlWc4FA0JqVzLs475lozwFw9DhKp\nON4hwcGhVxvYnveboF2PI5xUpG2GpU+cfckxodWkn7qTjNcZtM4sLKxTDZ0vEe+g\n5Hr3mow7df8YdbNfa+hcJUZEUV+P370FR1pm9HYHDAf2and8mmUSJmDiuEidLoNr\nMXHmUvYdAgMBAAECggEABOom8EcfYZh4MWNEJGxtnk6/dI5y9NQar9KKx4MhYBJ9\nupp8lUwIUBdPlH7ms19jL8UMvfNLcQYdXMbEK+nAYDjCX7J2b1xeZgDvMLeLPaPb\nB80uLsQUrX37mL7pOyCgYQhKQHTLmoKdA75DuBEns2VqVc+R1VIhLzYHQyrzGnzx\nH7qDIDwkNfdw0U7kaD65ahXkqQSmCdOkRfw7EpQEW21aLf48zAwkUwX9zvIlZGBO\nkr9VmTV18wAF3VKdeaxfwD71jpGQVRPx89V0Az8jacaaN9Ng+OWTuSJqBLS16Nhz\nvnqfFH7ucjyb6EQZZZ3Lmg8QnIVfn19cJ6qZW2fnaQKBgQDaNr4BP4IKrRc3Qv50\npyQl7449wRz/AzCRUiwFRl5D71DT1zpzSlFk/VgwCpNuJxsCUvwdI2nN2Cxraw6m\n+/LX9eEnK7i7lZQiRn2x0aFGrnDTBRPFXjh64h+Am7nxE9zaSI0T4v5P8Xf2Lpd1\nfh76UvaGo2H1IGFrsPEEwGSWOwKBgQDMsbzZHwtZ5iBbIFkLeTuE9i6ufP8FyveQ\nF3c0jL7jj/MyvWHpPGBkk7E8dDsb3lV49pb7BtxXnQa+MQZCYbsbkblhcKz0pe8Z\nGiMhzithtuYb7f7NhAl1+d1lQrNb9o17bnZiX6BQoptCwFWwfZ+U7Nu4d6SFTuas\nzY/ivyJnhwKBgA0yAD1dFMUGgH/j+jUdok709HoBgnpdPAOdn3HWNn8PKqkUu8Ea\n/l8H/tww14dyr+xtDjfI224KI21/dMxeMeojQTE4MJyPR/zmnFUzYvg+Ni5cgTyP\nHQU5RURmplDQras5deZ89HnrFSD64kfFj6P9flDX8mV7RsjXU0vBQpPfAoGAP8m3\npxW0jNxZAuzOsvOhp6qsG3YaZuy8PywA2uBtcC7gw9QemfdVtqIL3mH+NY4QprR5\nklqt+aOWgVh3seIQ0+OSmJnrXAYFv5XUkulTvYyootWEzPizlg86fh7OE/9+UZO3\n0qooJFi395JGYcyUGW3CfvbRzzUqT3lzuF6F0ysCgYB6JU+020vPflOU2egA3TWm\nKr46jvYohpFmusDqRviLU7IsoqaqGcUG5k2HTT3R1wlFkOY3HaB/O5eXd5xHzvaV\nR+sBdR+zlOUvWDsP5Vq+prvGaGCFHIrbw3Az3hXO767NN8Pw7IgZPXNKkFsi4A7Q\nCLcoHXE1SrJDrXQ88uQtSw==\n-----END PRIVATE KEY-----\n",
        client_email: "firebase-adminsdk-fbsvc@examplify-nam30.iam.gserviceaccount.com",
        client_id: "103329111352891506122",
        auth_uri: "https://accounts.google.com/o/oauth2/auth",
        token_uri: "https://oauth2.googleapis.com/token",
        auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
        client_x509_cert_url: "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-fbsvc%40examplify-nam30.iam.gserviceaccount.com",
        universe_domain: "googleapis.com"
      };
      
      adminApp = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: 'examplify-nam30'
      });
      
      console.log("✅ Firebase Admin app created successfully");
    }
    
    // Initialize services
    adminDb = admin.firestore();
    adminAuth = admin.auth();
    
    console.log("🎉 SUCCESS: All Firebase Admin services initialized!");
    console.log("   - Admin App: ✅");
    console.log("   - Admin DB: ✅");
    console.log("   - Admin Auth: ✅");
    
    return true;
    
  } catch (error) {
    console.error("💥 CRITICAL ERROR: Firebase Admin initialization failed:", error);
    return false;
  }
}

// Initialize Firebase Admin
let isInitialized = false;

// Export functions that handle initialization
export async function getAdminDb() {
  if (!isInitialized) {
    isInitialized = await initializeFirebaseAdmin();
  }
  return adminDb;
}

export async function getAdminAuth() {
  if (!isInitialized) {
    isInitialized = await initializeFirebaseAdmin();
  }
  return adminAuth;
}

// For backward compatibility - these are now handled by async functions
// export const adminDb = null;
// export const adminAuth = null;

// Log status
console.log("📊 Firebase Admin Status: Dynamic loading enabled");
