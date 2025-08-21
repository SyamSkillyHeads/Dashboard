// Student Analytics Service
// Handles all analytics data operations for students

import { db } from './firebase';
import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  collection, 
  query, 
  where, 
  getDocs,
  orderBy,
  limit,
  serverTimestamp,
  addDoc
} from 'firebase/firestore';
import { 
  StudentAnalytics, 
  ExamAttempt, 
  StudySession, 
  AttendanceRecord,
  TopicPerformance,
  WeeklyTrend,
  MonthlyTrend
} from './analytics-types';

export class StudentAnalyticsService {
  
  // Get or create analytics for a student
  static async getOrCreateAnalytics(studentId: string): Promise<StudentAnalytics> {
    try {
      const analyticsRef = doc(db, 'students', studentId, 'analytics', 'main');
      const analyticsDoc = await getDoc(analyticsRef);
      
      if (analyticsDoc.exists()) {
        return analyticsDoc.data() as StudentAnalytics;
      } else {
        // Create default analytics structure
        const defaultAnalytics: StudentAnalytics = this.createDefaultAnalytics(studentId);
        await setDoc(analyticsRef, {
          ...defaultAnalytics,
          lastUpdated: serverTimestamp()
        });
        return defaultAnalytics;
      }
    } catch (error) {
      console.error('Error getting/creating analytics:', error);
      throw error;
    }
  }
  
  // Create default analytics structure
  private static createDefaultAnalytics(studentId: string): StudentAnalytics {
    return {
      studentId,
      lastUpdated: new Date(),
      exams: {
        totalAttempted: 0,
        totalCompleted: 0,
        totalPending: 0,
        passCount: 0,
        failCount: 0,
        averageScore: 0,
        highestScore: 0,
        lowestScore: 0,
        totalTimeSpent: 0,
        averageTimePerExam: 0
      },
      performance: {
        weeklyTrends: [],
        monthlyTrends: [],
        improvementRate: 0,
        consistencyIndex: 'stable',
        lastTestImprovement: 0
      },
      topics: {},
      engagement: {
        attendance: {
          totalClasses: 0,
          attendedClasses: 0,
          attendanceRate: 0,
          lastAttendance: new Date()
        },
        assignments: {
          totalAssigned: 0,
          completed: 0,
          pending: 0,
          participationRate: 0
        },
        studyActivity: {
          loginFrequency: 0,
          averageStudyHours: 0,
          lastStudySession: new Date(),
          totalStudyTime: 0
        }
      },
      comparative: {
        batchAverage: 0,
        batchRank: 0,
        batchSize: 0,
        percentile: 0,
        performanceVsBatch: 'at'
      },
      efficiency: {
        attemptsToPass: 0,
        averageTimePerQuestion: 0,
        accuracyRate: 0,
        questionAttempts: 0,
        correctAnswers: 0,
        totalQuestions: 0
      },
      goals: {
        assigned: 0,
        achieved: 0,
        completionRate: 0,
        upcomingDeadlines: [],
        milestones: []
      },
      achievements: [],
      riskIndicators: {
        dropoutRisk: 'low',
        engagementRisk: 'low',
        performanceRisk: 'low',
        riskFactors: []
      }
    };
  }
  
  // Update exam attempt and recalculate analytics
  static async recordExamAttempt(studentId: string, examAttempt: ExamAttempt): Promise<void> {
    try {
      // Store the exam attempt
      const attemptRef = doc(db, 'students', studentId, 'examAttempts', examAttempt.id);
      await setDoc(attemptRef, {
        ...examAttempt,
        recordedAt: serverTimestamp()
      });
      
      // Update analytics
      await this.updateExamAnalytics(studentId, examAttempt);
      
    } catch (error) {
      console.error('Error recording exam attempt:', error);
      throw error;
    }
  }
  
  // Update exam-related analytics
  private static async updateExamAnalytics(studentId: string, examAttempt: ExamAttempt): Promise<void> {
    try {
      const analyticsRef = doc(db, 'students', studentId, 'analytics', 'main');
      const analyticsDoc = await getDoc(analyticsRef);
      
      if (!analyticsDoc.exists()) {
        throw new Error('Analytics not found for student');
      }
      
      const analytics = analyticsDoc.data() as StudentAnalytics;
      
      // Update exam statistics
      if (examAttempt.status === 'completed' && examAttempt.score !== undefined) {
        analytics.exams.totalCompleted++;
        analytics.exams.totalTimeSpent += examAttempt.timeSpent;
        
        if (examAttempt.passed) {
          analytics.exams.passCount++;
        } else {
          analytics.exams.failCount++;
        }
        
        // Update score statistics
        if (analytics.exams.highestScore === 0 || examAttempt.score > analytics.exams.highestScore) {
          analytics.exams.highestScore = examAttempt.score;
        }
        if (analytics.exams.lowestScore === 0 || examAttempt.score < analytics.exams.lowestScore) {
          analytics.exams.lowestScore = examAttempt.score;
        }
        
        // Recalculate average score
        const totalScore = analytics.exams.averageScore * (analytics.exams.totalCompleted - 1) + examAttempt.score;
        analytics.exams.averageScore = totalScore / analytics.exams.totalCompleted;
        
        // Update performance trends
        await this.updatePerformanceTrends(studentId, examAttempt);
      }
      
      analytics.exams.totalAttempted++;
      analytics.exams.averageTimePerExam = analytics.exams.totalTimeSpent / analytics.exams.totalCompleted;
      analytics.lastUpdated = new Date();
      
      // Update risk indicators
      analytics.riskIndicators = this.calculateRiskIndicators(analytics);
      
      await updateDoc(analyticsRef, {
        ...analytics,
        lastUpdated: serverTimestamp()
      });
      
    } catch (error) {
      console.error('Error updating exam analytics:', error);
      throw error;
    }
  }
  
  // Update performance trends
  private static async updatePerformanceTrends(studentId: string, examAttempt: ExamAttempt): Promise<void> {
    try {
      const now = new Date();
      const weekKey = this.getWeekKey(now);
      const monthKey = this.getMonthKey(now);
      
      const analyticsRef = doc(db, 'students', studentId, 'analytics', 'main');
      const analyticsDoc = await getDoc(analyticsRef);
      
      if (!analyticsDoc.exists()) return;
      
      const analytics = analyticsDoc.data() as StudentAnalytics;
      
      // Update weekly trends
      let weeklyTrend = analytics.performance.weeklyTrends.find(t => t.week === weekKey);
      if (!weeklyTrend) {
        weeklyTrend = {
          week: weekKey,
          averageScore: 0,
          examsTaken: 0,
          studyHours: 0,
          attendanceRate: 0
        };
        analytics.performance.weeklyTrends.push(weeklyTrend);
      }
      
      weeklyTrend.examsTaken++;
      weeklyTrend.averageScore = (weeklyTrend.averageScore * (weeklyTrend.examsTaken - 1) + (examAttempt.score || 0)) / weeklyTrend.examsTaken;
      
      // Update monthly trends
      let monthlyTrend = analytics.performance.monthlyTrends.find(t => t.month === monthKey);
      if (!monthlyTrend) {
        monthlyTrend = {
          month: monthKey,
          averageScore: 0,
          examsTaken: 0,
          studyHours: 0,
          attendanceRate: 0,
          improvementRate: 0
        };
        analytics.performance.monthlyTrends.push(monthlyTrend);
      }
      
      monthlyTrend.examsTaken++;
      monthlyTrend.averageScore = (monthlyTrend.averageScore * (monthlyTrend.examsTaken - 1) + (examAttempt.score || 0)) / monthlyTrend.examsTaken;
      
      // Calculate improvement rate
      if (analytics.performance.monthlyTrends.length > 1) {
        const previousMonth = analytics.performance.monthlyTrends[analytics.performance.monthlyTrends.length - 2];
        if (previousMonth.averageScore > 0) {
          monthlyTrend.improvementRate = ((monthlyTrend.averageScore - previousMonth.averageScore) / previousMonth.averageScore) * 100;
        }
      }
      
      // Update consistency index
      analytics.performance.consistencyIndex = this.calculateConsistencyIndex(analytics.performance.monthlyTrends);
      analytics.performance.improvementRate = monthlyTrend.improvementRate;
      
      await updateDoc(analyticsRef, {
        'performance.weeklyTrends': analytics.performance.weeklyTrends,
        'performance.monthlyTrends': analytics.performance.monthlyTrends,
        'performance.consistencyIndex': analytics.performance.consistencyIndex,
        'performance.improvementRate': analytics.performance.improvementRate,
        lastUpdated: serverTimestamp()
      });
      
    } catch (error) {
      console.error('Error updating performance trends:', error);
    }
  }
  
  // Record study session
  static async recordStudySession(studentId: string, studySession: StudySession): Promise<void> {
    try {
      // Store the study session
      const sessionRef = doc(db, 'students', studentId, 'studySessions', studySession.id);
      await setDoc(sessionRef, {
        ...studySession,
        recordedAt: serverTimestamp()
      });
      
      // Update analytics
      await this.updateStudyActivityAnalytics(studentId, studySession);
      
    } catch (error) {
      console.error('Error recording study session:', error);
      throw error;
    }
  }
  
  // Update study activity analytics
  private static async updateStudyActivityAnalytics(studentId: string, studySession: StudySession): Promise<void> {
    try {
      const analyticsRef = doc(db, 'students', studentId, 'analytics', 'main');
      const analyticsDoc = await getDoc(analyticsRef);
      
      if (!analyticsDoc.exists()) return;
      
      const analytics = analyticsDoc.data() as StudentAnalytics;
      
      // Update study time
      analytics.engagement.studyActivity.totalStudyTime += studySession.duration / 60; // Convert to hours
      analytics.engagement.studyActivity.lastStudySession = studySession.startTime;
      
      // Update topic performance
      studySession.topics.forEach(topicName => {
        if (!analytics.topics[topicName]) {
          analytics.topics[topicName] = {
            name: topicName,
            accuracy: 0,
            timeSpent: 0,
            questionsAttempted: 0,
            correctAnswers: 0,
            lastPracticed: studySession.startTime,
            syllabusCompletion: 0,
            strength: 'average'
          };
        }
        
        analytics.topics[topicName].timeSpent += studySession.duration;
        analytics.topics[topicName].lastPracticed = studySession.startTime;
      });
      
      // Update risk indicators
      analytics.riskIndicators = this.calculateRiskIndicators(analytics);
      
      await updateDoc(analyticsRef, {
        'engagement.studyActivity': analytics.engagement.studyActivity,
        topics: analytics.topics,
        'riskIndicators': analytics.riskIndicators,
        lastUpdated: serverTimestamp()
      });
      
    } catch (error) {
      console.error('Error updating study activity analytics:', error);
    }
  }
  
  // Record attendance
  static async recordAttendance(studentId: string, attendance: AttendanceRecord): Promise<void> {
    try {
      // Store the attendance record
      const attendanceRef = doc(db, 'students', studentId, 'attendance', attendance.id);
      await setDoc(attendanceRef, {
        ...attendance,
        recordedAt: serverTimestamp()
      });
      
      // Update analytics
      await this.updateAttendanceAnalytics(studentId, attendance);
      
    } catch (error) {
      console.error('Error recording attendance:', error);
      throw error;
    }
  }
  
  // Update attendance analytics
  private static async updateAttendanceAnalytics(studentId: string, attendance: AttendanceRecord): Promise<void> {
    try {
      const analyticsRef = doc(db, 'students', studentId, 'analytics', 'main');
      const analyticsDoc = await getDoc(analyticsRef);
      
      if (!analyticsDoc.exists()) return;
      
      const analytics = analyticsDoc.data() as StudentAnalytics;
      
      analytics.engagement.attendance.totalClasses++;
      if (attendance.status === 'present') {
        analytics.engagement.attendance.attendedClasses++;
      }
      
      analytics.engagement.attendance.attendanceRate = 
        (analytics.engagement.attendance.attendedClasses / analytics.engagement.attendance.totalClasses) * 100;
      
      analytics.engagement.attendance.lastAttendance = attendance.date;
      
      // Update risk indicators
      analytics.riskIndicators = this.calculateRiskIndicators(analytics);
      
      await updateDoc(analyticsRef, {
        'engagement.attendance': analytics.engagement.attendance,
        'riskIndicators': analytics.riskIndicators,
        lastUpdated: serverTimestamp()
      });
      
    } catch (error) {
      console.error('Error updating attendance analytics:', error);
    }
  }
  
  // Calculate risk indicators
  private static calculateRiskIndicators(analytics: StudentAnalytics) {
    const riskIndicators = {
      dropoutRisk: 'low' as const,
      engagementRisk: 'low' as const,
      performanceRisk: 'low' as const,
      riskFactors: [] as string[]
    };
    
    // Performance risk
    if (analytics.exams.averageScore < 50) {
      riskIndicators.performanceRisk = 'high';
      riskIndicators.riskFactors.push('Low average score');
    } else if (analytics.exams.averageScore < 70) {
      riskIndicators.performanceRisk = 'medium';
      riskIndicators.riskFactors.push('Below average performance');
    }
    
    // Engagement risk
    if (analytics.engagement.attendance.attendanceRate < 60) {
      riskIndicators.engagementRisk = 'high';
      riskIndicators.riskFactors.push('Low attendance rate');
    } else if (analytics.engagement.attendance.attendanceRate < 80) {
      riskIndicators.engagementRisk = 'medium';
      riskIndicators.riskFactors.push('Moderate attendance');
    }
    
    if (analytics.engagement.studyActivity.averageStudyHours < 5) {
      riskIndicators.engagementRisk = 'high';
      riskIndicators.riskFactors.push('Low study time');
    }
    
    // Overall dropout risk
    if (riskIndicators.performanceRisk === 'high' && riskIndicators.engagementRisk === 'high') {
      riskIndicators.dropoutRisk = 'high';
    } else if (riskIndicators.performanceRisk === 'high' || riskIndicators.engagementRisk === 'high') {
      riskIndicators.dropoutRisk = 'medium';
    }
    
    return riskIndicators;
  }
  
  // Calculate consistency index
  private static calculateConsistencyIndex(monthlyTrends: MonthlyTrend[]): 'stable' | 'improving' | 'declining' {
    if (monthlyTrends.length < 2) return 'stable';
    
    const recentTrends = monthlyTrends.slice(-3);
    const improvements = recentTrends.filter(t => t.improvementRate > 0).length;
    const declines = recentTrends.filter(t => t.improvementRate < 0).length;
    
    if (improvements > declines) return 'improving';
    if (declines > improvements) return 'declining';
    return 'stable';
  }
  
  // Helper methods for date keys
  private static getWeekKey(date: Date): string {
    const year = date.getFullYear();
    const week = Math.ceil((date.getTime() - new Date(year, 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000));
    return `${year}-W${week.toString().padStart(2, '0')}`;
  }
  
  private static getMonthKey(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    return `${year}-${month}`;
  }
  
  // Get analytics summary for dashboard
  static async getAnalyticsSummary(studentId: string): Promise<Partial<StudentAnalytics>> {
    try {
      const analytics = await this.getOrCreateAnalytics(studentId);
      
      return {
        exams: analytics.exams,
        performance: {
          improvementRate: analytics.performance.improvementRate,
          consistencyIndex: analytics.performance.consistencyIndex,
          lastTestImprovement: analytics.performance.lastTestImprovement
        },
        engagement: analytics.engagement,
        comparative: analytics.comparative,
        efficiency: analytics.efficiency,
        goals: analytics.goals,
        riskIndicators: analytics.riskIndicators
      };
    } catch (error) {
      console.error('Error getting analytics summary:', error);
      throw error;
    }
  }
  
  // Get topic performance
  static async getTopicPerformance(studentId: string): Promise<TopicPerformance[]> {
    try {
      const analytics = await this.getOrCreateAnalytics(studentId);
      return Object.values(analytics.topics);
    } catch (error) {
      console.error('Error getting topic performance:', error);
      throw error;
    }
  }
  
  // Get performance trends
  static async getPerformanceTrends(studentId: string, period: 'weekly' | 'monthly' = 'monthly'): Promise<WeeklyTrend[] | MonthlyTrend[]> {
    try {
      const analytics = await this.getOrCreateAnalytics(studentId);
      return period === 'weekly' ? analytics.performance.weeklyTrends : analytics.performance.monthlyTrends;
    } catch (error) {
      console.error('Error getting performance trends:', error);
      throw error;
    }
  }
}
