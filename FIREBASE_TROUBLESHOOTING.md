# 🔥 Firebase Troubleshooting Guide

## **Current Error: Project Configuration Not Found**

```
GET https://www.googleapis.com/identitytoolkit/v3/relyingparty/getProjectConfig?key=AIzaSyAOVxfQJmF6bdNiSDNMhDHzB6RyCf_K2cA&cb=1755662076641 400 (Bad Request)
```

## **🚨 Root Cause Analysis**

The 400 Bad Request error indicates one of these issues:

1. **Project doesn't exist** - `examplify-nam30` project is missing
2. **Billing not enabled** - Firebase requires billing for authentication
3. **API key invalid** - The key doesn't match the project
4. **Project access denied** - Your account lacks permissions

## **🛠️ Solution Options**

### **Option 1: Fix Existing Project (Recommended)**

#### **Step 1: Verify Project Exists**
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Check if project `examplify-nam30` exists
3. If missing, create it or use a different project

#### **Step 2: Enable Billing (Required)**
Firebase requires billing for authentication:
1. In Firebase Console → **Project Settings** (gear icon)
2. Click **"Billing"** tab
3. **Enable billing** (Firebase has generous free tier)
4. **Verify billing status** is active

#### **Step 3: Enable Authentication**
1. Go to **Authentication** → **Sign-in method**
2. Click **"Email/Password"**
3. **Enable** Email/Password authentication
4. Click **"Save"**

#### **Step 4: Verify Web App Registration**
1. Go to **Project Settings** → **"Your apps"**
2. Ensure you have a **Web app** registered
3. If not, click **"Add app"** → **"Web"**

### **Option 2: Create New Firebase Project**

If the existing project has issues:

#### **Step 1: Create New Project**
1. Go to Firebase Console
2. Click **"Create a project"**
3. **Name**: `examplify-new` (or any name)
4. **Enable Google Analytics**: Yes (recommended)
5. **Create project**

#### **Step 2: Configure New Project**
1. **Enable Authentication** → Email/Password
2. **Register Web App**
3. **Copy new configuration**
4. **Update** `src/lib/firebase-config.ts`

### **Option 3: Use Firebase Emulators (Development)**

For immediate testing without Firebase setup:

#### **Step 1: Start Emulators**
```bash
# Double-click start-emulators.bat
# OR run manually:
firebase emulators:start
```

#### **Step 2: Verify Emulators Running**
- **Auth**: http://localhost:9099
- **Firestore**: http://localhost:8080
- **Storage**: http://localhost:9199
- **UI**: http://localhost:4000

#### **Step 3: Test Application**
The app will automatically detect and use emulators.

## **🔍 Verification Steps**

### **Check Firebase Console**
- [ ] Project exists and is accessible
- [ ] Billing is enabled and active
- [ ] Authentication is enabled for Email/Password
- [ ] Web app is registered
- [ ] API key matches project

### **Check Local Development**
- [ ] Emulators are running (if using)
- [ ] No network/firewall blocking
- [ ] Correct environment variables set

## **📱 Testing the Fix**

### **With Firebase Project:**
1. **Enable authentication** in Firebase Console
2. **Restart development server**
3. **Try logging in** with demo credentials
4. **Check console** for success messages

### **With Emulators:**
1. **Start emulators** using `start-emulators.bat`
2. **Restart development server**
3. **Login should work** automatically
4. **Check console** for "Connected to Firebase emulators"

## **🚀 Quick Start Commands**

```bash
# Install Firebase tools
npm install -g firebase-tools

# Login to Firebase
firebase login

# Start emulators
firebase emulators:start

# Or use the batch file
start-emulators.bat
```

## **📞 Support & Debugging**

### **If Issues Persist:**
1. **Check Firebase Console** for error messages
2. **Verify project permissions** and billing status
3. **Check browser console** for detailed error logs
4. **Ensure domain authorization** in Firebase Console

### **Common Error Codes:**
- **400 Bad Request**: Configuration issue (most common)
- **403 Forbidden**: Permission denied
- **404 Not Found**: Project doesn't exist
- **429 Too Many Requests**: Rate limiting

## **🎯 Expected Outcome**

After fixing the configuration:
- ✅ **No more 400 errors** in console
- ✅ **Authentication works** with demo credentials
- ✅ **User redirected** to appropriate dashboard
- ✅ **Console shows** "Firebase initialized successfully"

## **🔧 Environment Variables (Optional)**

Create `.env.local` file:
```env
NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true
NEXT_PUBLIC_FIREBASE_API_KEY=your_new_api_key
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_new_project_id
```

**Priority Order:**
1. **Fix existing Firebase project** (recommended)
2. **Create new Firebase project** (if existing fails)
3. **Use emulators** (for development only)

Choose the option that best fits your situation!
