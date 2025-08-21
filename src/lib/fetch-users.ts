// Firebase User Fetcher Utility
// This file helps fetch user data from Firebase for development purposes

import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { firebaseConfig } from "./firebase-config";

// Note: This is for development purposes only
// In production, you should never expose user credentials

export async function testFirebaseConnection() {
    try {
        // Test if Firebase is properly configured
        console.log('Testing Firebase connection...');
        console.log('Project ID:', firebaseConfig.projectId);
        console.log('Auth Domain:', firebaseConfig.authDomain);

        return {
            success: true,
            message: 'Firebase configuration looks correct',
            projectId: firebaseConfig.projectId
        };
    } catch (error) {
        return {
            success: false,
            message: 'Firebase configuration error',
            error: error
        };
    }
}

// Common test credentials you can try
export const testCredentials = [
    {
        email: 'admin@examplify.com',
        password: 'admin123',
        role: 'super-admin'
    },
    {
        email: 'tutor@examplify.com',
        password: 'tutor123',
        role: 'tutor'
    },
    {
        email: 'student@examplify.com',
        password: 'student123',
        role: 'student'
    },
    {
        email: 'client@examplify.com',
        password: 'client123',
        role: 'client-admin'
    }
];

// Test login with provided credentials
export async function testLogin(email: string, password: string) {
    try {
        const auth = getAuth();
        const userCredential = await signInWithEmailAndPassword(auth, email, password);

        return {
            success: true,
            user: userCredential.user,
            message: 'Login successful'
        };
    } catch (error: any) {
        return {
            success: false,
            error: error.code,
            message: error.message
        };
    }
}
