// Create Firestore User Documents
// This script creates user documents in Firestore with the provided UIDs

import { db } from './firebase';
import { doc, setDoc } from 'firebase/firestore';

const userData = [
    {
        uid: 'sqBBBUhkfCWuk7j3LGj1ZEGFmyJ2',
        email: 'admin@examplify.com',
        name: 'Super Admin',
        role: 'super-admin',
        createdAt: new Date().toISOString(),
        isActive: true
    },
    {
        uid: 'vAvUK0trFXRAwHdpQikC1e2jyZ03',
        email: 'tutor@examplify.com',
        name: 'John Tutor',
        role: 'tutor',
        createdAt: new Date().toISOString(),
        isActive: true
    },
    {
        uid: 'cstmZpc1UfOPGEE9kqjVV357Cew1',
        email: 'student@examplify.com',
        name: 'Alice Student',
        role: 'student',
        createdAt: new Date().toISOString(),
        isActive: true
    },
    {
        uid: 'GMQ7csqhBOYjObYSgynreFi1ulq2',
        email: 'client@examplify.com',
        name: 'Bob Client',
        role: 'client-admin',
        createdAt: new Date().toISOString(),
        isActive: true
    }
];

export async function createAllUserDocuments() {
    console.log('🚀 Creating user documents in Firestore...');

    const results = [];

    for (const user of userData) {
        try {
            await setDoc(doc(db, 'users', user.uid), {
                ...user,
                updatedAt: new Date().toISOString()
            });

            console.log(`✅ Created document for ${user.email} (${user.role})`);
            results.push({
                email: user.email,
                success: true,
                role: user.role,
                uid: user.uid
            });
        } catch (error) {
            console.error(`❌ Failed to create document for ${user.email}:`, error);
            results.push({
                email: user.email,
                success: false,
                error: error
            });
        }
    }

    console.log('\n📊 Results:');
    results.forEach(result => {
        if (result.success) {
            console.log(`✅ ${result.email}: ${result.role}`);
        } else {
            console.log(`❌ ${result.email}: Failed`);
        }
    });

    return results;
}

// Function to create individual user document
export async function createUserDocument(uid: string, userData: any) {
    try {
        await setDoc(doc(db, 'users', uid), {
            ...userData,
            updatedAt: new Date().toISOString()
        });

        console.log(`✅ Created document for ${userData.email}`);
        return { success: true };
    } catch (error) {
        console.error(`❌ Failed to create document for ${userData.email}:`, error);
        return { success: false, error };
    }
}
