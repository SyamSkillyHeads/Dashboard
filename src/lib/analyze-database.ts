import { db } from './firebase';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';

export async function analyzeDatabase() {
    try {
        console.log('🔍 Analyzing Firebase database structure...');

        const analysis = {
            collections: [] as string[],
            tutors: [] as any[],
            students: [] as any[],
            analytics: [] as any[],
            issues: [] as string[],
            recommendations: [] as string[]
        };

        // Get all collections
        console.log('📚 Checking collections...');
        const collections = ['tutors', 'students', 'analytics', 'test'];

        for (const collectionName of collections) {
            try {
                const collectionRef = collection(db, collectionName);
                const snapshot = await getDocs(collectionRef);
                if (snapshot.size > 0) {
                    analysis.collections.push(collectionName);
                    console.log(`✅ Collection '${collectionName}' exists with ${snapshot.size} documents`);
                } else {
                    console.log(`ℹ️ Collection '${collectionName}' exists but is empty`);
                }
            } catch (error) {
                console.log(`❌ Collection '${collectionName}' not accessible:`, error.message);
            }
        }

        // Analyze tutors collection
        console.log('\n👨‍🏫 Analyzing tutors collection...');
        try {
            const tutorsRef = collection(db, 'tutors');
            const tutorsSnapshot = await getDocs(tutorsRef);

            if (tutorsSnapshot.size > 0) {
                tutorsSnapshot.forEach(doc => {
                    const tutorData = doc.data();
                    analysis.tutors.push({
                        id: doc.id,
                        ...tutorData
                    });
                });
                console.log(`✅ Found ${tutorsSnapshot.size} tutors`);
            } else {
                analysis.issues.push('No tutors found in database');
                analysis.recommendations.push('Create at least one tutor document');
            }
        } catch (error) {
            analysis.issues.push(`Error accessing tutors: ${error.message}`);
        }

        // Analyze students collection
        console.log('\n👥 Analyzing students collection...');
        try {
            const studentsRef = collection(db, 'students');
            const studentsSnapshot = await getDocs(studentsRef);

            if (studentsSnapshot.size > 0) {
                studentsSnapshot.forEach(doc => {
                    const studentData = doc.data();
                    analysis.students.push({
                        id: doc.id,
                        ...studentData
                    });
                });
                console.log(`✅ Found ${studentsSnapshot.size} students`);
            } else {
                analysis.issues.push('No students found in database');
                analysis.recommendations.push('Create sample student documents');
            }
        } catch (error) {
            analysis.issues.push(`Error accessing students: ${error.message}`);
        }

        // Check for analytics data
        console.log('\n📊 Checking analytics data...');
        if (analysis.tutors.length > 0) {
            for (const tutor of analysis.tutors) {
                try {
                    const analyticsRef = doc(db, 'tutors', tutor.id, 'analytics', 'main');
                    const analyticsDoc = await getDoc(analyticsRef);

                    if (analyticsDoc.exists()) {
                        const analyticsData = analyticsDoc.data();
                        analysis.analytics.push({
                            tutorId: tutor.id,
                            exists: true,
                            data: analyticsData
                        });
                        console.log(`✅ Analytics found for tutor ${tutor.id}`);
                    } else {
                        analysis.analytics.push({
                            tutorId: tutor.id,
                            exists: false,
                            data: null
                        });
                        analysis.issues.push(`No analytics data for tutor ${tutor.id}`);
                        analysis.recommendations.push(`Create analytics data for tutor ${tutor.id}`);
                    }
                } catch (error) {
                    analysis.issues.push(`Error checking analytics for tutor ${tutor.id}: ${error.message}`);
                }
            }
        }

        // Check data structure issues
        console.log('\n🔍 Checking data structure...');

        // Check if students have proper tutor references
        analysis.students.forEach(student => {
            if (!student.tutorId) {
                analysis.issues.push(`Student ${student.id} missing tutorId`);
                analysis.recommendations.push(`Add tutorId to student ${student.id}`);
            }
        });

        // Check if tutors have proper analytics structure
        analysis.analytics.forEach(analytics => {
            if (analytics.exists && analytics.data) {
                const data = analytics.data;
                if (!data.batchManagement) {
                    analysis.issues.push(`Analytics for tutor ${analytics.tutorId} missing batchManagement`);
                }
                if (!data.studentPerformance) {
                    analysis.issues.push(`Analytics for tutor ${analytics.tutorId} missing studentPerformance`);
                }
                if (!data.examAnalytics) {
                    analysis.issues.push(`Analytics for tutor ${analytics.tutorId} missing examAnalytics`);
                }
            }
        });

        // Generate recommendations
        if (analysis.tutors.length === 0) {
            analysis.recommendations.push('Create a tutor document with ID "tutor-01"');
        }

        if (analysis.students.length === 0) {
            analysis.recommendations.push('Create sample student documents');
        }

        // Print summary
        console.log('\n📋 DATABASE ANALYSIS SUMMARY');
        console.log('============================');
        console.log(`Collections found: ${analysis.collections.join(', ')}`);
        console.log(`Tutors: ${analysis.tutors.length}`);
        console.log(`Students: ${analysis.students.length}`);
        console.log(`Analytics data: ${analysis.analytics.filter(a => a.exists).length}/${analysis.tutors.length}`);

        if (analysis.issues.length > 0) {
            console.log('\n❌ ISSUES FOUND:');
            analysis.issues.forEach(issue => console.log(`  - ${issue}`));
        }

        if (analysis.recommendations.length > 0) {
            console.log('\n💡 RECOMMENDATIONS:');
            analysis.recommendations.forEach(rec => console.log(`  - ${rec}`));
        }

        return analysis;

    } catch (error) {
        console.error('❌ Database analysis failed:', error);
        throw error;
    }
}

// Run the analysis if this file is executed directly
if (require.main === module) {
    analyzeDatabase()
        .then(() => {
            console.log('\n🎉 Database analysis completed!');
            process.exit(0);
        })
        .catch((error) => {
            console.error('💥 Analysis failed:', error);
            process.exit(1);
        });
}
