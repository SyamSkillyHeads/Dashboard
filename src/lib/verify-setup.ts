// Verify Firebase Setup
// This script helps verify that Firebase is properly configured

import { auth, db } from './firebase';
import { doc, getDoc } from 'firebase/firestore';
import { signInWithEmailAndPassword } from 'firebase/auth';

export async function verifyFirebaseSetup() {
    console.log('🔍 Verifying Firebase setup...');

    const testUsers = [
        { email: 'admin@examplify.com', password: 'admin123', expectedRole: 'super-admin' },
        { email: 'tutor@examplify.com', password: 'tutor123', expectedRole: 'tutor' },
        { email: 'student@examplify.com', password: 'student123', expectedRole: 'student' },
        { email: 'client@examplify.com', password: 'client123', expectedRole: 'client-admin' }
    ];

    const results = [];

    for (const user of testUsers) {
        try {
            console.log(`\n🧪 Testing user: ${user.email}`);

            // Test authentication
            const userCredential = await signInWithEmailAndPassword(auth, user.email, user.password);
            console.log(`✅ Authentication successful for ${user.email}`);

            // Test Firestore document
            const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));

            if (userDoc.exists()) {
                const userData = userDoc.data();
                console.log(`✅ Firestore document found for ${user.email}`);
                console.log(`   Role: ${userData.role} (expected: ${user.expectedRole})`);
                console.log(`   Name: ${userData.name}`);

                results.push({
                    email: user.email,
                    success: true,
                    role: userData.role,
                    name: userData.name,
                    uid: userCredential.user.uid
                });
            } else {
                console.log(`❌ No Firestore document found for ${user.email}`);
                results.push({
                    email: user.email,
                    success: false,
                    error: 'No Firestore document'
                });
            }

            // Sign out
            await auth.signOut();

        } catch (error: any) {
            console.log(`❌ Failed to test ${user.email}:`, error.message);
            results.push({
                email: user.email,
                success: false,
                error: error.message
            });
        }
    }

    console.log('\n📊 Test Results:');
    results.forEach(result => {
        if (result.success) {
            console.log(`✅ ${result.email}: ${result.role} (${result.name})`);
        } else {
            console.log(`❌ ${result.email}: ${result.error}`);
        }
    });

    return results;
}

// Function to get user UIDs (useful for creating Firestore documents)
export async function getUserUIDs() {
    const testUsers = [
        { email: 'admin@examplify.com', password: 'admin123' },
        { email: 'tutor@examplify.com', password: 'tutor123' },
        { email: 'student@examplify.com', password: 'student123' },
        { email: 'client@examplify.com', password: 'client123' }
    ];

    const uids = [];

    for (const user of testUsers) {
        try {
            const userCredential = await signInWithEmailAndPassword(auth, user.email, user.password);
            uids.push({
                email: user.email,
                uid: userCredential.user.uid
            });
            await auth.signOut();
        } catch (error: any) {
            console.log(`❌ Could not get UID for ${user.email}:`, error.message);
        }
    }

    console.log('\n🆔 User UIDs:');
    uids.forEach(({ email, uid }) => {
        console.log(`${email}: ${uid}`);
    });

    return uids;
}
