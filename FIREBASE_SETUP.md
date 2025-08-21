# 🔥 Firebase Setup Guide

## **Current Issue: Authentication Configuration Error**

The error `identitytoolkit.googleapis.com:1 Failed to load resource: the server responded with a status of 400 ()` indicates that Firebase Authentication is not properly configured.

## **🚨 Immediate Fix Required**

### **Step 1: Enable Authentication in Firebase Console**

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `examplify-nam30`
3. Navigate to **Authentication** → **Sign-in method**
4. Click on **Email/Password**
5. **Enable** Email/Password authentication
6. Click **Save**

### **Step 2: Verify Project Configuration**

Ensure your Firebase project has the correct settings:

- **Project ID**: `examplify-nam30`
- **Web App**: Must be registered for web authentication
- **API Key**: `AIzaSyAOVxfQJmF6bdNiSDNMhDHzB6RyCf_K2cA`

### **Step 3: Check Authentication Rules**

In Firebase Console → Authentication → Rules, ensure you have:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## **🔧 Alternative Solutions**

### **Option 1: Use Firebase Emulators (Development)**

If you want to test locally without Firebase project setup:

1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```

2. Login to Firebase:
   ```bash
   firebase login
   ```

3. Initialize Firebase in your project:
   ```bash
   firebase init emulators
   ```

4. Start emulators:
   ```bash
   firebase emulators:start
   ```

5. Set environment variable:
   ```bash
   NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true
   ```

### **Option 2: Create New Firebase Project**

If the current project has issues:

1. Create new Firebase project
2. Enable Authentication → Email/Password
3. Create new Web App
4. Update `src/lib/firebase-config.ts` with new credentials

### **Option 3: Use Demo Credentials**

For testing purposes, you can use these demo credentials:

- **Email**: `demo@example.com`
- **Password**: `password123`

## **📋 Verification Checklist**

- [ ] Firebase project exists and is accessible
- [ ] Authentication is enabled for Email/Password
- [ ] Web app is registered in Firebase project
- [ ] API key is valid and matches project
- [ ] No CORS or domain restrictions blocking requests
- [ ] Firebase project billing is enabled (if required)

## **🚀 Testing the Fix**

1. **Enable Authentication** in Firebase Console
2. **Restart your development server**
3. **Try logging in** with demo credentials
4. **Check browser console** for any remaining errors

## **📞 Support**

If the issue persists:

1. Check Firebase Console for any error messages
2. Verify project permissions and billing status
3. Check Firebase project logs for authentication attempts
4. Ensure your domain is authorized in Firebase Console

## **🔍 Debug Information**

Current Firebase Config:
```typescript
{
  apiKey: "AIzaSyAOVxfQJmF6bdNiSDNMhDHzB6RyCf_K2cA",
  authDomain: "examplify-nam30.firebaseapp.com",
  projectId: "examplify-nam30",
  storageBucket: "examplify-nam30.firebasestorage.app",
  messagingSenderId: "841146582368",
  appId: "1:841146582368:web:b588cb57a2da79b5f64a05"
}
```

**Most Likely Issue**: Authentication not enabled in Firebase Console for the `examplify-nam30` project.
