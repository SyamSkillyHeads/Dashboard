import { db } from './firebase';
import { doc, setDoc, collection, getDocs, deleteDoc } from 'firebase/firestore';
import { TutorAnalytics } from './analytics-types';

export async function organizeDatabase() {
    try {
        console.log('🏗️ Organizing Firebase database structure...');

        // Step 1: Clean up any test data
        console.log('\n🧹 Cleaning up test data...');
        await cleanupTestData();

        // Step 2: Create proper tutor structure
        console.log('\n👨‍🏫 Creating tutor structure...');
        await createTutorStructure();

        // Step 3: Create proper student structure
        console.log('\n👥 Creating student structure...');
        await createStudentStructure();

        // Step 4: Create comprehensive analytics
        console.log('\n📊 Creating analytics structure...');
        await createAnalyticsStructure();

        // Step 5: Verify the structure
        console.log('\n✅ Verifying database structure...');
        await verifyDatabaseStructure();

        console.log('\n🎉 Database organization completed successfully!');

    } catch (error) {
        console.error('❌ Database organization failed:', error);
        throw error;
    }
}

async function cleanupTestData() {
    try {
        // Clean up test collection
        const testRef = collection(db, 'test');
        const testSnapshot = await getDocs(testRef);

        for (const doc of testSnapshot.docs) {
            await deleteDoc(doc.ref);
        }

        if (testSnapshot.size > 0) {
            console.log(`🗑️ Cleaned up ${testSnapshot.size} test documents`);
        }

        // Clean up test tutor
        const testTutorRef = doc(db, 'tutors', 'test-tutor');
        try {
            await deleteDoc(testTutorRef);
            console.log('🗑️ Cleaned up test tutor');
        } catch (error) {
            // Test tutor might not exist, that's fine
        }

    } catch (error) {
        console.log('ℹ️ No test data to clean up');
    }
}

async function createTutorStructure() {
    try {
        const tutorRef = doc(db, 'tutors', 'tutor-01');

        const tutorData = {
            tutorId: 'tutor-01',
            name: 'John Smith',
            email: 'john.smith@example.com',
            subject: 'Mathematics',
            specialization: 'Advanced Calculus, Linear Algebra',
            joinDate: new Date('2024-01-01'),
            status: 'active',
            experience: '8 years',
            education: 'MSc Mathematics, PhD Applied Mathematics',
            rating: 4.8,
            totalStudents: 28,
            totalBatches: 4
        };

        await setDoc(tutorRef, tutorData);
        console.log('✅ Tutor structure created');

    } catch (error) {
        console.error('❌ Error creating tutor structure:', error);
        throw error;
    }
}

async function createStudentStructure() {
    try {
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
                joinDate: new Date('2024-01-15'),
                status: 'active',
                grade: 'A+',
                lastExamScore: 96,
                improvementRate: 12.5
            },
            {
                studentId: 'student-002',
                name: 'Michael Chen',
                email: 'michael.chen@student.com',
                batchId: 'batch-001',
                tutorId: 'tutor-01',
                currentScore: 91.7,
                attendanceRate: 92.3,
                joinDate: new Date('2024-01-15'),
                status: 'active',
                grade: 'A',
                lastExamScore: 93,
                improvementRate: 8.9
            },
            {
                studentId: 'student-003',
                name: 'Emily Rodriguez',
                email: 'emily.rodriguez@student.com',
                batchId: 'batch-002',
                tutorId: 'tutor-01',
                currentScore: 89.4,
                attendanceRate: 88.9,
                joinDate: new Date('2024-01-20'),
                status: 'active',
                grade: 'A-',
                lastExamScore: 91,
                improvementRate: 15.2
            },
            {
                studentId: 'student-004',
                name: 'David Wilson',
                email: 'david.wilson@student.com',
                batchId: 'batch-002',
                tutorId: 'tutor-01',
                currentScore: 62.1,
                attendanceRate: 75.4,
                joinDate: new Date('2024-01-20'),
                status: 'active',
                grade: 'D',
                lastExamScore: 58,
                improvementRate: -3.2
            },
            {
                studentId: 'student-005',
                name: 'Lisa Thompson',
                email: 'lisa.thompson@student.com',
                batchId: 'batch-003',
                tutorId: 'tutor-01',
                currentScore: 68.9,
                attendanceRate: 82.1,
                joinDate: new Date('2024-01-25'),
                status: 'active',
                grade: 'C+',
                lastExamScore: 65,
                improvementRate: 1.8
            }
        ];

        for (const student of sampleStudents) {
            const studentRef = doc(studentsCollection, student.studentId);
            await setDoc(studentRef, student, { merge: true });
        }

        console.log(`✅ Created ${sampleStudents.length} student documents`);

    } catch (error) {
        console.error('❌ Error creating student structure:', error);
        throw error;
    }
}

async function createAnalyticsStructure() {
    try {
        const analyticsRef = doc(db, 'tutors', 'tutor-01', 'analytics', 'main');

        const analyticsData: TutorAnalytics = {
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
                        lastActivity: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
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
                        lastParticipation: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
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
                averageResponseTime: 2.3,
                assignmentGradingTime: 4.1,
            },

            // Comparative Analytics
            comparative: {
                batchPerformanceVsOverall: 5.2,
                studentImprovementVsOtherBatches: 3.8,
                rankingAmongTutors: 2,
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
                        achievedDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
                        targetDate: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000),
                        category: 'syllabus',
                    },
                    {
                        id: 'milestone-002',
                        title: 'Achieve 85% Average Attendance',
                        description: 'Maintained consistent student attendance above 85% for 3 consecutive weeks',
                        achieved: true,
                        achievedDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
                        targetDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
                        category: 'attendance',
                    },
                ],
                upcomingDeadlines: [
                    {
                        id: 'deadline-001',
                        title: 'Complete Advanced Topics Module',
                        description: 'Cover advanced concepts and prepare students for final assessment',
                        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
                        priority: 'high',
                        category: 'syllabus',
                    },
                    {
                        id: 'deadline-002',
                        title: 'Submit Progress Report',
                        description: 'Submit comprehensive progress report for all batches',
                        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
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
                        issuedDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                        issuer: 'Academic Board',
                        category: 'performance',
                    },
                    {
                        id: 'cert-002',
                        title: 'Innovation in Education',
                        description: 'Awarded for implementing innovative teaching methodologies',
                        issuedDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
                        issuer: 'Education Department',
                        category: 'innovation',
                    },
                ],
                performanceRating: 4.7,
                studentFeedbackRating: 4.8,
                consistencyIndex: 'improving',
            },
        };

        await setDoc(analyticsRef, analyticsData);
        console.log('✅ Analytics structure created');

    } catch (error) {
        console.error('❌ Error creating analytics structure:', error);
        throw error;
    }
}

async function verifyDatabaseStructure() {
    try {
        // Verify tutor exists
        const tutorRef = doc(db, 'tutors', 'tutor-01');
        const tutorDoc = await tutorRef.get();
        if (!tutorDoc.exists()) {
            throw new Error('Tutor document not found after creation');
        }
        console.log('✅ Tutor verification passed');

        // Verify students exist
        const studentsRef = collection(db, 'students');
        const studentsSnapshot = await getDocs(studentsRef);
        if (studentsSnapshot.size < 5) {
            throw new Error(`Expected 5 students, found ${studentsSnapshot.size}`);
        }
        console.log('✅ Students verification passed');

        // Verify analytics exists
        const analyticsRef = doc(db, 'tutors', 'tutor-01', 'analytics', 'main');
        const analyticsDoc = await analyticsRef.get();
        if (!analyticsDoc.exists()) {
            throw new Error('Analytics document not found after creation');
        }
        console.log('✅ Analytics verification passed');

        console.log('🎯 All verifications passed successfully!');

    } catch (error) {
        console.error('❌ Verification failed:', error);
        throw error;
    }
}

// Run the organization if this file is executed directly
if (require.main === module) {
    organizeDatabase()
        .then(() => {
            console.log('🎉 Database organization completed!');
            process.exit(0);
        })
        .catch((error) => {
            console.error('💥 Organization failed:', error);
            process.exit(1);
        });
}
