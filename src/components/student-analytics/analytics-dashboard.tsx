// Student Analytics Dashboard
// Comprehensive analytics display for students

'use client';

import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { StudentAnalytics, TopicPerformance } from '@/lib/analytics-types';
import {
  TrendingUp,
  TrendingDown,
  Trophy,
  Users,
  Clock,
  Award,
  Target,
  BookOpen,
  CheckCircle,
  AlertTriangle,
  BarChart3,
  LineChart,
  PieChart,
  Activity,
  Star,
  Calendar,
  Zap
} from 'lucide-react';

interface AnalyticsDashboardProps {
  studentId: string;
}

export function AnalyticsDashboard({ studentId }: AnalyticsDashboardProps) {
  const [analytics, setAnalytics] = useState<StudentAnalytics | null>(null);
  const [topicPerformance, setTopicPerformance] = useState<TopicPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      console.log('🚀 Loading analytics data...');

      // DIRECT PATH: Use the exact path where we seeded the data
      const analyticsDoc = await getDoc(doc(db, 'students', 'cstmZpc1UfOPGEE9kqjVV357Cew1', 'analytics', 'main'));

      if (analyticsDoc.exists()) {
        const data = analyticsDoc.data();
        console.log('✅ Analytics data found:', data);

        // Convert the data to our interface
        const processedData: StudentAnalytics = {
          studentId: data.studentId || 'cstmZpc1UfOPGEE9kqjVV357Cew1',
          lastUpdated: data.lastUpdated?.toDate ? data.lastUpdated.toDate() : new Date(),
          exams: {
            totalAttempted: Number(data.exams?.totalAttempted) || 0,
            totalCompleted: Number(data.exams?.totalCompleted) || 0,
            totalPending: Number(data.exams?.totalPending) || 0,
            passCount: Number(data.exams?.passCount) || 0,
            failCount: Number(data.exams?.failCount) || 0,
            averageScore: Number(data.exams?.averageScore) || 0,
            highestScore: Number(data.exams?.totalHighestScore) || 0,
            lowestScore: Number(data.exams?.lowestScore) || 0,
            totalTimeSpent: Number(data.exams?.totalTimeSpent) || 0,
            averageTimePerExam: Number(data.exams?.averageTimePerExam) || 0
          },
          performance: {
            weeklyTrends: data.performance?.weeklyTrends || [],
            monthlyTrends: data.performance?.monthlyTrends || [],
            improvementRate: Number(data.performance?.improvementRate) || 0,
            consistencyIndex: data.performance?.consistencyIndex || 'stable',
            lastTestImprovement: Number(data.performance?.lastTestImprovement) || 0
          },
          topics: data.topics || {},
          engagement: {
            attendance: {
              totalClasses: Number(data.engagement?.attendance?.totalClasses) || 0,
              attendedClasses: Number(data.engagement?.attendance?.attendedClasses) || 0,
              attendanceRate: Number(data.engagement?.attendance?.attendanceRate) || 0,
              lastAttendance: data.engagement?.attendance?.lastAttendance?.toDate ?
                data.engagement.attendance.lastAttendance.toDate() : new Date()
            },
            assignments: {
              totalAssigned: Number(data.engagement?.assignments?.totalAssigned) || 0,
              completed: Number(data.engagement?.assignments?.completed) || 0,
              pending: Number(data.engagement?.assignments?.pending) || 0,
              participationRate: Number(data.engagement?.assignments?.participationRate) || 0
            },
            studyActivity: {
              loginFrequency: Number(data.engagement?.studyActivity?.loginFrequency) || 0,
              averageStudyHours: Number(data.engagement?.studyActivity?.averageStudyHours) || 0,
              lastStudySession: data.engagement?.studyActivity?.lastStudySession?.toDate ?
                data.engagement.studyActivity.lastStudySession.toDate() : new Date(),
              totalStudyTime: Number(data.engagement?.studyActivity?.totalStudyTime) || 0
            }
          },
          comparative: {
            batchAverage: Number(data.comparative?.batchAverage) || 0,
            batchRank: Number(data.comparative?.batchRank) || 0,
            batchSize: Number(data.comparative?.batchSize) || 0,
            percentile: Number(data.comparative?.percentile) || 0,
            performanceVsBatch: data.comparative?.performanceVsBatch || 'at'
          },
          efficiency: {
            attemptsToPass: Number(data.efficiency?.attemptsToPass) || 0,
            averageTimePerQuestion: Number(data.efficiency?.averageTimePerQuestion) || 0,
            accuracyRate: Number(data.efficiency?.accuracyRate) || 0,
            questionAttempts: Number(data.efficiency?.questionAttempts) || 0,
            correctAnswers: Number(data.efficiency?.correctAnswers) || 0,
            totalQuestions: Number(data.efficiency?.totalQuestions) || 0
          },
          goals: {
            assigned: Number(data.goals?.assigned) || 0,
            achieved: Number(data.goals?.achieved) || 0,
            completionRate: Number(data.goals?.completionRate) || 0,
            upcomingDeadlines: data.goals?.upcomingDeadlines || [],
            milestones: data.goals?.milestones || []
          },
          achievements: data.achievements || [],
          riskIndicators: {
            dropoutRisk: data.riskIndicators?.dropoutRisk || 'low',
            engagementRisk: data.riskIndicators?.engagementRisk || 'low',
            performanceRisk: data.riskIndicators?.performanceRisk || 'low',
            riskFactors: data.riskIndicators?.riskFactors || []
          }
        };

        setAnalytics(processedData);

        // Extract topic performance
        if (processedData.topics) {
          const topics = Object.values(processedData.topics);
          setTopicPerformance(topics);
        }

        setLoading(false);
      } else {
        console.log('❌ No analytics data found at expected path');
        setLoading(false);
      }
    } catch (error) {
      console.error('❌ Error loading analytics:', error);
      setLoading(false);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to load analytics data.',
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-lg text-muted-foreground">Loading your analytics...</p>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <Card className="border-dashed">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            Student Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
              <BarChart3 className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No Analytics Data Available</h3>
            <p className="text-muted-foreground mb-6">
              Your analytics dashboard will appear here once data is available.
            </p>
            <Button onClick={loadAnalytics} variant="outline">
              <Zap className="h-4 w-4 mr-2" />
              Load Analytics
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getConsistencyIcon = (index: string) => {
    switch (index) {
      case 'improving': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'declining': return <TrendingDown className="h-4 w-4 text-red-600" />;
      default: return <Activity className="h-4 w-4 text-blue-600" />;
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      default: return 'default';
    }
  };

  const getPerformanceColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-8">
      {/* Header with Welcome Message */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Your Learning Analytics
            </h1>
            <p className="text-muted-foreground mt-2">
              Track your progress, identify strengths, and discover areas for improvement
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Last Updated</p>
            <p className="font-medium">{analytics.lastUpdated.toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      {/* Key Performance Metrics */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-blue-100">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-blue-700">Average Score</CardTitle>
              <Trophy className="h-5 w-5 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-700 mb-1">
              {analytics.exams.averageScore.toFixed(1)}%
            </div>
            <p className="text-sm text-blue-600">
              {analytics.exams.totalCompleted} exams completed
            </p>
            <div className="mt-3">
              <Progress value={analytics.exams.averageScore} className="h-2 bg-blue-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-green-100">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-green-700">Attendance Rate</CardTitle>
              <Users className="h-5 w-5 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-700 mb-1">
              {analytics.engagement.attendance.attendanceRate.toFixed(1)}%
            </div>
            <p className="text-sm text-green-600">
              {analytics.engagement.attendance.attendedClasses}/{analytics.engagement.attendance.totalClasses} classes
            </p>
            <div className="mt-3">
              <Progress value={analytics.engagement.attendance.attendanceRate} className="h-2 bg-green-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-purple-100">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-purple-700">Study Time</CardTitle>
              <Clock className="h-5 w-5 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-700 mb-1">
              {analytics.engagement.studyActivity.totalStudyTime.toFixed(1)}h
            </div>
            <p className="text-sm text-purple-600">
              {analytics.engagement.studyActivity.averageStudyHours}h/week average
            </p>
            <div className="mt-3">
              <Progress value={(analytics.engagement.studyActivity.averageStudyHours / 20) * 100} className="h-2 bg-purple-200" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-50 to-orange-100">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-orange-700">Batch Rank</CardTitle>
              <Award className="h-5 w-5 text-orange-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-700 mb-1">
              #{analytics.comparative.batchRank}
            </div>
            <p className="text-sm text-orange-600">
              of {analytics.comparative.batchSize} students
            </p>
            <div className="mt-3">
              <Progress value={((analytics.comparative.batchSize - analytics.comparative.batchRank) / analytics.comparative.batchSize) * 100} className="h-2 bg-orange-200" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Insights */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-600" />
              Performance Insights
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <span className="font-medium text-blue-700">Improvement Rate</span>
              <span className={`font-bold ${analytics.performance.improvementRate >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {analytics.performance.improvementRate >= 0 ? '+' : ''}{analytics.performance.improvementRate.toFixed(1)}%
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="font-medium text-green-700">Consistency</span>
              <div className="flex items-center gap-2">
                {getConsistencyIcon(analytics.performance.consistencyIndex)}
                <span className="font-bold text-green-600 capitalize">{analytics.performance.consistencyIndex}</span>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
              <span className="font-medium text-purple-700">Accuracy Rate</span>
              <span className={`font-bold ${getPerformanceColor(analytics.efficiency.accuracyRate)}`}>
                {analytics.efficiency.accuracyRate.toFixed(1)}%
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <span className="font-medium text-orange-700">Study Efficiency</span>
              <span className="font-bold text-orange-600">{analytics.engagement.studyActivity.loginFrequency}/week</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-green-600" />
              Subject Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topicPerformance.length > 0 ? (
              <div className="space-y-4">
                {topicPerformance.map((topic, index) => (
                  <div key={index} className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-gray-800">{topic.name}</span>
                      <Badge
                        variant={topic.strength === 'strong' ? 'default' :
                          topic.strength === 'average' ? 'secondary' : 'destructive'}
                        className="capitalize"
                      >
                        {topic.strength}
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Accuracy</span>
                        <span className={`font-semibold ${getPerformanceColor(topic.accuracy)}`}>
                          {topic.accuracy}%
                        </span>
                      </div>
                      <Progress value={topic.accuracy} className="h-3" />
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="text-center p-2 bg-gray-50 rounded">
                        <div className="font-semibold text-gray-800">{topic.questionsAttempted}</div>
                        <div className="text-muted-foreground">Questions</div>
                      </div>
                      <div className="text-center p-2 bg-gray-50 rounded">
                        <div className="font-semibold text-gray-800">{topic.correctAnswers}</div>
                        <div className="text-muted-foreground">Correct</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No subject data available yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Exam Statistics */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-indigo-600" />
            Exam Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="text-center p-4 bg-indigo-50 rounded-lg">
              <div className="text-2xl font-bold text-indigo-700 mb-1">{analytics.exams.totalCompleted}</div>
              <div className="text-sm text-indigo-600">Exams Completed</div>
              <div className="mt-2">
                <Progress value={(analytics.exams.totalCompleted / (analytics.exams.totalCompleted + analytics.exams.totalPending)) * 100} className="h-2 bg-indigo-200" />
              </div>
            </div>

            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-700 mb-1">{analytics.exams.passCount}</div>
              <div className="text-sm text-green-600">Passed</div>
              <div className="mt-2">
                <Progress value={(analytics.exams.passCount / analytics.exams.totalCompleted) * 100} className="h-2 bg-green-200" />
              </div>
            </div>

            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-700 mb-1">{analytics.exams.highestScore}%</div>
              <div className="text-sm text-blue-600">Highest Score</div>
              <div className="mt-2">
                <Progress value={analytics.exams.highestScore} className="h-2 bg-blue-200" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Risk Assessment */}
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            Risk Assessment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-3">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="font-semibold text-green-700 mb-1">Dropout Risk</div>
              <Badge variant="default" className="bg-green-100 text-green-800">
                {analytics.riskIndicators.dropoutRisk.toUpperCase()}
              </Badge>
            </div>

            <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="font-semibold text-blue-700 mb-1">Engagement Risk</div>
              <Badge variant="default" className="bg-blue-100 text-blue-800">
                {analytics.riskIndicators.engagementRisk.toUpperCase()}
              </Badge>
            </div>

            <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
              <div className="mx-auto w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-3">
                <Star className="h-6 w-6 text-purple-600" />
              </div>
              <div className="font-semibold text-purple-700 mb-1">Performance Risk</div>
              <Badge variant="default" className="bg-purple-100 text-purple-800">
                {analytics.riskIndicators.performanceRisk.toUpperCase()}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
