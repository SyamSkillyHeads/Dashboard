import { db } from './firebase';
import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, onSnapshot } from 'firebase/firestore';
import { TutorAnalytics, StudentPerformanceSummary, DropoutAlert, EngagementAlert, Milestone, Deadline, Certificate } from './analytics-types';

export class TutorAnalyticsService {
    private tutorId: string;

    constructor(tutorId: string) {
        this.tutorId = tutorId;
    }

    // Initialize tutor analytics if they don't exist
    async initializeAnalytics(): Promise<void> {
        try {
            const analyticsRef = doc(db, 'tutors', this.tutorId, 'analytics', 'main');
            const analyticsDoc = await getDoc(analyticsRef);

            if (!analyticsDoc.exists()) {
                const initialAnalytics: TutorAnalytics = {
                    tutorId: this.tutorId,
                    lastUpdated: new Date(),
                    batchManagement: {
                        totalBatches: 0,
                        activeBatches: 0,
                        completedBatches: 0,
                        totalStudents: 0,
                        averageStudentsPerBatch: 0,
                        batchPerformanceAverages: {
                            averageScore: 0,
                            completionRate: 0,
                            attendanceRate: 0,
                        },
                    },
                    studentPerformance: {
                        totalStudents: 0,
                        topPerformers: [],
                        strugglingStudents: [],
                        averageImprovement: 0,
                        dropoutAlerts: [],
                        lowEngagementAlerts: [],
                    },
                    examAnalytics: {
                        totalExamsCreated: 0,
                        totalExamsAssigned: 0,
                        averageParticipationRate: 0,
                        averageStudentScore: 0,
                        assignmentCompletionRate: 0,
                        projectCompletionRate: 0,
                    },
                    teachingActivity: {
                        totalClassesConducted: 0,
                        onlineClasses: 0,
                        offlineClasses: 0,
                        averageAttendanceRate: 0,
                        totalTeachingHours: 0,
                        averageTeachingHoursPerWeek: 0,
                        averageResponseTime: 0,
                        assignmentGradingTime: 0,
                    },
                    comparative: {
                        batchPerformanceVsOverall: 0,
                        studentImprovementVsOtherBatches: 0,
                        rankingAmongTutors: 0,
                        totalTutors: 0,
                    },
                    goals: {
                        syllabusCompletionTarget: 100,
                        currentSyllabusCompletion: 0,
                        attendanceTarget: 90,
                        currentAttendanceRate: 0,
                        milestones: [],
                        upcomingDeadlines: [],
                    },
                    recognition: {
                        certificates: [],
                        performanceRating: 0,
                        studentFeedbackRating: 0,
                        consistencyIndex: 'stable',
                    },
                };

                await setDoc(analyticsRef, initialAnalytics);
                console.log('✅ Initialized tutor analytics');
            }
        } catch (error) {
            console.error('❌ Error initializing tutor analytics:', error);
            throw error;
        }
    }

    // Get current analytics
    async getAnalytics(): Promise<TutorAnalytics | null> {
        try {
            const analyticsRef = doc(db, 'tutors', this.tutorId, 'analytics', 'main');
            const analyticsDoc = await getDoc(analyticsRef);

            if (analyticsDoc.exists()) {
                const data = analyticsDoc.data();
                return {
                    ...data,
                    lastUpdated: data.lastUpdated?.toDate ? data.lastUpdated.toDate() : new Date(),
                } as TutorAnalytics;
            }

            return null;
        } catch (error) {
            console.error('❌ Error fetching tutor analytics:', error);
            throw error;
        }
    }

    // Update batch management analytics
    async updateBatchManagement(batchData: Partial<TutorAnalytics['batchManagement']>): Promise<void> {
        try {
            const analyticsRef = doc(db, 'tutors', this.tutorId, 'analytics', 'main');
            await updateDoc(analyticsRef, {
                'batchManagement': batchData,
                lastUpdated: new Date(),
            });
        } catch (error) {
            console.error('❌ Error updating batch management:', error);
            throw error;
        }
    }

    // Update student performance analytics
    async updateStudentPerformance(performanceData: Partial<TutorAnalytics['studentPerformance']>): Promise<void> {
        try {
            const analyticsRef = doc(db, 'tutors', this.tutorId, 'analytics', 'main');
            await updateDoc(analyticsRef, {
                'studentPerformance': performanceData,
                lastUpdated: new Date(),
            });
        } catch (error) {
            console.error('❌ Error updating student performance:', error);
            throw error;
        }
    }

    // Update exam analytics
    async updateExamAnalytics(examData: Partial<TutorAnalytics['examAnalytics']>): Promise<void> {
        try {
            const analyticsRef = doc(db, 'tutors', this.tutorId, 'analytics', 'main');
            await updateDoc(analyticsRef, {
                'examAnalytics': examData,
                lastUpdated: new Date(),
            });
        } catch (error) {
            console.error('❌ Error updating exam analytics:', error);
            throw error;
        }
    }

    // Update teaching activity
    async updateTeachingActivity(activityData: Partial<TutorAnalytics['teachingActivity']>): Promise<void> {
        try {
            const analyticsRef = doc(db, 'tutors', this.tutorId, 'analytics', 'main');
            await updateDoc(analyticsRef, {
                'teachingActivity': activityData,
                lastUpdated: new Date(),
            });
        } catch (error) {
            console.error('❌ Error updating teaching activity:', error);
            throw error;
        }
    }

    // Add a milestone
    async addMilestone(milestone: Omit<Milestone, 'id'>): Promise<void> {
        try {
            const analyticsRef = doc(db, 'tutors', this.tutorId, 'analytics', 'main');
            const milestoneId = `milestone_${Date.now()}`;

            await updateDoc(analyticsRef, {
                goals: {
                    milestones: [...(await this.getAnalytics())?.goals.milestones || [], { ...milestone, id: milestoneId }],
                },
                lastUpdated: new Date(),
            });
        } catch (error) {
            console.error('❌ Error adding milestone:', error);
            throw error;
        }
    }

    // Add a deadline
    async addDeadline(deadline: Omit<Deadline, 'id'>): Promise<void> {
        try {
            const analyticsRef = doc(db, 'tutors', this.tutorId, 'analytics', 'main');
            const deadlineId = `deadline_${Date.now()}`;

            await updateDoc(analyticsRef, {
                goals: {
                    upcomingDeadlines: [...(await this.getAnalytics())?.goals.upcomingDeadlines || [], { ...deadline, id: deadlineId }],
                },
                lastUpdated: new Date(),
            });
        } catch (error) {
            console.error('❌ Error adding deadline:', error);
            throw error;
        }
    }

    // Add a certificate
    async addCertificate(certificate: Omit<Certificate, 'id'>): Promise<void> {
        try {
            const analyticsRef = doc(db, 'tutors', this.tutorId, 'analytics', 'main');
            const certificateId = `cert_${Date.now()}`;

            await updateDoc(analyticsRef, {
                recognition: {
                    certificates: [...(await this.getAnalytics())?.recognition.certificates || [], { ...certificate, id: certificateId }],
                },
                lastUpdated: new Date(),
            });
        } catch (error) {
            console.error('❌ Error adding certificate:', error);
            throw error;
        }
    }

    // Real-time analytics listener
    onAnalyticsUpdate(callback: (analytics: TutorAnalytics) => void): () => void {
        const analyticsRef = doc(db, 'tutors', this.tutorId, 'analytics', 'main');

        return onSnapshot(analyticsRef, (doc) => {
            if (doc.exists()) {
                const data = doc.data();
                const analytics: TutorAnalytics = {
                    ...data,
                    lastUpdated: data.lastUpdated?.toDate ? data.lastUpdated.toDate() : new Date(),
                } as TutorAnalytics;
                callback(analytics);
            }
        });
    }

    // Calculate and update comparative analytics
    async updateComparativeAnalytics(): Promise<void> {
        try {
            // This would typically involve comparing with other tutors' data
            // For now, we'll set some sample values
            const analyticsRef = doc(db, 'tutors', this.tutorId, 'analytics', 'main');
            await updateDoc(analyticsRef, {
                comparative: {
                    batchPerformanceVsOverall: 5.2, // 5.2% above average
                    studentImprovementVsOtherBatches: 3.8, // 3.8% above average
                    rankingAmongTutors: 2, // 2nd place
                    totalTutors: 15,
                },
                lastUpdated: new Date(),
            });
        } catch (error) {
            console.error('❌ Error updating comparative analytics:', error);
            throw error;
        }
    }

    // Auto-update analytics based on recent activities
    async autoUpdateAnalytics(): Promise<void> {
        try {
            // Fetch recent data from various collections
            const [examsSnapshot, questionsSnapshot] = await Promise.all([
                getDocs(query(collection(db, 'exams'), where('createdBy', '==', this.tutorId))),
                getDocs(query(collection(db, 'questions'), where('createdBy', '==', this.tutorId))),
            ]);

            const totalExamsCreated = examsSnapshot.size;
            const totalQuestionsCreated = questionsSnapshot.size;

            // Update exam analytics
            await this.updateExamAnalytics({
                totalExamsCreated,
                totalExamsAssigned: totalExamsCreated, // Assuming all created exams are assigned
            });

            console.log('✅ Auto-updated tutor analytics');
        } catch (error) {
            console.error('❌ Error auto-updating analytics:', error);
            throw error;
        }
    }
}
