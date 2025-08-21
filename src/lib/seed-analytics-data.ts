// Seed Analytics Data
// Creates sample analytics data for students to demonstrate the analytics system

import { db } from './firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { 
  StudentAnalytics, 
  ExamAttempt, 
  StudySession, 
  AttendanceRecord,
  TopicPerformance,
  WeeklyTrend,
  MonthlyTrend,
  GoalDeadline,
  Milestone,
  Achievement
} from './analytics-types';

// Sample student IDs (replace with actual student IDs from your database)
const SAMPLE_STUDENT_IDS = [
  'cstmZpc1UfOPGEE9kqjVV357Cew1', // student@examplify.com
  'student-001',
  'student-002',
  'student-003'
];

// Sample topics for analytics
const SAMPLE_TOPICS = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Computer Science',
  'English',
  'History',
  'Geography'
];

// Generate sample weekly trends
function generateWeeklyTrends(weeks: number = 12): WeeklyTrend[] {
  const trends: WeeklyTrend[] = [];
  const now = new Date();
  
  for (let i = weeks - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - (i * 7));
    
    const weekKey = getWeekKey(date);
    trends.push({
      week: weekKey,
      averageScore: Math.floor(Math.random() * 40) + 60, // 60-100
      examsTaken: Math.floor(Math.random() * 3) + 1,
      studyHours: Math.floor(Math.random() * 20) + 10,
      attendanceRate: Math.floor(Math.random() * 30) + 70 // 70-100
    });
  }
  
  return trends;
}

// Generate sample monthly trends
function generateMonthlyTrends(months: number = 6): MonthlyTrend[] {
  const trends: MonthlyTrend[] = [];
  const now = new Date();
  
  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setMonth(date.getMonth() - i);
    
    const monthKey = getMonthKey(date);
    const avgScore = Math.floor(Math.random() * 40) + 60;
    const improvementRate = i === 0 ? 0 : Math.floor(Math.random() * 20) - 10; // -10 to +10
    
    trends.push({
      month: monthKey,
      averageScore: avgScore,
      examsTaken: Math.floor(Math.random() * 8) + 2,
      studyHours: Math.floor(Math.random() * 80) + 40,
      attendanceRate: Math.floor(Math.random() * 30) + 70,
      improvementRate
    });
  }
  
  return trends;
}

// Generate sample topic performance
function generateTopicPerformance(): { [key: string]: TopicPerformance } {
  const topics: { [key: string]: TopicPerformance } = {};
  
  SAMPLE_TOPICS.forEach(topic => {
    const accuracy = Math.floor(Math.random() * 40) + 60;
    const timeSpent = Math.floor(Math.random() * 300) + 100;
    const questionsAttempted = Math.floor(Math.random() * 50) + 20;
    const correctAnswers = Math.floor((accuracy / 100) * questionsAttempted);
    
    let strength: 'strong' | 'average' | 'weak';
    if (accuracy >= 80) strength = 'strong';
    else if (accuracy >= 65) strength = 'average';
    else strength = 'weak';
    
    topics[topic] = {
      name: topic,
      accuracy,
      timeSpent,
      questionsAttempted,
      correctAnswers,
      lastPracticed: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
      syllabusCompletion: Math.floor(Math.random() * 40) + 60,
      strength
    };
  });
  
  return topics;
}

// Generate sample goals and milestones
function generateGoalsAndMilestones() {
  const upcomingDeadlines: GoalDeadline[] = [
    {
      id: 'goal-001',
      title: 'Complete Mathematics Assignment',
      deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      type: 'assignment',
      status: 'pending',
      priority: 'high'
    },
    {
      id: 'goal-002',
      title: 'Physics Midterm Exam',
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      type: 'exam',
      status: 'pending',
      priority: 'high'
    },
    {
      id: 'goal-003',
      title: 'Chemistry Lab Report',
      deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      type: 'assignment',
      status: 'in-progress',
      priority: 'medium'
    }
  ];
  
  const milestones: Milestone[] = [
    {
      id: 'milestone-001',
      title: 'Complete First Semester',
      description: 'Successfully complete all first semester courses',
      targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      status: 'pending',
      category: 'academic'
    },
    {
      id: 'milestone-002',
      title: 'Achieve 80% Average',
      description: 'Maintain an average score of 80% or higher',
      targetDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      status: 'pending',
      category: 'academic'
    }
  ];
  
  return { upcomingDeadlines, milestones };
}

// Generate sample achievements
function generateAchievements(): Achievement[] {
  return [
    {
      id: 'achievement-001',
      title: 'Perfect Attendance',
      description: 'Attended 100% of classes for a month',
      category: 'participation',
      earnedDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      icon: '🎯',
      points: 100
    },
    {
      id: 'achievement-002',
      title: 'Top Performer',
      description: 'Achieved highest score in Mathematics',
      category: 'academic',
      earnedDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      icon: '🏆',
      points: 150
    },
    {
      id: 'achievement-003',
      title: 'Consistent Learner',
      description: 'Maintained study schedule for 30 days',
      category: 'improvement',
      earnedDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
      icon: '📚',
      points: 75
    }
  ];
}

// Generate sample exam attempts
function generateExamAttempts(studentId: string): ExamAttempt[] {
  const attempts: ExamAttempt[] = [];
  const examTitles = [
    'Mathematics Quiz 1',
    'Physics Midterm',
    'Chemistry Lab Test',
    'Biology Final',
    'Computer Science Assignment',
    'English Literature Test'
  ];
  
  examTitles.forEach((title, index) => {
    const startTime = new Date(Date.now() - (index + 1) * 7 * 24 * 60 * 60 * 1000);
    const duration = Math.floor(Math.random() * 60) + 30; // 30-90 minutes
    const score = Math.floor(Math.random() * 40) + 60; // 60-100
    const passed = score >= 70;
    
    attempts.push({
      id: `attempt-${studentId}-${index}`,
      examId: `exam-${index}`,
      examTitle: title,
      startTime,
      endTime: new Date(startTime.getTime() + duration * 60 * 1000),
      score,
      status: 'completed',
      timeSpent: duration,
      questionsAnswered: Math.floor(Math.random() * 20) + 15,
      totalQuestions: 25,
      passed
    });
  });
  
  return attempts;
}

// Generate sample study sessions
function generateStudySessions(studentId: string): StudySession[] {
  const sessions: StudySession[] = [];
  const activities = ['reading', 'practicing', 'reviewing', 'testing'];
  
  for (let i = 0; i < 20; i++) {
    const startTime = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const duration = Math.floor(Math.random() * 120) + 30; // 30-150 minutes
    const topics = SAMPLE_TOPICS.slice(0, Math.floor(Math.random() * 3) + 1);
    const efficiency = Math.floor(Math.random() * 40) + 60; // 60-100
    
    sessions.push({
      id: `session-${studentId}-${i}`,
      startTime,
      endTime: new Date(startTime.getTime() + duration * 60 * 1000),
      duration,
      topics,
      activity: activities[Math.floor(Math.random() * activities.length)] as any,
      efficiency
    });
  }
  
  return sessions;
}

// Generate sample attendance records
function generateAttendanceRecords(studentId: string): AttendanceRecord[] {
  const records: AttendanceRecord[] = [];
  const classNames = [
    'Mathematics Lecture',
    'Physics Lab',
    'Chemistry Tutorial',
    'Biology Seminar',
    'Computer Science Workshop'
  ];
  
  for (let i = 0; i < 30; i++) {
    const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const status = Math.random() > 0.1 ? 'present' : (Math.random() > 0.5 ? 'late' : 'absent');
    const duration = Math.floor(Math.random() * 60) + 45; // 45-105 minutes
    const participation = Math.floor(Math.random() * 40) + 60; // 60-100
    
    records.push({
      id: `attendance-${studentId}-${i}`,
      classId: `class-${Math.floor(Math.random() * classNames.length)}`,
      className: classNames[Math.floor(Math.random() * classNames.length)],
      date,
      status,
      duration,
      participation
    });
  }
  
  return records;
}

// Helper functions
function getWeekKey(date: Date): string {
  const year = date.getFullYear();
  const week = Math.ceil((date.getTime() - new Date(year, 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000));
  return `${year}-W${week.toString().padStart(2, '0')}`;
}

function getMonthKey(date: Date): string {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  return `${year}-${month}`;
}

// Main seeding function
export async function seedAnalyticsData(studentId?: string) {
  try {
    const studentIds = studentId ? [studentId] : SAMPLE_STUDENT_IDS;
    
    for (const id of studentIds) {
      console.log(`Seeding analytics data for student: ${id}`);
      
      // Create analytics document
      const analytics: StudentAnalytics = {
        studentId: id,
        lastUpdated: new Date(),
        exams: {
          totalAttempted: 6,
          totalCompleted: 6,
          totalPending: 2,
          passCount: 5,
          failCount: 1,
          averageScore: 78.5,
          highestScore: 95,
          lowestScore: 62,
          totalTimeSpent: 420, // 7 hours
          averageTimePerExam: 70
        },
        performance: {
          weeklyTrends: generateWeeklyTrends(),
          monthlyTrends: generateMonthlyTrends(),
          improvementRate: 8.5,
          consistencyIndex: 'improving',
          lastTestImprovement: 12.3
        },
        topics: generateTopicPerformance(),
        engagement: {
          attendance: {
            totalClasses: 30,
            attendedClasses: 27,
            attendanceRate: 90,
            lastAttendance: new Date()
          },
          assignments: {
            totalAssigned: 8,
            completed: 6,
            pending: 2,
            participationRate: 75
          },
          studyActivity: {
            loginFrequency: 5, // per week
            averageStudyHours: 15, // per week
            lastStudySession: new Date(),
            totalStudyTime: 45 // hours
          }
        },
        comparative: {
          batchAverage: 75.2,
          batchRank: 3,
          batchSize: 25,
          percentile: 88,
          performanceVsBatch: 'above'
        },
        efficiency: {
          attemptsToPass: 1.2,
          averageTimePerQuestion: 45, // seconds
          accuracyRate: 78.5,
          questionAttempts: 150,
          correctAnswers: 118,
          totalQuestions: 150
        },
        goals: {
          assigned: 5,
          achieved: 3,
          completionRate: 60,
          ...generateGoalsAndMilestones()
        },
        achievements: generateAchievements(),
        riskIndicators: {
          dropoutRisk: 'low',
          engagementRisk: 'low',
          performanceRisk: 'low',
          riskFactors: []
        }
      };
      
      // Save analytics
      await setDoc(doc(db, 'students', id, 'analytics', 'main'), {
        ...analytics,
        lastUpdated: serverTimestamp()
      });
      
      // Save exam attempts
      const examAttempts = generateExamAttempts(id);
      for (const attempt of examAttempts) {
        await setDoc(doc(db, 'students', id, 'examAttempts', attempt.id), {
          ...attempt,
          recordedAt: serverTimestamp()
        });
      }
      
      // Save study sessions
      const studySessions = generateStudySessions(id);
      for (const session of studySessions) {
        await setDoc(doc(db, 'students', id, 'studySessions', session.id), {
          ...session,
          recordedAt: serverTimestamp()
        });
      }
      
      // Save attendance records
      const attendanceRecords = generateAttendanceRecords(id);
      for (const record of attendanceRecords) {
        await setDoc(doc(db, 'students', id, 'attendance', record.id), {
          ...record,
          recordedAt: serverTimestamp()
        });
      }
      
      console.log(`✅ Analytics data seeded for student: ${id}`);
    }
    
    console.log('🎉 All analytics data seeded successfully!');
    return { success: true, message: 'Analytics data seeded successfully' };
    
  } catch (error) {
    console.error('❌ Error seeding analytics data:', error);
    return { success: false, error: error.message };
  }
}

// Seed data for a specific student
export async function seedStudentAnalytics(studentId: string) {
  return await seedAnalyticsData(studentId);
}
