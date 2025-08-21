export type User = {
  id: string;
  email: string;
  mobileNumber?: string;
  globalRole: 'super_admin' | 'user';
  clients: { [clientId: string]: 'client_admin' | 'tutor' | 'student' };
  apiKey?: string;
  modelName?: string;
  lastUsedClient?: string;
};

export type Client = {
  id: string;
  name: string;
  clientType: 'college' | 'company' | 'individual';
  plan: string;
  status: 'active' | 'inactive';
  contractEndDate: string; // or Date
  maxLicences: number;
  primaryEmail: string;
  alternativeEmails?: string[];
};

export type Batch = {
    id: string;
    batchName: string;
    startDate: string; // or Date
    endDate: string; // or Date
    status: 'active' | 'completed';
    tutorIds: string[];
    studentIds: string[];
}

export type Question = {
  id: string;
  questionText: string;
  questionDescription?: string;
  type: 'mcq_single' | 'mcq_multiple' | 'theory' | 'programming';
  tags: string[];
  createdBy: string; // userId
  scope: 'global' | string; // clientId for client-specific
  difficulty?: string;
  additionalConfig?: {
    language?: string;
    timeLimit?: number;
  };
};

export type Exam = {
  id: string;
  title: string;
  clientId: string;
  batchId: string;
  type: 'assignment' | 'assessment';
  startDate: string; // or Date
  targetDate: string; // or Date
  status: 'draft' | 'published' | 'ongoing' | 'completed';
  config: {
    numberOfAttempts: number;
    showResults: boolean;
  };
  questionIds: string[];
};

export type Submission = {
    id: string;
    userId: string;
    submissionDate: string; // or Date
    version: number;
    overallScore: number;
    evaluatedBy?: string; // userId of tutor
    remarks?: string;
}

export type Result = {
    id: string; // Corresponds to an examId
    examTitle: string;
    score: number;
    date: string;
}

export type UserAnalytics = {
    id: string; // userId
    overallAccuracy: number;
    assignmentsAttempted: number;
    onTimeSubmissions: number;
    topicPerformance: { [tag: string]: number }; // e.g. { 'Data Structures': 85 }
}

export type Notification = {
    id: string;
    clientId?: string;
    batchId?: string;
    message: string;
    createdBy: string; // userId or 'system'
    timestamp: string; // or Date
    visibility: 'visible' | 'hidden';
}


// The following types are used on the dashboards and might be slightly different from the core db schema.
export type Student = {
  id: string;
  name: string;
  email: string;
  batch: string;
};

export type Tutor = {
  id: string;
  name: string;
  email: string;
  assignedBatches: number;
};
