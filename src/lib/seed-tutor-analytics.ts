import { db } from './firebase';
import { doc, setDoc, collection, getDoc, getDocs } from 'firebase/firestore';
import { TutorAnalytics } from './analytics-types';

export async function seedTutorAnalytics() {
    try {
        console.log('🌱 Seeding tutor analytics...');

        // First, create the tutor document if it doesn't exist
        const tutorRef = doc(db, 'tutors', 'tutor-01');
        await setDoc(tutorRef, {
            tutorId: 'tutor-01',
            name: 'John Smith',
            email: 'john.smith@example.com',
            subject: 'Mathematics',
            joinDate: new Date(),
            status: 'active'
        }, { merge: true });

        console.log('✅ Tutor document created/updated');

        const sampleAnalytics: TutorAnalytics = {
            tutorId: 'tutor-01',
            lastUpdated: new Date(),

            // Batch Management Analytics
            batchManagement: {
                totalBatches: 4,
                activeBatches: 3,
                completedBatches: 1,
                totalStudents: 28,
                averageStudentsPerBatch: 7.0,
                batchPerformanceAverages: {
                    averageScore: 78.5,
                    completionRate: 92.3,
                    attendanceRate: 88.7,
                },
            },

            // Student Performance Monitoring
            studentPerformance: {
                totalStudents: 28,
                topPerformers: [
                    {
                        studentId: 'student-001',
                        studentName: 'Sarah Johnson',
                        currentScore: 94.2,
                        improvementRate: 12.5,
                        attendanceRate: 95.8,
                        lastExamScore: 96,
                        riskLevel: 'low',
                    },
                    {
                        studentId: 'student-002',
                        studentName: 'Michael Chen',
                        currentScore: 91.7,
                        improvementRate: 8.9,
                        attendanceRate: 92.3,
                        lastExamScore: 93,
                        riskLevel: 'low',
                    },
                    {
                        studentId: 'student-003',
                        studentName: 'Emily Rodriguez',
                        currentScore: 89.4,
                        improvementRate: 15.2,
                        attendanceRate: 88.9,
                        lastExamScore: 91,
                        riskLevel: 'low',
                    },
                ],
                strugglingStudents: [
                    {
                        studentId: 'student-004',
                        studentName: 'David Wilson',
                        currentScore: 62.1,
                        improvementRate: -3.2,
                        attendanceRate: 75.4,
                        lastExamScore: 58,
                        riskLevel: 'high',
                    },
                    {
                        studentId: 'student-005',
                        studentName: 'Lisa Thompson',
                        currentScore: 68.9,
                        improvementRate: 1.8,
                        attendanceRate: 82.1,
                        lastExamScore: 65,
                        riskLevel: 'medium',
                    },
                ],
                averageImprovement: 7.8,
                dropoutAlerts: [
                    {
                        studentId: 'student-004',
                        studentName: 'David Wilson',
                        riskLevel: 'high',
                        riskFactors: ['Low attendance', 'Declining performance', 'Missed assignments'],
                        lastActivity: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
                        recommendedActions: ['Schedule one-on-one meeting', 'Provide additional support', 'Contact parents'],
                    },
                ],
                lowEngagementAlerts: [
                    {
                        studentId: 'student-005',
                        studentName: 'Lisa Thompson',
                        engagementScore: 45.2,
                        missedAssignments: 3,
                        lowAttendance: true,
                        lastParticipation: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
                    },
                ],
            },

            // Exam & Assignment Analytics
            examAnalytics: {
                totalExamsCreated: 12,
                totalExamsAssigned: 12,
                averageParticipationRate: 94.2,
                averageStudentScore: 78.5,
                assignmentCompletionRate: 87.6,
                projectCompletionRate: 91.3,
            },

            // Engagement & Teaching Activity
            teachingActivity: {
                totalClassesConducted: 156,
                onlineClasses: 89,
                offlineClasses: 67,
                averageAttendanceRate: 88.7,
                totalTeachingHours: 468,
                averageTeachingHoursPerWeek: 12.5,
                averageResponseTime: 2.3, // hours
                assignmentGradingTime: 4.1, // hours
            },

            // Comparative Analytics
            comparative: {
                batchPerformanceVsOverall: 5.2, // 5.2% above average
                studentImprovementVsOtherBatches: 3.8, // 3.8% above average
                rankingAmongTutors: 2, // 2nd place
                totalTutors: 15,
            },

            // Goals & Targets
            goals: {
                syllabusCompletionTarget: 100,
                currentSyllabusCompletion: 78.5,
                attendanceTarget: 90,
                currentAttendanceRate: 88.7,
                milestones: [
                    {
                        id: 'milestone-001',
                        title: 'Complete Basic Concepts Module',
                        description: 'Successfully covered all fundamental concepts with 90% student understanding',
                        achieved: true,
                        achievedDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 14 days ago
                        targetDate: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000), // 21 days ago
                        category: 'syllabus',
                    },
                    {
                        id: 'milestone-002',
                        title: 'Achieve 85% Average Attendance',
                        description: 'Maintained consistent student attendance above 85% for 3 consecutive weeks',
                        achieved: true,
                        achievedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
                        targetDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
                        category: 'attendance',
                    },
                ],
                upcomingDeadlines: [
                    {
                        id: 'deadline-001',
                        title: 'Complete Advanced Topics Module',
                        description: 'Cover advanced concepts and prepare students for final assessment',
                        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
                        priority: 'high',
                        category: 'syllabus',
                    },
                    {
                        id: 'deadline-002',
                        title: 'Submit Progress Report',
                        description: 'Submit comprehensive progress report for all batches',
                        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
                        priority: 'medium',
                        category: 'report',
                    },
                ],
            },

            // Recognition & Consistency
            recognition: {
                certificates: [
                    {
                        id: 'cert-001',
                        title: 'Excellence in Teaching',
                        description: 'Recognized for outstanding student performance improvement',
                        issuedDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
                        issuer: 'Academic Board',
                        category: 'performance',
                    },
                    {
                        id: 'cert-002',
                        title: 'Innovation in Education',
                        description: 'Awarded for implementing innovative teaching methodologies',
                        issuedDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), // 60 days ago
                        issuer: 'Education Department',
                        category: 'innovation',
                    },
                ],
                performanceRating: 4.7,
                studentFeedbackRating: 4.8,
                consistencyIndex: 'improving',
            },
        };

        // Save analytics to Firebase under the tutor's analytics subcollection
        const analyticsRef = doc(db, 'tutors', 'tutor-01', 'analytics', 'main');
        await setDoc(analyticsRef, sampleAnalytics);

        console.log('✅ Tutor analytics seeded successfully!');
        console.log('📊 Sample data includes:');
        console.log('   - 4 batches with 28 total students');
        console.log('   - 12 exams created and assigned');
        console.log('   - 156 classes conducted');
        console.log('   - 2nd place ranking among 15 tutors');
        console.log('   - 78.5% syllabus completion');
        console.log('   - 4.7/5 performance rating');

        // Also create some sample student data for testing
        await createSampleStudents();

    } catch (error) {
        console.error('❌ Error seeding tutor analytics:', error);
        throw error;
    }
}

async function createSampleStudents() {
    try {
        console.log('👥 Creating sample students...');

        const studentsCollection = collection(db, 'students');

        const sampleStudents = [
            {
                studentId: 'student-001',
                name: 'Sarah Johnson',
                email: 'sarah.johnson@student.com',
                batchId: 'batch-001',
                tutorId: 'tutor-01',
                currentScore: 94.2,
                attendanceRate: 95.8,
                joinDate: new Date(),
                status: 'active'
            },
            {
                studentId: 'student-002',
                name: 'Michael Chen',
                email: 'michael.chen@student.com',
                batchId: 'batch-001',
                tutorId: 'tutor-01',
                currentScore: 91.7,
                attendanceRate: 92.3,
                joinDate: new Date(),
                status: 'active'
            },
            {
                studentId: 'student-003',
                name: 'Emily Rodriguez',
                email: 'emily.rodriguez@student.com',
                batchId: 'batch-002',
                tutorId: 'tutor-01',
                currentScore: 89.4,
                attendanceRate: 88.9,
                joinDate: new Date(),
                status: 'active'
            },
            {
                studentId: 'student-004',
                name: 'David Wilson',
                email: 'david.wilson@student.com',
                batchId: 'batch-002',
                tutorId: 'tutor-01',
                currentScore: 62.1,
                attendanceRate: 75.4,
                joinDate: new Date(),
                status: 'active'
            },
            {
                studentId: 'student-005',
                name: 'Lisa Thompson',
                email: 'lisa.thompson@student.com',
                batchId: 'batch-003',
                tutorId: 'tutor-01',
                currentScore: 68.9,
                attendanceRate: 82.1,
                joinDate: new Date(),
                status: 'active'
            }
        ];

        for (const student of sampleStudents) {
            const studentRef = doc(studentsCollection, student.studentId);
            await setDoc(studentRef, student, { merge: true });
        }

        console.log('✅ Sample students created successfully!');

    } catch (error) {
        console.error('❌ Error creating sample students:', error);
        throw error;
    }
}

// Test function to verify data can be fetched
export async function testDataFetch() {
    try {
        console.log('🧪 Testing data fetch...');

        // Test fetching tutor analytics
        const analyticsRef = doc(db, 'tutors', 'tutor-01', 'analytics', 'main');
        const analyticsDoc = await getDoc(analyticsRef);

        if (analyticsDoc.exists()) {
            const data = analyticsDoc.data();
            console.log('✅ Analytics data found:', {
                tutorId: data.tutorId,
                totalBatches: data.batchManagement?.totalBatches,
                totalStudents: data.studentPerformance?.totalStudents,
                lastUpdated: data.lastUpdated
            });
        } else {
            console.log('❌ Analytics data not found');
        }

        // Test fetching students
        const studentsCollection = collection(db, 'students');
        const studentsSnapshot = await getDocs(studentsCollection);

        console.log(`✅ Found ${studentsSnapshot.size} students`);
        studentsSnapshot.forEach((doc: any) => {
            const student = doc.data();
            console.log(`   - ${student.name}: Score ${student.currentScore}%, Attendance ${student.attendanceRate}%`);
        });

    } catch (error) {
        console.error('❌ Error testing data fetch:', error);
        throw error;
    }
}

// Run the seed function if this file is executed directly
if (require.main === module) {
    seedTutorAnalytics()
        .then(() => {
            console.log('🎉 Seeding completed!');
            return testDataFetch();
        })
        .then(() => {
            console.log('✅ Data verification completed!');
            process.exit(0);
        })
        .catch((error) => {
            console.error('💥 Seeding failed:', error);
            process.exit(1);
        });
}
