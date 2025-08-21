import { db } from './firebase';
import { doc, setDoc, collection, addDoc } from 'firebase/firestore';
import { ClientAnalytics } from './analytics-types';

export async function seedClientAnalytics() {
    try {
        console.log('🌱 Seeding client analytics data...');

        // Step 1: Create sample client
        const clientRef = doc(db, 'clients', 'client-01');
        await setDoc(clientRef, {
            clientId: 'client-01',
            name: 'Exemplify Education',
            email: 'admin@exemplify.com',
            joinDate: new Date('2024-01-01'),
            status: 'active',
            subscription: 'premium',
            totalTutors: 8,
            totalBatches: 12,
            totalStudents: 156
        }, { merge: true });

        console.log('✅ Client document created');

        // Step 2: Create sample tutors
        await createSampleTutors();

        // Step 3: Create sample batches
        await createSampleBatches();

        // Step 4: Create sample students
        await createSampleStudents();

        // Step 5: Create sample exams
        await createSampleExams();

        // Step 6: Create comprehensive analytics
        await createClientAnalytics();

        console.log('🎉 Client analytics seeding completed successfully!');

    } catch (error) {
        console.error('❌ Error seeding client analytics:', error);
        throw error;
    }
}

async function createSampleTutors() {
    try {
        console.log('👨‍🏫 Creating sample tutors...');

        const tutorsCollection = collection(db, 'tutors');
        const sampleTutors = [
            {
                tutorId: 'tutor-01',
                name: 'John Smith',
                email: 'john.smith@exemplify.com',
                subject: 'Mathematics',
                clientId: 'client-01',
                joinDate: new Date('2024-01-15'),
                status: 'active',
                experience: '8 years',
                education: 'MSc Mathematics, PhD Applied Mathematics',
                rating: 4.8,
                totalStudents: 28,
                totalBatches: 4,
                lastActivity: new Date()
            },
            {
                tutorId: 'tutor-02',
                name: 'Sarah Johnson',
                email: 'sarah.johnson@exemplify.com',
                subject: 'Physics',
                clientId: 'client-01',
                joinDate: new Date('2024-02-01'),
                status: 'active',
                experience: '6 years',
                education: 'MSc Physics',
                rating: 4.6,
                totalStudents: 22,
                totalBatches: 3,
                lastActivity: new Date()
            },
            {
                tutorId: 'tutor-03',
                name: 'Michael Chen',
                email: 'michael.chen@exemplify.com',
                subject: 'Chemistry',
                clientId: 'client-01',
                joinDate: new Date('2024-01-20'),
                status: 'active',
                experience: '5 years',
                education: 'MSc Chemistry',
                rating: 4.4,
                totalStudents: 18,
                totalBatches: 2,
                lastActivity: new Date()
            },
            {
                tutorId: 'tutor-04',
                name: 'Emily Rodriguez',
                email: 'emily.rodriguez@exemplify.com',
                subject: 'Biology',
                clientId: 'client-01',
                joinDate: new Date('2024-03-01'),
                status: 'active',
                experience: '4 years',
                education: 'MSc Biology',
                rating: 4.7,
                totalStudents: 25,
                totalBatches: 3,
                lastActivity: new Date()
            }
        ];

        for (const tutor of sampleTutors) {
            const tutorRef = doc(tutorsCollection, tutor.tutorId);
            await setDoc(tutorRef, tutor, { merge: true });
        }

        console.log(`✅ Created ${sampleTutors.length} tutor documents`);
    } catch (error) {
        console.error('❌ Error creating tutors:', error);
        throw error;
    }
}

async function createSampleBatches() {
    try {
        console.log('📚 Creating sample batches...');

        const batchesCollection = collection(db, 'batches');
        const sampleBatches = [
            {
                batchId: 'batch-001',
                name: 'Advanced Mathematics - Batch A',
                tutorId: 'tutor-01',
                tutorName: 'John Smith',
                clientId: 'client-01',
                subject: 'Mathematics',
                startDate: new Date('2024-01-15'),
                status: 'active',
                totalStudents: 8,
                maxStudents: 12,
                completionRate: 85,
                averageScore: 78.5,
                attendanceRate: 88.7
            },
            {
                batchId: 'batch-002',
                name: 'Advanced Mathematics - Batch B',
                tutorId: 'tutor-01',
                tutorName: 'John Smith',
                clientId: 'client-01',
                subject: 'Mathematics',
                startDate: new Date('2024-02-01'),
                status: 'active',
                totalStudents: 7,
                maxStudents: 12,
                completionRate: 92.3,
                averageScore: 82.1,
                attendanceRate: 91.4
            },
            {
                batchId: 'batch-003',
                name: 'Physics Fundamentals',
                tutorId: 'tutor-02',
                tutorName: 'Sarah Johnson',
                clientId: 'client-01',
                subject: 'Physics',
                startDate: new Date('2024-02-15'),
                status: 'active',
                totalStudents: 9,
                maxStudents: 15,
                completionRate: 88.9,
                averageScore: 79.2,
                attendanceRate: 86.5
            },
            {
                batchId: 'batch-004',
                name: 'Chemistry Basics',
                tutorId: 'tutor-03',
                tutorName: 'Michael Chen',
                clientId: 'client-01',
                subject: 'Chemistry',
                startDate: new Date('2024-01-25'),
                status: 'active',
                totalStudents: 6,
                maxStudents: 10,
                completionRate: 95.0,
                averageScore: 85.7,
                attendanceRate: 93.2
            },
            {
                batchId: 'batch-005',
                name: 'Biology Introduction',
                tutorId: 'tutor-04',
                tutorName: 'Emily Rodriguez',
                clientId: 'client-01',
                subject: 'Biology',
                startDate: new Date('2024-03-01'),
                status: 'active',
                totalStudents: 10,
                maxStudents: 15,
                completionRate: 87.5,
                averageScore: 81.3,
                attendanceRate: 89.8
            }
        ];

        for (const batch of sampleBatches) {
            const batchRef = doc(batchesCollection, batch.batchId);
            await setDoc(batchRef, batch, { merge: true });
        }

        console.log(`✅ Created ${sampleBatches.length} batch documents`);
    } catch (error) {
        console.error('❌ Error creating batches:', error);
        throw error;
    }
}

async function createSampleStudents() {
    try {
        console.log('👥 Creating sample students...');

        const studentsCollection = collection(db, 'students');
        const sampleStudents = [
            // Mathematics students
            {
                studentId: 'student-001',
                name: 'Alex Thompson',
                email: 'alex.thompson@student.com',
                batchId: 'batch-001',
                batchName: 'Advanced Mathematics - Batch A',
                tutorId: 'tutor-01',
                tutorName: 'John Smith',
                clientId: 'client-01',
                currentScore: 94.2,
                attendanceRate: 95.8,
                improvementRate: 12.5,
                joinDate: new Date('2024-01-15'),
                status: 'active',
                grade: 'A+'
            },
            {
                studentId: 'student-002',
                name: 'Maria Garcia',
                email: 'maria.garcia@student.com',
                batchId: 'batch-001',
                batchName: 'Advanced Mathematics - Batch A',
                tutorId: 'tutor-01',
                tutorName: 'John Smith',
                clientId: 'client-01',
                currentScore: 91.7,
                attendanceRate: 92.3,
                improvementRate: 8.9,
                joinDate: new Date('2024-01-15'),
                status: 'active',
                grade: 'A'
            },
            {
                studentId: 'student-003',
                name: 'David Wilson',
                email: 'david.wilson@student.com',
                batchId: 'batch-002',
                batchName: 'Advanced Mathematics - Batch B',
                tutorId: 'tutor-01',
                tutorName: 'John Smith',
                clientId: 'client-01',
                currentScore: 89.4,
                attendanceRate: 88.9,
                improvementRate: 15.2,
                joinDate: new Date('2024-02-01'),
                status: 'active',
                grade: 'A-'
            },
            // Physics students
            {
                studentId: 'student-004',
                name: 'Lisa Chen',
                email: 'lisa.chen@student.com',
                batchId: 'batch-003',
                batchName: 'Physics Fundamentals',
                tutorId: 'tutor-02',
                tutorName: 'Sarah Johnson',
                clientId: 'client-01',
                currentScore: 87.6,
                attendanceRate: 89.2,
                improvementRate: 11.8,
                joinDate: new Date('2024-02-15'),
                status: 'active',
                grade: 'B+'
            },
            {
                studentId: 'student-005',
                name: 'James Brown',
                email: 'james.brown@student.com',
                batchId: 'batch-003',
                batchName: 'Physics Fundamentals',
                tutorId: 'tutor-02',
                tutorName: 'Sarah Johnson',
                clientId: 'client-01',
                currentScore: 82.3,
                attendanceRate: 85.7,
                improvementRate: 6.4,
                joinDate: new Date('2024-02-15'),
                status: 'active',
                grade: 'B'
            },
            // Chemistry students
            {
                studentId: 'student-006',
                name: 'Emma Davis',
                email: 'emma.davis@student.com',
                batchId: 'batch-004',
                batchName: 'Chemistry Basics',
                tutorId: 'tutor-03',
                tutorName: 'Michael Chen',
                clientId: 'client-01',
                currentScore: 91.5,
                attendanceRate: 94.1,
                improvementRate: 13.7,
                joinDate: new Date('2024-01-25'),
                status: 'active',
                grade: 'A'
            },
            // Biology students
            {
                studentId: 'student-007',
                name: 'Ryan Miller',
                email: 'ryan.miller@student.com',
                batchId: 'batch-005',
                batchName: 'Biology Introduction',
                tutorId: 'tutor-04',
                tutorName: 'Emily Rodriguez',
                clientId: 'client-01',
                currentScore: 88.9,
                attendanceRate: 91.3,
                improvementRate: 9.6,
                joinDate: new Date('2024-03-01'),
                status: 'active',
                grade: 'B+'
            }
        ];

        for (const student of sampleStudents) {
            const studentRef = doc(studentsCollection, student.studentId);
            await setDoc(studentRef, student, { merge: true });
        }

        console.log(`✅ Created ${sampleStudents.length} student documents`);
    } catch (error) {
        console.error('❌ Error creating students:', error);
        throw error;
    }
}

async function createSampleExams() {
    try {
        console.log('📝 Creating sample exams...');

        const examsCollection = collection(db, 'exams');
        const sampleExams = [
            {
                examId: 'exam-001',
                title: 'Mathematics Mid-Term Assessment',
                batchId: 'batch-001',
                batchName: 'Advanced Mathematics - Batch A',
                tutorId: 'tutor-01',
                clientId: 'client-01',
                totalStudents: 8,
                participants: 7,
                averageScore: 78.5,
                passRate: 85.7,
                participationRate: 87.5,
                completionRate: 92.3,
                completionDate: new Date('2024-02-15')
            },
            {
                examId: 'exam-002',
                title: 'Physics Unit Test 1',
                batchId: 'batch-003',
                batchName: 'Physics Fundamentals',
                tutorId: 'tutor-02',
                clientId: 'client-01',
                totalStudents: 9,
                participants: 8,
                averageScore: 79.2,
                passRate: 88.9,
                participationRate: 88.9,
                completionRate: 90.1,
                completionDate: new Date('2024-03-01')
            },
            {
                examId: 'exam-003',
                title: 'Chemistry Quiz 1',
                batchId: 'batch-004',
                batchName: 'Chemistry Basics',
                tutorId: 'tutor-03',
                clientId: 'client-01',
                totalStudents: 6,
                participants: 6,
                averageScore: 85.7,
                passRate: 100.0,
                participationRate: 100.0,
                completionRate: 95.0,
                completionDate: new Date('2024-02-20')
            }
        ];

        for (const exam of sampleExams) {
            const examRef = doc(examsCollection, exam.examId);
            await setDoc(examRef, exam, { merge: true });
        }

        console.log(`✅ Created ${sampleExams.length} exam documents`);
    } catch (error) {
        console.error('❌ Error creating exams:', error);
        throw error;
    }
}

async function createClientAnalytics() {
    try {
        console.log('📊 Creating client analytics...');

        const analyticsRef = doc(db, 'clients', 'client-01', 'analytics', 'main');

        const analyticsData: ClientAnalytics = {
            clientId: 'client-01',
            lastUpdated: new Date(),

            overview: {
                totalTutors: 4,
                totalBatches: 5,
                totalStudents: 7,
                growthTrends: {
                    newTutorsThisMonth: 1,
                    newStudentsThisMonth: 2,
                    monthlyGrowth: [
                        { month: '2024-01', newTutors: 3, newStudents: 4, newBatches: 2 },
                        { month: '2024-02', newTutors: 1, newStudents: 2, newBatches: 2 },
                        { month: '2024-03', newTutors: 0, newStudents: 1, newBatches: 1 }
                    ]
                }
            },

            tutorAnalytics: {
                totalTutors: 4,
                activeTutors: 4,
                inactiveTutors: 0,
                tutorPerformance: [
                    {
                        tutorId: 'tutor-01',
                        tutorName: 'John Smith',
                        subject: 'Mathematics',
                        totalBatches: 2,
                        totalStudents: 3,
                        averageBatchScore: 81.4,
                        averageStudentImprovement: 12.2,
                        engagementScore: 85,
                        status: 'active',
                        lastActivity: new Date()
                    },
                    {
                        tutorId: 'tutor-02',
                        tutorName: 'Sarah Johnson',
                        subject: 'Physics',
                        totalBatches: 1,
                        totalStudents: 2,
                        averageBatchScore: 80.8,
                        averageStudentImprovement: 9.1,
                        engagementScore: 82,
                        status: 'active',
                        lastActivity: new Date()
                    }
                ],
                averageBatchPerformance: 81.1,
                averageStudentImprovement: 10.7,
                tutorEffectiveness: [
                    {
                        tutorId: 'tutor-01',
                        tutorName: 'John Smith',
                        effectivenessScore: 85,
                        strengths: ['Batch Management', 'Student Engagement', 'Active Participation'],
                        areasForImprovement: [],
                        studentSatisfaction: 87,
                        batchCompletionRate: 88
                    }
                ]
            },

            batchAnalytics: {
                totalBatches: 5,
                activeBatches: 5,
                completedBatches: 0,
                batchPerformance: [
                    {
                        batchId: 'batch-001',
                        batchName: 'Advanced Mathematics - Batch A',
                        tutorId: 'tutor-01',
                        tutorName: 'John Smith',
                        totalStudents: 2,
                        averageScore: 82.9,
                        completionRate: 85,
                        attendanceRate: 92.3,
                        status: 'active',
                        startDate: new Date('2024-01-15')
                    }
                ],
                averageAttendance: 90.8,
                dropoutAlerts: []
            },

            studentAnalytics: {
                totalStudents: 7,
                averageExamScore: 81.1,
                passFailRatio: {
                    passCount: 6,
                    failCount: 1,
                    passRate: 85.7
                },
                topPerformers: [
                    {
                        studentId: 'student-001',
                        studentName: 'Alex Thompson',
                        batchId: 'batch-001',
                        batchName: 'Advanced Mathematics - Batch A',
                        currentScore: 94.2,
                        improvementRate: 12.5,
                        attendanceRate: 95.8,
                        achievements: ['High Performance', 'Consistent Attendance']
                    }
                ],
                strugglingStudents: [
                    {
                        studentId: 'student-005',
                        studentName: 'James Brown',
                        batchId: 'batch-003',
                        batchName: 'Physics Fundamentals',
                        currentScore: 82.3,
                        riskLevel: 'low',
                        riskFactors: ['Below average performance'],
                        recommendedSupport: ['Additional practice', 'Study group formation']
                    }
                ],
                averageAttendance: 90.8,
                progressTrends: [
                    { month: '2024-01', averageScore: 75, averageAttendance: 85, improvementRate: 8, engagementIndex: 78 },
                    { month: '2024-02', averageScore: 78, averageAttendance: 88, improvementRate: 10, engagementIndex: 82 },
                    { month: '2024-03', averageScore: 81, averageAttendance: 91, improvementRate: 11, engagementIndex: 85 }
                ]
            },

            examAnalytics: {
                totalExams: 3,
                totalAssignments: 12,
                averageParticipationRate: 92.2,
                averageExamScore: 81.1,
                assignmentCompletionRate: 89.2,
                examResults: [
                    {
                        examId: 'exam-001',
                        examTitle: 'Mathematics Mid-Term Assessment',
                        batchId: 'batch-001',
                        totalStudents: 8,
                        participants: 7,
                        averageScore: 78.5,
                        passRate: 85.7,
                        completionDate: new Date('2024-02-15')
                    }
                ]
            },

            comparativeAnalytics: {
                overallPerformance: 5.2,
                monthlyGrowth: {
                    batches: 1,
                    tutors: 0,
                    students: 1
                },
                averageEngagementIndex: 85,
                performanceTrends: [
                    { month: '2024-01', overallScore: 75, attendanceRate: 85, completionRate: 80, engagementIndex: 78 },
                    { month: '2024-02', overallScore: 78, attendanceRate: 88, completionRate: 85, engagementIndex: 82 },
                    { month: '2024-03', overallScore: 81, attendanceRate: 91, completionRate: 89, engagementIndex: 85 }
                ]
            },

            goals: {
                totalGoals: 3,
                achievedGoals: 2,
                achievementRate: 66.7,
                currentGoals: [
                    {
                        id: 'goal-001',
                        title: 'Achieve 90% Average Attendance',
                        description: 'Maintain high student attendance across all batches',
                        category: 'attendance',
                        targetValue: 90,
                        currentValue: 90.8,
                        progress: 100,
                        dueDate: new Date('2024-06-30'),
                        priority: 'high',
                        assignedTo: 'overall'
                    }
                ],
                completedGoals: [
                    {
                        id: 'goal-002',
                        title: 'Recruit 4 Qualified Tutors',
                        description: 'Hire experienced tutors for core subjects',
                        category: 'performance',
                        targetValue: 4,
                        achievedValue: 4,
                        completionDate: new Date('2024-03-01'),
                        achievementRate: 100
                    }
                ]
            },

            otherAnalytics: {
                tutorRetentionRate: 100,
                studentRetentionRate: 95.7,
                certificates: [
                    {
                        id: 'cert-001',
                        title: 'Excellence in Teaching',
                        description: 'Recognized for outstanding student performance improvement',
                        recipientType: 'tutor',
                        recipientId: 'tutor-01',
                        recipientName: 'John Smith',
                        issuedDate: new Date('2024-02-15'),
                        issuer: 'Academic Board',
                        category: 'performance'
                    }
                ],
                recognition: [
                    {
                        type: 'tutor',
                        count: 1,
                        topPerformers: ['John Smith'],
                        averageScore: 85,
                        improvementRate: 10.7
                    }
                ]
            }
        };

        await setDoc(analyticsRef, analyticsData);
        console.log('✅ Client analytics created successfully');

    } catch (error) {
        console.error('❌ Error creating client analytics:', error);
        throw error;
    }
}

// Run the seed function if this file is executed directly
if (require.main === module) {
    seedClientAnalytics()
        .then(() => {
            console.log('🎉 Client analytics seeding completed!');
            process.exit(0);
        })
        .catch((error) => {
            console.error('💥 Seeding failed:', error);
            process.exit(1);
        });
}
