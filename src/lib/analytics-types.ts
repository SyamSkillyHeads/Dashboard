// Student Analytics Types
// Comprehensive analytics data structure for student performance tracking

export interface StudentAnalytics {
  studentId: string;
  lastUpdated: Date;

  // Exams & Tests
  exams: {
    totalAttempted: number;
    totalCompleted: number;
    totalPending: number;
    passCount: number;
    failCount: number;
    averageScore: number;
    highestScore: number;
    lowestScore: number;
    totalTimeSpent: number; // in minutes
    averageTimePerExam: number;
  };

  // Performance Trends
  performance: {
    weeklyTrends: WeeklyTrend[];
    monthlyTrends: MonthlyTrend[];
    improvementRate: number; // percentage
    consistencyIndex: 'stable' | 'improving' | 'declining';
    lastTestImprovement: number; // percentage
  };

  // Topic/Subject Analytics
  topics: {
    [topicName: string]: TopicPerformance;
  };

  // Engagement Analytics
  engagement: {
    attendance: {
      totalClasses: number;
      attendedClasses: number;
      attendanceRate: number;
      lastAttendance: Date;
    };
    assignments: {
      totalAssigned: number;
      completed: number;
      pending: number;
      participationRate: number;
    };
    studyActivity: {
      loginFrequency: number; // logins per week
      averageStudyHours: number; // per week
      lastStudySession: Date;
      totalStudyTime: number; // in hours
    };
  };

  // Comparative Analytics
  comparative: {
    batchAverage: number;
    batchRank: number;
    batchSize: number;
    percentile: number;
    performanceVsBatch: 'above' | 'at' | 'below';
  };

  // Learning Efficiency
  efficiency: {
    attemptsToPass: number;
    averageTimePerQuestion: number; // in seconds
    accuracyRate: number; // percentage
    questionAttempts: number;
    correctAnswers: number;
    totalQuestions: number;
  };

  // Goals & Targets
  goals: {
    assigned: number;
    achieved: number;
    completionRate: number;
    upcomingDeadlines: GoalDeadline[];
    milestones: Milestone[];
  };

  // Achievements & Certificates
  achievements: Achievement[];

  // Risk Indicators
  riskIndicators: {
    dropoutRisk: 'low' | 'medium' | 'high';
    engagementRisk: 'low' | 'medium' | 'high';
    performanceRisk: 'low' | 'medium' | 'high';
    riskFactors: string[];
  };
}

export interface WeeklyTrend {
  week: string; // "2024-W01" format
  averageScore: number;
  examsTaken: number;
  studyHours: number;
  attendanceRate: number;
}

export interface MonthlyTrend {
  month: string; // "2024-01" format
  averageScore: number;
  examsTaken: number;
  studyHours: number;
  attendanceRate: number;
  improvementRate: number;
}

export interface TopicPerformance {
  name: string;
  accuracy: number; // percentage
  timeSpent: number; // in minutes
  questionsAttempted: number;
  correctAnswers: number;
  lastPracticed: Date;
  syllabusCompletion: number; // percentage
  strength: 'strong' | 'average' | 'weak';
}

export interface GoalDeadline {
  id: string;
  title: string;
  deadline: Date;
  type: 'exam' | 'assignment' | 'milestone';
  status: 'pending' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  targetDate: Date;
  achievedDate?: Date;
  status: 'pending' | 'achieved';
  category: 'academic' | 'skill' | 'certification';
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: 'academic' | 'participation' | 'improvement' | 'excellence';
  earnedDate: Date;
  icon?: string;
  points?: number;
}

export interface ExamAttempt {
  id: string;
  examId: string;
  examTitle: string;
  startTime: Date;
  endTime?: Date;
  score?: number;
  status: 'in-progress' | 'completed' | 'abandoned';
  timeSpent: number; // in minutes
  questionsAnswered: number;
  totalQuestions: number;
  passed: boolean;
}

export interface StudySession {
  id: string;
  startTime: Date;
  endTime?: Date;
  duration: number; // in minutes
  topics: string[];
  activity: 'reading' | 'practicing' | 'reviewing' | 'testing';
  efficiency: number; // 0-100 scale
}

export interface AttendanceRecord {
  id: string;
  classId: string;
  className: string;
  date: Date;
  status: 'present' | 'absent' | 'late';
  duration: number; // in minutes
  participation: number; // 0-100 scale
}

// Tutor Analytics Types
export interface TutorAnalytics {
  tutorId: string;
  lastUpdated: Date;

  // Batch Management Analytics
  batchManagement: {
    totalBatches: number;
    activeBatches: number;
    completedBatches: number;
    totalStudents: number;
    averageStudentsPerBatch: number;
    batchPerformanceAverages: {
      averageScore: number;
      completionRate: number;
      attendanceRate: number;
    };
  };

  // Student Performance Monitoring
  studentPerformance: {
    totalStudents: number;
    topPerformers: StudentPerformanceSummary[];
    strugglingStudents: StudentPerformanceSummary[];
    averageImprovement: number;
    dropoutAlerts: DropoutAlert[];
    lowEngagementAlerts: EngagementAlert[];
  };

  // Exam & Assignment Analytics
  examAnalytics: {
    totalExamsCreated: number;
    totalExamsAssigned: number;
    averageParticipationRate: number;
    averageStudentScore: number;
    assignmentCompletionRate: number;
    projectCompletionRate: number;
  };

  // Engagement & Teaching Activity
  teachingActivity: {
    totalClassesConducted: number;
    onlineClasses: number;
    offlineClasses: number;
    averageAttendanceRate: number;
    totalTeachingHours: number;
    averageTeachingHoursPerWeek: number;
    averageResponseTime: number; // in hours
    assignmentGradingTime: number; // in hours
  };

  // Comparative Analytics
  comparative: {
    batchPerformanceVsOverall: number; // percentage difference
    studentImprovementVsOtherBatches: number;
    rankingAmongTutors: number;
    totalTutors: number;
  };

  // Goals & Targets
  goals: {
    syllabusCompletionTarget: number;
    currentSyllabusCompletion: number;
    attendanceTarget: number;
    currentAttendanceRate: number;
    milestones: Milestone[];
    upcomingDeadlines: Deadline[];
  };

  // Recognition & Consistency
  recognition: {
    certificates: Certificate[];
    performanceRating: number;
    studentFeedbackRating: number;
    consistencyIndex: 'improving' | 'stable' | 'declining';
  };
}

export interface StudentPerformanceSummary {
  studentId: string;
  studentName: string;
  currentScore: number;
  improvementRate: number;
  attendanceRate: number;
  lastExamScore: number;
  riskLevel: 'low' | 'medium' | 'high';
}

export interface DropoutAlert {
  studentId: string;
  studentName: string;
  riskLevel: 'low' | 'medium' | 'high';
  riskFactors: string[];
  lastActivity: Date;
  recommendedActions: string[];
}

export interface EngagementAlert {
  studentId: string;
  studentName: string;
  engagementScore: number;
  missedAssignments: number;
  lowAttendance: boolean;
  lastParticipation: Date;
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  achieved: boolean;
  achievedDate?: Date;
  targetDate: Date;
  category: 'syllabus' | 'attendance' | 'performance' | 'engagement';
}

export interface Deadline {
  id: string;
  title: string;
  description: string;
  dueDate: Date;
  priority: 'low' | 'medium' | 'high';
  category: 'syllabus' | 'assignment' | 'exam' | 'report';
}

export interface Certificate {
  id: string;
  title: string;
  description: string;
  issuedDate: Date;
  issuer: string;
  category: 'performance' | 'attendance' | 'innovation' | 'leadership';
}

// Client Admin Analytics Types
export interface ClientAnalytics {
  clientId: string;
  lastUpdated: Date;
  
  // Client Overview
  overview: {
    totalTutors: number;
    totalBatches: number;
    totalStudents: number;
    growthTrends: {
      newTutorsThisMonth: number;
      newStudentsThisMonth: number;
      monthlyGrowth: MonthlyGrowth[];
    };
  };
  
  // Tutor Analytics
  tutorAnalytics: {
    totalTutors: number;
    activeTutors: number;
    inactiveTutors: number;
    tutorPerformance: TutorPerformanceSummary[];
    averageBatchPerformance: number;
    averageStudentImprovement: number;
    tutorEffectiveness: TutorEffectiveness[];
  };
  
  // Batch Analytics
  batchAnalytics: {
    totalBatches: number;
    activeBatches: number;
    completedBatches: number;
    batchPerformance: BatchPerformanceSummary[];
    averageAttendance: number;
    dropoutAlerts: BatchDropoutAlert[];
  };
  
  // Student Analytics (Aggregated)
  studentAnalytics: {
    totalStudents: number;
    averageExamScore: number;
    passFailRatio: {
      passCount: number;
      failCount: number;
      passRate: number;
    };
    topPerformers: TopStudentSummary[];
    strugglingStudents: StrugglingStudentSummary[];
    averageAttendance: number;
    progressTrends: StudentProgressTrend[];
  };
  
  // Exam & Assignment Analytics
  examAnalytics: {
    totalExams: number;
    totalAssignments: number;
    averageParticipationRate: number;
    averageExamScore: number;
    assignmentCompletionRate: number;
    examResults: ExamResultSummary[];
  };
  
  // Comparative & Growth Analytics
  comparativeAnalytics: {
    overallPerformance: number; // percentage above/below average
    monthlyGrowth: {
      batches: number;
      tutors: number;
      students: number;
    };
    averageEngagementIndex: number;
    performanceTrends: PerformanceTrend[];
  };
  
  // Goals & Targets
  goals: {
    totalGoals: number;
    achievedGoals: number;
    achievementRate: number;
    currentGoals: ClientGoal[];
    completedGoals: CompletedGoal[];
  };
  
  // Other Analytics
  otherAnalytics: {
    tutorRetentionRate: number;
    studentRetentionRate: number;
    certificates: ClientCertificate[];
    recognition: RecognitionSummary[];
  };
}

export interface MonthlyGrowth {
  month: string; // "2024-01" format
  newTutors: number;
  newStudents: number;
  newBatches: number;
}

export interface TutorPerformanceSummary {
  tutorId: string;
  tutorName: string;
  subject: string;
  totalBatches: number;
  totalStudents: number;
  averageBatchScore: number;
  averageStudentImprovement: number;
  engagementScore: number;
  status: 'active' | 'inactive';
  lastActivity: Date;
}

export interface TutorEffectiveness {
  tutorId: string;
  tutorName: string;
  effectivenessScore: number;
  strengths: string[];
  areasForImprovement: string[];
  studentSatisfaction: number;
  batchCompletionRate: number;
}

export interface BatchPerformanceSummary {
  batchId: string;
  batchName: string;
  tutorId: string;
  tutorName: string;
  totalStudents: number;
  averageScore: number;
  completionRate: number;
  attendanceRate: number;
  status: 'active' | 'completed' | 'paused';
  startDate: Date;
  endDate?: Date;
}

export interface BatchDropoutAlert {
  batchId: string;
  batchName: string;
  tutorId: string;
  tutorName: string;
  riskLevel: 'low' | 'medium' | 'high';
  riskFactors: string[];
  dropoutRate: number;
  recommendedActions: string[];
}

export interface TopStudentSummary {
  studentId: string;
  studentName: string;
  batchId: string;
  batchName: string;
  currentScore: number;
  improvementRate: number;
  attendanceRate: number;
  achievements: string[];
}

export interface StrugglingStudentSummary {
  studentId: string;
  studentName: string;
  batchId: string;
  batchName: string;
  currentScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  riskFactors: string[];
  recommendedSupport: string[];
}

export interface StudentProgressTrend {
  month: string;
  averageScore: number;
  averageAttendance: number;
  improvementRate: number;
  engagementIndex: number;
}

export interface ExamResultSummary {
  examId: string;
  examTitle: string;
  batchId: string;
  totalStudents: number;
  participants: number;
  averageScore: number;
  passRate: number;
  completionDate: Date;
}

export interface PerformanceTrend {
  month: string;
  overallScore: number;
  attendanceRate: number;
  completionRate: number;
  engagementIndex: number;
}

export interface ClientGoal {
  id: string;
  title: string;
  description: string;
  category: 'syllabus' | 'performance' | 'attendance' | 'engagement' | 'retention';
  targetValue: number;
  currentValue: number;
  progress: number;
  dueDate: Date;
  priority: 'low' | 'medium' | 'high';
  assignedTo: 'tutors' | 'batches' | 'students' | 'overall';
}

export interface CompletedGoal {
  id: string;
  title: string;
  description: string;
  category: string;
  targetValue: number;
  achievedValue: number;
  completionDate: Date;
  achievementRate: number;
}

export interface ClientCertificate {
  id: string;
  title: string;
  description: string;
  recipientType: 'tutor' | 'student' | 'batch';
  recipientId: string;
  recipientName: string;
  issuedDate: Date;
  issuer: string;
  category: 'performance' | 'attendance' | 'innovation' | 'leadership';
}

export interface RecognitionSummary {
  type: 'tutor' | 'student' | 'batch';
  count: number;
  topPerformers: string[];
  averageScore: number;
  improvementRate: number;
}

// Super Admin Analytics Types
export interface SuperAdminAnalytics {
  lastUpdated: Date;
  
  // Client-Level Analytics
  clientAnalytics: {
    totalClients: number;
    activeClients: number;
    inactiveClients: number;
    clientsPerRegion: { [region: string]: number };
    growthTrends: MonthlyGrowth[];
    retentionRate: number;
    activityRate: number;
    topPerformingClients: TopClientSummary[];
    underperformingClients: UnderperformingClientSummary[];
  };

  // Tutor-Level Analytics (Global)
  tutorAnalytics: {
    totalTutors: number;
    activeTutors: number;
    inactiveTutors: number;
    averageBatchesPerTutor: number;
    averageStudentsPerTutor: number;
    topPerformers: TopTutorSummary[];
    underperformers: UnderperformingTutorSummary[];
    improvementTrends: TutorImprovementTrend[];
    regionalDistribution: { [region: string]: number };
  };

  // Batch-Level Analytics (Global)
  batchAnalytics: {
    totalBatches: number;
    activeBatches: number;
    completedBatches: number;
    averageBatchSize: number;
    averageCompletionRate: number;
    averageAttendanceRate: number;
    dropoutAlerts: GlobalDropoutAlert[];
    performanceBySubject: { [subject: string]: number };
    regionalPerformance: { [region: string]: number };
  };

  // Student-Level Analytics (Global)
  studentAnalytics: {
    totalStudents: number;
    activeStudents: number;
    inactiveStudents: number;
    averageExamScore: number;
    globalPassFailRatio: {
      passCount: number;
      failCount: number;
      passRate: number;
    };
    topPerformers: GlobalTopStudentSummary[];
    strugglingStudents: GlobalStrugglingStudentSummary[];
    progressTrends: GlobalStudentProgressTrend[];
    regionalDistribution: { [region: string]: number };
  };

  // Exam & Assignment Analytics (System-Wide)
  examAnalytics: {
    totalExams: number;
    totalAssignments: number;
    averageParticipationRate: number;
    averageExamScore: number;
    assignmentCompletionRate: number;
    examResults: GlobalExamResultSummary[];
    subjectPerformance: { [subject: string]: number };
  };

  // Comparative & Benchmark Analytics
  comparativeAnalytics: {
    clientPerformanceComparison: ClientPerformanceComparison[];
    tutorPerformanceComparison: TutorPerformanceComparison[];
    regionalInsights: RegionalInsight[];
    benchmarkMetrics: BenchmarkMetrics;
  };

  // Growth & Engagement Analytics
  growthAnalytics: {
    monthlyGrowth: {
      clients: number;
      tutors: number;
      batches: number;
      students: number;
    };
    engagementIndex: number;
    retentionRates: {
      clients: number;
      tutors: number;
      students: number;
    };
    activityLevels: ActivityLevels;
  };

  // Goals & Compliance Analytics
  complianceAnalytics: {
    totalGoals: number;
    achievedGoals: number;
    achievementRate: number;
    complianceChecks: ComplianceCheck[];
    riskIndicators: SystemRiskIndicator[];
  };

  // Other Useful Analytics
  otherAnalytics: {
    systemHealthIndex: number;
    certificates: GlobalCertificate[];
    riskAlerts: SystemRiskAlert[];
    platformMetrics: PlatformMetrics;
  };
}

export interface TopClientSummary {
  clientId: string;
  clientName: string;
  totalTutors: number;
  totalBatches: number;
  totalStudents: number;
  averagePerformance: number;
  growthRate: number;
  region: string;
}

export interface UnderperformingClientSummary {
  clientId: string;
  clientName: string;
  totalTutors: number;
  totalBatches: number;
  totalStudents: number;
  performanceScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  riskFactors: string[];
  recommendedActions: string[];
}

export interface TopTutorSummary {
  tutorId: string;
  tutorName: string;
  clientId: string;
  clientName: string;
  subject: string;
  totalBatches: number;
  totalStudents: number;
  averageBatchScore: number;
  averageStudentImprovement: number;
  engagementScore: number;
  region: string;
}

export interface UnderperformingTutorSummary {
  tutorId: string;
  tutorName: string;
  clientId: string;
  clientName: string;
  subject: string;
  totalBatches: number;
  totalStudents: number;
  averageBatchScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  riskFactors: string[];
  recommendedActions: string[];
}

export interface TutorImprovementTrend {
  month: string;
  averageImprovement: number;
  activeTutors: number;
  newTutors: number;
}

export interface GlobalDropoutAlert {
  batchId: string;
  batchName: string;
  clientId: string;
  clientName: string;
  tutorId: string;
  tutorName: string;
  dropoutRate: number;
  riskLevel: 'low' | 'medium' | 'high';
  riskFactors: string[];
  recommendedActions: string[];
}

export interface GlobalTopStudentSummary {
  studentId: string;
  studentName: string;
  clientId: string;
  clientName: string;
  batchId: string;
  batchName: string;
  currentScore: number;
  improvementRate: number;
  attendanceRate: number;
  region: string;
}

export interface GlobalStrugglingStudentSummary {
  studentId: string;
  studentName: string;
  clientId: string;
  clientName: string;
  batchId: string;
  batchName: string;
  currentScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  riskFactors: string[];
  recommendedSupport: string[];
}

export interface GlobalStudentProgressTrend {
  month: string;
  averageScore: number;
  averageAttendance: number;
  improvementRate: number;
  engagementIndex: number;
  totalStudents: number;
}

export interface GlobalExamResultSummary {
  examId: string;
  examTitle: string;
  clientId: string;
  clientName: string;
  batchId: string;
  totalStudents: number;
  participants: number;
  averageScore: number;
  passRate: number;
  completionDate: Date;
}

export interface ClientPerformanceComparison {
  clientId: string;
  clientName: string;
  performanceScore: number;
  rank: number;
  totalTutors: number;
  totalBatches: number;
  totalStudents: number;
  averageExamScore: number;
  completionRate: number;
  region: string;
}

export interface TutorPerformanceComparison {
  tutorId: string;
  tutorName: string;
  clientId: string;
  clientName: string;
  performanceScore: number;
  rank: number;
  subject: string;
  averageBatchScore: number;
  averageStudentImprovement: number;
}

export interface RegionalInsight {
  region: string;
  totalClients: number;
  totalTutors: number;
  totalBatches: number;
  totalStudents: number;
  averagePerformance: number;
  growthRate: number;
}

export interface BenchmarkMetrics {
  averageClientPerformance: number;
  averageTutorPerformance: number;
  averageBatchPerformance: number;
  averageStudentPerformance: number;
  topQuartileThreshold: number;
  bottomQuartileThreshold: number;
}

export interface ActivityLevels {
  highActivity: number;
  mediumActivity: number;
  lowActivity: number;
  inactive: number;
}

export interface ComplianceCheck {
  clientId: string;
  clientName: string;
  checkType: 'performance' | 'attendance' | 'engagement' | 'retention';
  status: 'compliant' | 'non-compliant' | 'at-risk';
  score: number;
  requiredScore: number;
  lastChecked: Date;
}

export interface SystemRiskIndicator {
  type: 'client' | 'tutor' | 'batch' | 'student';
  count: number;
  riskLevel: 'low' | 'medium' | 'high';
  description: string;
  affectedEntities: string[];
}

export interface SystemRiskAlert {
  id: string;
  type: 'client' | 'tutor' | 'batch' | 'student';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  affectedEntities: string[];
  timestamp: Date;
  status: 'open' | 'investigating' | 'resolved';
}

export interface GlobalCertificate {
  id: string;
  title: string;
  description: string;
  recipientType: 'client' | 'tutor' | 'student' | 'batch';
  recipientId: string;
  recipientName: string;
  clientId: string;
  clientName: string;
  issuedDate: Date;
  issuer: string;
  category: 'performance' | 'attendance' | 'innovation' | 'leadership' | 'excellence';
}

export interface PlatformMetrics {
  totalUsers: number;
  activeUsers: number;
  systemUptime: number;
  averageResponseTime: number;
  dataIntegrityScore: number;
  securityScore: number;
}
