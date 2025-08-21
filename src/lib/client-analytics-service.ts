import { db } from './firebase';
import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, onSnapshot } from 'firebase/firestore';
import { ClientAnalytics, TutorPerformanceSummary, BatchPerformanceSummary, TopStudentSummary, StrugglingStudentSummary } from './analytics-types';

export class ClientAnalyticsService {
  private clientId: string;

  constructor(clientId: string) {
    this.clientId = clientId;
  }

  // Initialize analytics for a client
  async initializeAnalytics(): Promise<void> {
    try {
      const analyticsRef = doc(db, 'clients', this.clientId, 'analytics', 'main');
      const analyticsDoc = await getDoc(analyticsRef);

      if (!analyticsDoc.exists()) {
        // Create initial analytics structure
        const initialAnalytics: ClientAnalytics = {
          clientId: this.clientId,
          lastUpdated: new Date(),
          overview: {
            totalTutors: 0,
            totalBatches: 0,
            totalStudents: 0,
            growthTrends: {
              newTutorsThisMonth: 0,
              newStudentsThisMonth: 0,
              monthlyGrowth: []
            }
          },
          tutorAnalytics: {
            totalTutors: 0,
            activeTutors: 0,
            inactiveTutors: 0,
            tutorPerformance: [],
            averageBatchPerformance: 0,
            averageStudentImprovement: 0,
            tutorEffectiveness: []
          },
          batchAnalytics: {
            totalBatches: 0,
            activeBatches: 0,
            completedBatches: 0,
            batchPerformance: [],
            averageAttendance: 0,
            dropoutAlerts: []
          },
          studentAnalytics: {
            totalStudents: 0,
            averageExamScore: 0,
            passFailRatio: {
              passCount: 0,
              failCount: 0,
              passRate: 0
            },
            topPerformers: [],
            strugglingStudents: [],
            averageAttendance: 0,
            progressTrends: []
          },
          examAnalytics: {
            totalExams: 0,
            totalAssignments: 0,
            averageParticipationRate: 0,
            averageExamScore: 0,
            assignmentCompletionRate: 0,
            examResults: []
          },
          comparativeAnalytics: {
            overallPerformance: 0,
            monthlyGrowth: {
              batches: 0,
              tutors: 0,
              students: 0
            },
            averageEngagementIndex: 0,
            performanceTrends: []
          },
          goals: {
            totalGoals: 0,
            achievedGoals: 0,
            achievementRate: 0,
            currentGoals: [],
            completedGoals: []
          },
          otherAnalytics: {
            tutorRetentionRate: 0,
            studentRetentionRate: 0,
            certificates: [],
            recognition: []
          }
        };

        await setDoc(analyticsRef, initialAnalytics);
        console.log('✅ Initial client analytics created');
      }
    } catch (error) {
      console.error('❌ Error initializing client analytics:', error);
      throw error;
    }
  }

  // Get current analytics
  async getAnalytics(): Promise<ClientAnalytics | null> {
    try {
      const analyticsRef = doc(db, 'clients', this.clientId, 'analytics', 'main');
      const analyticsDoc = await getDoc(analyticsRef);

      if (analyticsDoc.exists()) {
        return analyticsDoc.data() as ClientAnalytics;
      }
      return null;
    } catch (error) {
      console.error('❌ Error getting client analytics:', error);
      return null;
    }
  }

  // Auto-update analytics based on current data
  async autoUpdateAnalytics(): Promise<void> {
    try {
      console.log('🔄 Auto-updating client analytics...');

      // Fetch current data from all collections
      const tutors = await this.fetchTutors();
      const batches = await this.fetchBatches();
      const students = await this.fetchStudents();
      const exams = await this.fetchExams();

      // Calculate analytics
      const analytics = await this.calculateAnalytics(tutors, batches, students, exams);

      // Update Firebase
      const analyticsRef = doc(db, 'clients', this.clientId, 'analytics', 'main');
      await updateDoc(analyticsRef, {
        ...analytics,
        lastUpdated: new Date()
      });

      console.log('✅ Client analytics updated successfully');
    } catch (error) {
      console.error('❌ Error auto-updating analytics:', error);
      throw error;
    }
  }

  // Fetch tutors for this client
  private async fetchTutors(): Promise<any[]> {
    try {
      const tutorsRef = collection(db, 'tutors');
      const q = query(tutorsRef, where('clientId', '==', this.clientId));
      const snapshot = await getDocs(q);

      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error fetching tutors:', error);
      return [];
    }
  }

  // Fetch batches for this client
  private async fetchBatches(): Promise<any[]> {
    try {
      const batchesRef = collection(db, 'batches');
      const q = query(batchesRef, where('clientId', '==', this.clientId));
      const snapshot = await getDocs(q);

      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error fetching batches:', error);
      return [];
    }
  }

  // Fetch students for this client
  private async fetchStudents(): Promise<any[]> {
    try {
      const studentsRef = collection(db, 'students');
      const q = query(studentsRef, where('clientId', '==', this.clientId));
      const snapshot = await getDocs(q);

      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error fetching students:', error);
      return [];
    }
  }

  // Fetch exams for this client
  private async fetchExams(): Promise<any[]> {
    try {
      const examsRef = collection(db, 'exams');
      const q = query(examsRef, where('clientId', '==', this.clientId));
      const snapshot = await getDocs(q);

      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error fetching exams:', error);
      return [];
    }
  }

  // Calculate analytics from raw data
  private async calculateAnalytics(tutors: any[], batches: any[], students: any[], exams: any[]): Promise<Partial<ClientAnalytics>> {
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    // Calculate overview metrics
    const overview = {
      totalTutors: tutors.length,
      totalBatches: batches.length,
      totalStudents: students.length,
      growthTrends: {
        newTutorsThisMonth: tutors.filter(t => this.isThisMonth(t.joinDate)).length,
        newStudentsThisMonth: students.filter(s => this.isThisMonth(s.joinDate)).length,
        monthlyGrowth: this.calculateMonthlyGrowth(tutors, batches, students)
      }
    };

    // Calculate tutor analytics
    const tutorAnalytics = {
      totalTutors: tutors.length,
      activeTutors: tutors.filter(t => t.status === 'active').length,
      inactiveTutors: tutors.filter(t => t.status === 'inactive').length,
      tutorPerformance: this.calculateTutorPerformance(tutors, batches, students),
      averageBatchPerformance: this.calculateAverageBatchPerformance(batches),
      averageStudentImprovement: this.calculateAverageStudentImprovement(students),
      tutorEffectiveness: this.calculateTutorEffectiveness(tutors, batches, students)
    };

    // Calculate batch analytics
    const batchAnalytics = {
      totalBatches: batches.length,
      activeBatches: batches.filter(b => b.status === 'active').length,
      completedBatches: batches.filter(b => b.status === 'completed').length,
      batchPerformance: this.calculateBatchPerformance(batches, students),
      averageAttendance: this.calculateAverageAttendance(students),
      dropoutAlerts: this.calculateDropoutAlerts(batches, students)
    };

    // Calculate student analytics
    const studentAnalytics = {
      totalStudents: students.length,
      averageExamScore: this.calculateAverageScore(students), // Fixed: use calculateAverageScore for students
      passFailRatio: this.calculatePassFailRatio(students),
      topPerformers: this.calculateTopPerformers(students),
      strugglingStudents: this.calculateStrugglingStudents(students),
      averageAttendance: this.calculateAverageAttendance(students),
      progressTrends: this.calculateStudentProgressTrends(students)
    };

    // Calculate exam analytics
    const examAnalytics = {
      totalExams: exams.length,
      totalAssignments: this.calculateTotalAssignments(exams),
      averageParticipationRate: this.calculateAverageParticipationRate(exams),
      averageExamScore: this.calculateOverallAverageExamScore(exams), // Fixed: use new method for exams
      assignmentCompletionRate: this.calculateAssignmentCompletionRate(exams),
      examResults: this.calculateExamResults(exams)
    };

    return {
      overview,
      tutorAnalytics,
      batchAnalytics,
      studentAnalytics,
      examAnalytics
    };
  }

  // Helper methods for calculations
  private isThisMonth(date: any): boolean {
    if (!date) return false;
    const d = new Date(date);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }

  private calculateMonthlyGrowth(tutors: any[], batches: any[], students: any[]): any[] {
    // Generate last 6 months of growth data
    const months = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStr = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;

      months.push({
        month: monthStr,
        newTutors: tutors.filter(t => this.isInMonth(t.joinDate, month)).length,
        newStudents: students.filter(s => this.isInMonth(s.joinDate, month)).length,
        newBatches: batches.filter(b => this.isInMonth(b.startDate, month)).length
      });
    }

    return months;
  }

  private isInMonth(date: any, month: Date): boolean {
    if (!date) return false;
    const d = new Date(date);
    return d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear();
  }

  private calculateTutorPerformance(tutors: any[], batches: any[], students: any[]): TutorPerformanceSummary[] {
    return tutors.map(tutor => {
      const tutorBatches = batches.filter(b => b.tutorId === tutor.id);
      const tutorStudents = students.filter(s => s.tutorId === tutor.id);

      return {
        tutorId: tutor.id,
        tutorName: tutor.name || 'Unknown',
        subject: tutor.subject || 'General',
        totalBatches: tutorBatches.length,
        totalStudents: tutorStudents.length,
        averageBatchScore: this.calculateAverageScore(tutorStudents),
        averageStudentImprovement: this.calculateAverageImprovement(tutorStudents),
        engagementScore: this.calculateEngagementScore(tutor),
        status: tutor.status || 'active',
        lastActivity: tutor.lastActivity || new Date()
      };
    });
  }

  private calculateAverageScore(students: any[]): number {
    if (students.length === 0) return 0;
    const total = students.reduce((sum, s) => sum + (s.currentScore || 0), 0);
    return Math.round((total / students.length) * 10) / 10;
  }

  private calculateAverageImprovement(students: any[]): number {
    if (students.length === 0) return 0;
    const total = students.reduce((sum, s) => sum + (s.improvementRate || 0), 0);
    return Math.round((total / students.length) * 10) / 10;
  }

  private calculateEngagementScore(tutor: any): number {
    // Simple engagement calculation based on available data
    let score = 50; // Base score

    if (tutor.lastActivity) {
      const daysSinceActivity = (Date.now() - new Date(tutor.lastActivity).getTime()) / (1000 * 60 * 60 * 24);
      if (daysSinceActivity < 7) score += 30;
      else if (daysSinceActivity < 30) score += 15;
    }

    if (tutor.status === 'active') score += 20;

    return Math.min(100, score);
  }

  private calculateAverageBatchPerformance(batches: any[]): number {
    if (batches.length === 0) return 0;
    const total = batches.reduce((sum, b) => sum + (b.averageScore || 0), 0);
    return Math.round((total / batches.length) * 10) / 10;
  }

  private calculateAverageStudentImprovement(students: any[]): number {
    return this.calculateAverageImprovement(students);
  }

  private calculateTutorEffectiveness(tutors: any[], batches: any[], students: any[]): any[] {
    return tutors.map(tutor => {
      const tutorBatches = batches.filter(b => b.tutorId === tutor.id);
      const tutorStudents = students.filter(s => s.tutorId === tutor.id);

      const effectivenessScore = this.calculateEffectivenessScore(tutor, tutorBatches, tutorStudents);

      return {
        tutorId: tutor.id,
        tutorName: tutor.name || 'Unknown',
        effectivenessScore,
        strengths: this.identifyStrengths(tutor, tutorBatches, tutorStudents),
        areasForImprovement: this.identifyAreasForImprovement(tutor, tutorBatches, tutorStudents),
        studentSatisfaction: this.calculateStudentSatisfaction(tutorStudents),
        batchCompletionRate: this.calculateBatchCompletionRate(tutorBatches)
      };
    });
  }

  private calculateEffectivenessScore(tutor: any, batches: any[], students: any[]): number {
    let score = 50;

    // Batch performance
    if (batches.length > 0) {
      const avgBatchScore = this.calculateAverageScore(students);
      if (avgBatchScore >= 80) score += 20;
      else if (avgBatchScore >= 60) score += 10;
    }

    // Student improvement
    const avgImprovement = this.calculateAverageImprovement(students);
    if (avgImprovement > 0) score += 15;

    // Activity
    if (tutor.status === 'active') score += 15;

    return Math.min(100, score);
  }

  private identifyStrengths(tutor: any, batches: any[], students: any[]): string[] {
    const strengths = [];

    if (batches.length > 0) strengths.push('Batch Management');
    if (students.length > 0) strengths.push('Student Engagement');
    if (tutor.status === 'active') strengths.push('Active Participation');

    return strengths;
  }

  private identifyAreasForImprovement(tutor: any, batches: any[], students: any[]): string[] {
    const areas = [];

    if (students.length === 0) areas.push('Student Recruitment');
    if (batches.length === 0) areas.push('Batch Creation');

    return areas;
  }

  private calculateStudentSatisfaction(students: any[]): number {
    if (students.length === 0) return 0;
    // Simple satisfaction calculation based on attendance and scores
    const avgAttendance = students.reduce((sum, s) => sum + (s.attendanceRate || 0), 0) / students.length;
    const avgScore = this.calculateAverageScore(students);

    return Math.round((avgAttendance + avgScore) / 2);
  }

  private calculateBatchCompletionRate(batches: any[]): number {
    if (batches.length === 0) return 0;
    const completed = batches.filter(b => b.status === 'completed').length;
    return Math.round((completed / batches.length) * 100);
  }

  private calculateBatchPerformance(batches: any[], students: any[]): BatchPerformanceSummary[] {
    return batches.map(batch => {
      const batchStudents = students.filter(s => s.batchId === batch.id);

      return {
        batchId: batch.id,
        batchName: batch.name || `Batch ${batch.id}`,
        tutorId: batch.tutorId || 'unknown',
        tutorName: batch.tutorName || 'Unknown',
        totalStudents: batchStudents.length,
        averageScore: this.calculateAverageScore(batchStudents),
        completionRate: batch.completionRate || 0,
        attendanceRate: this.calculateAverageAttendance(batchStudents),
        status: batch.status || 'active',
        startDate: batch.startDate || new Date(),
        endDate: batch.endDate
      };
    });
  }

  private calculateAverageAttendance(students: any[]): number {
    if (students.length === 0) return 0;
    const total = students.reduce((sum, s) => sum + (s.attendanceRate || 0), 0);
    return Math.round((total / students.length) * 10) / 10;
  }

  private calculateDropoutAlerts(batches: any[], students: any[]): any[] {
    const alerts = [];

    batches.forEach(batch => {
      const batchStudents = students.filter(s => s.batchId === batch.id);
      if (batchStudents.length === 0) return;

      const dropoutRate = this.calculateDropoutRate(batchStudents);
      if (dropoutRate > 20) { // Alert if dropout rate > 20%
        alerts.push({
          batchId: batch.id,
          batchName: batch.name || `Batch ${batch.id}`,
          tutorId: batch.tutorId || 'unknown',
          tutorName: batch.tutorName || 'Unknown',
          riskLevel: dropoutRate > 40 ? 'high' : dropoutRate > 25 ? 'medium' : 'low',
          riskFactors: ['High dropout rate'],
          dropoutRate: Math.round(dropoutRate),
          recommendedActions: ['Review batch content', 'Increase student engagement', 'Provide additional support']
        });
      }
    });

    return alerts;
  }

  private calculateDropoutRate(students: any[]): number {
    if (students.length === 0) return 0;
    const inactive = students.filter(s => s.status === 'inactive' || s.status === 'dropped').length;
    return Math.round((inactive / students.length) * 100);
  }

  private calculatePassFailRatio(students: any[]): any {
    if (students.length === 0) return { passCount: 0, failCount: 0, passRate: 0 };

    const passCount = students.filter(s => (s.currentScore || 0) >= 60).length;
    const failCount = students.length - passCount;
    const passRate = Math.round((passCount / students.length) * 100);

    return { passCount, failCount, passRate };
  }

  private calculateTopPerformers(students: any[]): TopStudentSummary[] {
    return students
      .filter(s => (s.currentScore || 0) >= 80)
      .sort((a, b) => (b.currentScore || 0) - (a.currentScore || 0))
      .slice(0, 5)
      .map(s => ({
        studentId: s.id,
        studentName: s.name || 'Unknown',
        batchId: s.batchId || 'unknown',
        batchName: s.batchName || 'Unknown Batch',
        currentScore: s.currentScore || 0,
        improvementRate: s.improvementRate || 0,
        attendanceRate: s.attendanceRate || 0,
        achievements: ['High Performance', 'Consistent Attendance']
      }));
  }

  private calculateStrugglingStudents(students: any[]): StrugglingStudentSummary[] {
    return students
      .filter(s => (s.currentScore || 0) < 60)
      .sort((a, b) => (a.currentScore || 0) - (b.currentScore || 0))
      .slice(0, 5)
      .map(s => ({
        studentId: s.id,
        studentName: s.name || 'Unknown',
        batchId: s.batchId || 'unknown',
        batchName: s.batchName || 'Unknown Batch',
        currentScore: s.currentScore || 0,
        riskLevel: (s.currentScore || 0) < 40 ? 'high' : (s.currentScore || 0) < 50 ? 'medium' : 'low',
        riskFactors: ['Low performance score'],
        recommendedSupport: ['Additional tutoring', 'Study group formation', 'Regular progress monitoring']
      }));
  }

  private calculateStudentProgressTrends(students: any[]): any[] {
    // Generate mock progress trends for now
    const months = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStr = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;

      months.push({
        month: monthStr,
        averageScore: Math.floor(Math.random() * 20) + 70, // 70-90 range
        averageAttendance: Math.floor(Math.random() * 15) + 80, // 80-95 range
        improvementRate: Math.floor(Math.random() * 10) + 5, // 5-15 range
        engagementIndex: Math.floor(Math.random() * 20) + 70 // 70-90 range
      });
    }

    return months;
  }

  private calculateTotalAssignments(exams: any[]): number {
    return exams.reduce((sum, e) => sum + (e.assignments?.length || 0), 0);
  }

  private calculateAverageParticipationRate(exams: any[]): number {
    if (exams.length === 0) return 0;
    const total = exams.reduce((sum, e) => sum + (e.participationRate || 0), 0);
    return Math.round((total / exams.length) * 10) / 10;
  }

  private calculateAssignmentCompletionRate(exams: any[]): number {
    if (exams.length === 0) return 0;
    const total = exams.reduce((sum, e) => sum + (e.completionRate || 0), 0);
    return Math.round((total / exams.length) * 10) / 10;
  }

  private calculateExamResults(exams: any[]): any[] {
    return exams.map(exam => ({
      examId: exam.id,
      examTitle: exam.title || 'Untitled Exam',
      batchId: exam.batchId || 'unknown',
      totalStudents: exam.totalStudents || 0,
      participants: exam.participants || 0,
      averageScore: exam.averageScore || 0,
      passRate: exam.passRate || 0,
      completionDate: exam.completionDate || new Date()
    }));
  }

  private calculateOverallAverageExamScore(exams: any[]): number {
    if (exams.length === 0) return 0;
    const total = exams.reduce((sum, e) => sum + (e.averageScore || 0), 0);
    return Math.round((total / exams.length) * 10) / 10;
  }

  // Listen for real-time updates
  onAnalyticsUpdate(callback: (analytics: ClientAnalytics) => void): () => void {
    const analyticsRef = doc(db, 'clients', this.clientId, 'analytics', 'main');

    return onSnapshot(analyticsRef, (doc) => {
      if (doc.exists()) {
        callback(doc.data() as ClientAnalytics);
      }
    });
  }
}
