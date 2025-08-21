// Setup Users in Firestore
// This script helps create user documents in Firestore with proper roles

import { db } from './firebase';
import { doc, setDoc } from 'firebase/firestore';

export interface UserData {
    uid: string;
    email: string;
    name: string;
    role: 'student' | 'tutor' | 'client-admin' | 'super-admin';
    createdAt: Date;
    isActive: boolean;
}

export async function createUserInFirestore(userData: UserData) {
    try {
        await setDoc(doc(db, 'users', userData.uid), {
            ...userData,
            createdAt: userData.createdAt.toISOString(),
            updatedAt: new Date().toISOString()
        });

        console.log(`✅ User ${userData.email} created in Firestore with role: ${userData.role}`);
        return { success: true };
    } catch (error) {
        console.error(`❌ Failed to create user ${userData.email}:`, error);
        return { success: false, error };
    }
}

// Sample user data - you can modify these
export const sampleUsers: Omit<UserData, 'uid'>[] = [
    {
        email: 'admin@examplify.com',
        name: 'Super Admin',
        role: 'super-admin',
        createdAt: new Date(),
        isActive: true
    },
    {
        email: 'tutor@examplify.com',
        name: 'John Tutor',
        role: 'tutor',
        createdAt: new Date(),
        isActive: true
    },
    {
        email: 'student@examplify.com',
        name: 'Alice Student',
        role: 'student',
        createdAt: new Date(),
        isActive: true
    },
    {
        email: 'client@examplify.com',
        name: 'Bob Client',
        role: 'client-admin',
        createdAt: new Date(),
        isActive: true
    }
];

// Function to setup all sample users
export async function setupAllUsers() {
    console.log('🚀 Setting up sample users in Firestore...');

    for (const userData of sampleUsers) {
        // You'll need to get the actual UID from Firebase Auth
        // For now, we'll use a placeholder
        const uid = `user-${userData.email.split('@')[0]}`;

        await createUserInFirestore({
            ...userData,
            uid
        });
    }

    console.log('✅ Sample users setup complete!');
}
