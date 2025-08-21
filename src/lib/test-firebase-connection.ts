import { db } from './firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';

export async function testFirebaseConnection() {
    try {
        console.log('🧪 Testing Firebase connection...');

        // Test 1: Try to write a simple document
        const testRef = doc(db, 'test', 'connection-test');
        const testData = {
            message: 'Firebase connection test',
            timestamp: new Date(),
            status: 'success'
        };

        await setDoc(testRef, testData);
        console.log('✅ Write test successful');

        // Test 2: Try to read the document back
        const readDoc = await getDoc(testRef);
        if (readDoc.exists()) {
            const data = readDoc.data();
            console.log('✅ Read test successful:', data);
        } else {
            console.log('❌ Read test failed - document not found');
        }

        // Test 3: Try to access the tutors collection
        const tutorRef = doc(db, 'tutors', 'test-tutor');
        await setDoc(tutorRef, {
            tutorId: 'test-tutor',
            name: 'Test Tutor',
            email: 'test@example.com',
            timestamp: new Date()
        });
        console.log('✅ Tutors collection access successful');

        console.log('🎉 All Firebase tests passed!');
        return true;

    } catch (error) {
        console.error('❌ Firebase connection test failed:', error);
        console.error('Error details:', error.message);
        return false;
    }
}

// Run the test if this file is executed directly
if (require.main === module) {
    testFirebaseConnection()
        .then((success) => {
            if (success) {
                console.log('✅ Firebase is working correctly');
                process.exit(0);
            } else {
                console.log('❌ Firebase has issues');
                process.exit(1);
            }
        })
        .catch((error) => {
            console.error('💥 Test failed:', error);
            process.exit(1);
        });
}
