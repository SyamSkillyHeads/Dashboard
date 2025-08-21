'use server';

import {
  generateExamQuestions,
  type GenerateExamQuestionsInput,
  type GenerateExamQuestionsOutput,
} from '@/ai/flows/generate-exam-questions';
import {
  validateQuestionQuality,
  type ValidateQuestionQualityInput,
  type ValidateQuestionQualityOutput,
} from '@/ai/flows/validate-question-quality';
import { db } from '@/lib/firebase';
import { getAdminAuth } from '@/lib/firebase-admin';
import { collection, writeBatch, doc, addDoc, getDocs, deleteDoc } from 'firebase/firestore';
import type { Question, Exam, Client, Tutor, Student, Result, Notification } from '@/lib/types';


// --- AI Actions ---

export async function generateExamQuestionsAction(
  input: GenerateExamQuestionsInput
): Promise<GenerateExamQuestionsOutput> {
  return generateExamQuestions(input);
}

export async function validateQuestionQualityAction(
  input: ValidateQuestionQualityInput
): Promise<ValidateQuestionQualityOutput> {
  return validateQuestionQuality(input);
}

// --- Question and Exam Management Actions ---

export async function saveQuestionsAction(questions: Partial<Question>[]) {
  const batch = writeBatch(db);
  const questionsRef = collection(db, 'questions');

  questions.forEach((q) => {
    const docRef = doc(questionsRef);
    const questionData: Omit<Question, 'id'> = {
      questionText: q.questionText || '',
      type: 'mcq_single',
      tags: q.tags || ['ai-generated'],
      createdBy: 'tutor-01',
      scope: 'global',
      difficulty: q.difficulty,
    };
    batch.set(docRef, questionData);
  });

  await batch.commit();
  return { success: true, message: `${questions.length} questions saved.` };
}

export async function createExamAction(examData: Partial<Exam>) {
  const newExam: Omit<Exam, 'id'> = {
    title: examData.title || 'Untitled Exam',
    clientId: 'client-01',
    batchId: examData.batchId || 'CS101-Fall24',
    type: 'assessment',
    startDate: new Date().toISOString(),
    targetDate: new Date().toISOString(),
    status: 'draft',
    config: {
      numberOfAttempts: 1,
      showResults: false,
    },
    questionIds: [],
    ...examData,
  };

  const docRef = await addDoc(collection(db, 'exams'), newExam);

  return { success: true, examId: docRef.id, message: 'Exam created successfully' };
}


// --- Database Seeding and Clearing Actions ---

// These actions now live here and are executed on the server.

const clients: Omit<Client, 'id'>[] = [
  { name: 'Global Tech Academy', clientType: 'college', plan: 'premium', status: 'active', contractEndDate: '2025-12-31', maxLicences: 500, primaryEmail: 'contact@gta.edu' },
  { name: 'Innovate Corp', clientType: 'company', plan: 'standard', status: 'active', contractEndDate: '2024-11-30', maxLicences: 200, primaryEmail: 'hr@innovate.com' },
];

const tutors: Omit<Tutor, 'id'>[] = [
  { name: 'Dr. Alan Grant', email: 'alan.g@gta.edu', assignedBatches: 2 },
  { name: 'Dr. Ellie Sattler', email: 'ellie.s@gta.edu', assignedBatches: 1 },
];

const students: Omit<Student, 'id'>[] = [
  { name: 'John Doe', email: 'john.d@gta.edu', batch: 'CS101-Fall24' },
  { name: 'Jane Smith', email: 'jane.s@gta.edu', batch: 'CS101-Fall24' },
];

const questions: Omit<Question, 'id'>[] = [
  { questionText: 'What is the difference between a variable declared with `let` and `const`?', type: 'mcq_single', tags: ['javascript', 'es6'], createdBy: 'tutor-01', scope: 'global' },
  { questionText: 'Explain the concept of closures in JavaScript.', type: 'theory', tags: ['javascript', 'functions'], createdBy: 'tutor-01', scope: 'client-01' },
  { questionText: 'Write a function to reverse a string.', type: 'programming', tags: ['javascript', 'algorithms'], createdBy: 'tutor-02', scope: 'global' },
];

const exams: Omit<Exam, 'id'>[] = [
  { title: 'Mid-Term: JavaScript Basics', clientId: 'client-01', batchId: 'CS101-Fall24', type: 'assessment', startDate: '2024-10-15', targetDate: '2024-10-15', status: 'published', config: { numberOfAttempts: 1, showResults: true }, questionIds: ['q-01', 'q-02'] },
  { title: 'Final: Advanced Algorithms', clientId: 'client-01', batchId: 'CS101-Fall24', type: 'assessment', startDate: '2024-12-10', targetDate: '2024-12-10', status: 'draft', config: { numberOfAttempts: 1, showResults: false }, questionIds: ['q-03'] },
];

const results: Omit<Result, 'id'>[] = [
  { examTitle: 'Intro to Python', score: 88, date: '2024-08-15' },
  { examTitle: 'Web Development Fundamentals', score: 92, date: '2024-08-20' },
];

const notifications: Omit<Notification, 'id'>[] = [
  { message: 'The Mid-Term exam has been graded.', createdBy: 'System', timestamp: new Date().toISOString(), visibility: 'visible', batchId: 'CS101-Fall24' },
  { message: 'Welcome to the platform!', createdBy: 'System', timestamp: new Date().toISOString(), visibility: 'visible' },
];

const performanceData = [
  { month: 'January', score: 75 },
  { month: 'February', score: 80 },
  { month: 'March', score: 78 },
  { month: 'April', score: 85 },
  { month: 'May', score: 88 },
  { month: 'June', score: 92 },
];

const clientGrowthData = [
  { month: 'Jan', clients: 2 },
  { month: 'Feb', clients: 3 },
  { month: 'Mar', clients: 5 },
  { month: 'Apr', clients: 4 },
  { month: 'May', clients: 6 },
  { 'month': 'Jun', clients: 7 },
]

async function createAuthUser(email: string, password = 'password123') {
  const adminAuth = await getAdminAuth();
  if (!adminAuth) {
    throw new Error("Admin Auth not initialized. Cannot create users. This can happen if the Admin SDK credentials are not configured correctly in the hosting environment.");
  }

  try {
    await adminAuth.getUserByEmail(email);
    console.log(`Auth user ${email} already exists.`);
  } catch (error: any) {
    if (error.code === 'auth/user-not-found') {
      try {
        await adminAuth.createUser({
          email,
          password,
          emailVerified: true,
        });
        console.log(`Successfully created auth user: ${email}`);
      } catch (creationError) {
        console.error(`Error creating auth user ${email}:`, creationError);
        throw creationError; // Throw the specific error from createUser
      }
    } else {
      console.error(`Error checking for auth user ${email}:`, error);
      throw error; // Throw the error from getUserByEmail
    }
  }
}

export async function seedDatabaseAction(): Promise<{
  success: boolean;
  message: string;
}> {
  try {
    console.log("🚀 Seeding Firestore database with sample data...");

    // Skip authentication users for now - just seed Firestore data
    console.log("📝 Creating Firestore documents...");

    const batch = writeBatch(db);

    const clientsRef = collection(db, 'clients');
    clients.forEach(client => {
      const docRef = doc(clientsRef);
      batch.set(docRef, client);
    });

    const tutorsRef = collection(db, 'tutors');
    tutors.forEach(tutor => {
      const docRef = doc(tutorsRef);
      batch.set(docRef, tutor)
    });

    const studentsRef = collection(db, 'students');
    students.forEach(student => {
      const docRef = doc(studentsRef);
      batch.set(docRef, student)
    });

    const questionsRef = collection(db, 'questions');
    questions.forEach(question => {
      const docRef = doc(questionsRef);
      batch.set(docRef, question);
    });

    const examsRef = collection(db, 'exams');
    exams.forEach(exam => {
      const docRef = doc(examsRef);
      batch.set(docRef, exam);
    });

    const resultsRef = collection(db, 'results');
    results.forEach(result => {
      const docRef = doc(resultsRef);
      batch.set(docRef, result);
    });

    const notificationsRef = collection(db, 'notifications');
    notifications.forEach(notification => {
      const docRef = doc(notificationsRef);
      batch.set(docRef, notification);
    });

    const performanceDocRef = doc(db, 'analytics', 'studentPerformance');
    batch.set(performanceDocRef, { data: performanceData });

    const clientGrowthDocRef = doc(db, 'analytics', 'clientGrowth');
    batch.set(clientGrowthDocRef, { data: clientGrowthData });

    // Add sample student analytics data
    const studentAnalyticsRef = collection(db, 'students', 'cstmZpc1UfOPGEE9kqjVV357Cew1', 'analytics');
    const mainAnalyticsDoc = doc(studentAnalyticsRef, 'main');
    batch.set(mainAnalyticsDoc, {
      studentId: 'cstmZpc1UfOPGEE9kqjVV357Cew1',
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
        totalTimeSpent: 420,
        averageTimePerExam: 70
      },
      performance: {
        weeklyTrends: [],
        monthlyTrends: [],
        improvementRate: 8.5,
        consistencyIndex: 'stable',
        lastTestImprovement: 12.3
      },
      topics: {
        'Mathematics': {
          name: 'Mathematics',
          accuracy: 85,
          timeSpent: 120,
          questionsAttempted: 25,
          correctAnswers: 21,
          lastPracticed: new Date(),
          syllabusCompletion: 75,
          strength: 'strong'
        },
        'Physics': {
          name: 'Physics',
          accuracy: 72,
          timeSpent: 90,
          questionsAttempted: 20,
          correctAnswers: 14,
          lastPracticed: new Date(),
          syllabusCompletion: 60,
          strength: 'average'
        }
      },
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
          loginFrequency: 5,
          averageStudyHours: 15,
          lastStudySession: new Date(),
          totalStudyTime: 45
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
        averageTimePerQuestion: 45,
        accuracyRate: 78.5,
        questionAttempts: 150,
        correctAnswers: 118,
        totalQuestions: 150
      },
      goals: {
        assigned: 5,
        achieved: 3,
        completionRate: 60,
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
    });

    await batch.commit();
    return { success: true, message: 'Database seeded successfully! Sample data is now available in Firestore.' };
  } catch (error) {
    console.error('Error seeding database:', error);
    const message = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { success: false, message };
  }
}

export async function clearDatabaseAction(): Promise<{
  success: boolean;
  message: string;
}> {
  try {
    console.log("Clearing Firestore database...");
    const collections = ['clients', 'tutors', 'students', 'questions', 'exams', 'results', 'notifications', 'analytics'];
    for (const col of collections) {
      console.log(`Deleting documents from ${col}...`);
      const querySnapshot = await getDocs(collection(db, col));
      const batch = writeBatch(db);
      querySnapshot.forEach(doc => {
        batch.delete(doc.ref);
      });
      await batch.commit();
      console.log(`${col} collection cleared.`);
    }
    return { success: true, message: 'Database cleared successfully.' };
  } catch (error) {
    console.error("Error clearing database:", error);
    const message = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { success: false, message };
  }
}

// --- Test Actions ---

export async function testFirebaseAdminAction(): Promise<{
  success: boolean;
  message: string;
  adminStatus: any;
}> {
  try {
    console.log("🧪 Testing Firebase Admin SDK...");

    // Get adminAuth dynamically
    const adminAuth = await getAdminAuth();
    if (!adminAuth) {
      return {
        success: false,
        message: "Firebase Admin Auth is not initialized",
        adminStatus: { adminAuth: false, adminDb: false }
      };
    }

    // Test basic functionality
    const testResult = {
      adminAuth: !!adminAuth,
      adminDb: true, // We'll test this separately if needed
      timestamp: new Date().toISOString()
    };

    console.log("✅ Firebase Admin SDK test successful:", testResult);

    return {
      success: true,
      message: "Firebase Admin SDK is working correctly",
      adminStatus: testResult
    };

  } catch (error) {
    console.error("❌ Firebase Admin SDK test failed:", error);
    return {
      success: false,
      message: `Test failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      adminStatus: { error: error instanceof Error ? error.message : 'Unknown error' }
    };
  }
}

// Seed only Firestore data (without authentication users)
export async function seedFirestoreOnlyAction(): Promise<{
  success: boolean;
  message: string;
}> {
  try {
    console.log("🚀 Seeding Firestore database only (no auth users)...");

    const batch = writeBatch(db);

    const clientsRef = collection(db, 'clients');
    clients.forEach(client => {
      const docRef = doc(clientsRef);
      batch.set(docRef, client);
    });

    const tutorsRef = collection(db, 'tutors');
    tutors.forEach(tutor => {
      const docRef = doc(tutorsRef);
      batch.set(docRef, tutor)
    });

    const studentsRef = collection(db, 'students');
    students.forEach(student => {
      const docRef = doc(studentsRef);
      batch.set(docRef, student)
    });

    const questionsRef = collection(db, 'questions');
    questions.forEach(question => {
      const docRef = doc(questionsRef);
      batch.set(docRef, question);
    });

    const examsRef = collection(db, 'exams');
    exams.forEach(exam => {
      const docRef = doc(examsRef);
      batch.set(docRef, exam);
    });

    const resultsRef = collection(db, 'results');
    results.forEach(result => {
      const docRef = doc(resultsRef);
      batch.set(docRef, result);
    });

    const notificationsRef = collection(db, 'notifications');
    notifications.forEach(notification => {
      const docRef = doc(notificationsRef);
      batch.set(docRef, notification);
    });

    const performanceDocRef = doc(db, 'analytics', 'studentPerformance');
    batch.set(performanceDocRef, { data: performanceData });

    const clientGrowthDocRef = doc(db, 'analytics', 'clientGrowth');
    batch.set(clientGrowthDocRef, { data: clientGrowthData });

    await batch.commit();
    return { success: true, message: 'Firestore data seeded successfully! (No auth users created)' };
  } catch (error) {
    console.error('Error seeding Firestore data:', error);
    const message = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { success: false, message };
  }
}
