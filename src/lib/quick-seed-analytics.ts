// Quick Seed Analytics Utility
// Simple utility to quickly seed analytics data for testing

import { seedStudentAnalytics } from './seed-analytics-data';

// Common student IDs from your database
export const STUDENT_IDS = {
    'student@examplify.com': 'cstmZpc1UfOPGEE9kqjVV357Cew1',
    'demo@example.com': 'demo-student-001',
    'test-student': 'test-student-001'
};

// Quick seed function for development
export async function quickSeedAnalytics(emailOrId: string) {
    try {
        let studentId = emailOrId;

        // If it's an email, try to get the corresponding ID
        if (emailOrId.includes('@')) {
            studentId = STUDENT_IDS[emailOrId as keyof typeof STUDENT_IDS] || emailOrId;
        }

        console.log(`🚀 Seeding analytics data for student: ${studentId}`);

        const result = await seedStudentAnalytics(studentId);

        if (result.success) {
            console.log(`✅ Analytics data seeded successfully for ${studentId}`);
            return result;
        } else {
            console.error(`❌ Failed to seed analytics for ${studentId}:`, result.error);
            return result;
        }
    } catch (error) {
        console.error(`❌ Error seeding analytics for ${emailOrId}:`, error);
        return { success: false, error: error.message };
    }
}

// Seed for multiple students
export async function seedMultipleStudents(emailsOrIds: string[]) {
    const results = [];

    for (const emailOrId of emailsOrIds) {
        console.log(`\n--- Seeding for ${emailOrId} ---`);
        const result = await quickSeedAnalytics(emailOrId);
        results.push({ emailOrId, result });
    }

    console.log('\n📊 Seeding Summary:');
    results.forEach(({ emailOrId, result }) => {
        if (result.success) {
            console.log(`✅ ${emailOrId}: Success`);
        } else {
            console.log(`❌ ${emailOrId}: ${result.error}`);
        }
    });

    return results;
}

// Quick test function
export async function testAnalyticsSeeding() {
    console.log('🧪 Testing Analytics Seeding...\n');

    const testStudents = [
        'student@examplify.com',
        'demo@example.com'
    ];

    return await seedMultipleStudents(testStudents);
}
