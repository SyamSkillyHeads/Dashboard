'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import {
    Users,
    BookOpen,
    GraduationCap,
    TrendingUp,
    Target,
    Award,
    AlertTriangle,
    CheckCircle,
    Clock,
    BarChart3,
    UserCheck,
    FileText,
    Trophy,
    Activity
} from 'lucide-react';
import { ClientAnalyticsService } from '@/lib/client-analytics-service';
import { ClientAnalytics } from '@/lib/analytics-types';

interface ClientAdminAnalyticsDashboardProps {
    clientId: string;
}

export function ClientAdminAnalyticsDashboard({ clientId }: ClientAdminAnalyticsDashboardProps) {
    const [analytics, setAnalytics] = useState<ClientAnalytics | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const service = new ClientAnalyticsService(clientId);

        const initializeData = async () => {
            try {
                setLoading(true);
                await service.initializeAnalytics();
                await service.autoUpdateAnalytics();

                const data = await service.getAnalytics();
                if (data) {
                    setAnalytics(data);
                }
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to load analytics');
            } finally {
                setLoading(false);
            }
        };

        initializeData();

        // Set up real-time listener
        const unsubscribe = service.onAnalyticsUpdate((data) => {
            setAnalytics(data);
        });

        return () => unsubscribe();
    }, [clientId]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading client analytics...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center text-red-600">
                    <AlertTriangle className="h-12 w-12 mx-auto mb-4" />
                    <p>Error loading analytics: {error}</p>
                </div>
            </div>
        );
    }

    if (!analytics) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-center text-muted-foreground">
                    <p>No analytics data available</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-6 text-white">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">Client Analytics Dashboard</h1>
                        <p className="text-blue-100">
                            Monitor your education platform performance, tutor effectiveness, and student progress
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-blue-200">Last Updated</p>
                        <p className="font-semibold">
                            {analytics.lastUpdated ? new Date(analytics.lastUpdated).toLocaleDateString() : 'N/A'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Key Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="bg-blue-50 border-blue-200">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-blue-700">Total Tutors</CardTitle>
                        <Users className="h-4 w-4 text-blue-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-blue-900">
                            {analytics.overview?.totalTutors || 0}
                        </div>
                        <p className="text-xs text-blue-600">
                            {analytics.tutorAnalytics?.activeTutors || 0} active
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-green-50 border-green-200">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-green-700">Total Batches</CardTitle>
                        <BookOpen className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-900">
                            {analytics.overview?.totalBatches || 0}
                        </div>
                        <p className="text-xs text-green-600">
                            {analytics.batchAnalytics?.activeBatches || 0} active
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-purple-50 border-purple-200">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-purple-700">Total Students</CardTitle>
                        <GraduationCap className="h-4 w-4 text-purple-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-purple-900">
                            {analytics.overview?.totalStudents || 0}
                        </div>
                        <p className="text-xs text-purple-600">
                            {analytics.studentAnalytics?.averageAttendance || 0}% avg attendance
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-orange-50 border-orange-200">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-orange-700">Overall Performance</CardTitle>
                        <TrendingUp className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-900">
                            {analytics.comparativeAnalytics?.overallPerformance || 0}%
                        </div>
                        <p className="text-xs text-orange-600">
                            vs industry average
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Growth Trends */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        Growth Trends This Month
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center p-4 bg-blue-50 rounded-lg">
                            <div className="text-2xl font-bold text-blue-600">
                                {analytics.overview?.growthTrends?.newTutorsThisMonth || 0}
                            </div>
                            <p className="text-sm text-blue-600">New Tutors</p>
                        </div>
                        <div className="text-center p-4 bg-green-50 rounded-lg">
                            <div className="text-2xl font-bold text-green-600">
                                {analytics.overview?.growthTrends?.newStudentsThisMonth || 0}
                            </div>
                            <p className="text-sm text-green-600">New Students</p>
                        </div>
                        <div className="text-center p-4 bg-purple-50 rounded-lg">
                            <div className="text-2xl font-bold text-purple-600">
                                {analytics.comparativeAnalytics?.monthlyGrowth?.batches || 0}
                            </div>
                            <p className="text-sm text-purple-600">New Batches</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Main Analytics Tabs */}
            <Tabs defaultValue="overview" className="space-y-4">
                <TabsList className="grid w-full grid-cols-6">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="tutors">Tutors</TabsTrigger>
                    <TabsTrigger value="batches">Batches</TabsTrigger>
                    <TabsTrigger value="students">Students</TabsTrigger>
                    <TabsTrigger value="exams">Exams</TabsTrigger>
                    <TabsTrigger value="goals">Goals</TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value="overview" className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Performance Summary */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BarChart3 className="h-5 w-5" />
                                    Performance Summary
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-medium">Average Batch Performance</span>
                                    <span className="font-bold text-blue-600">
                                        {analytics.tutorAnalytics?.averageBatchPerformance || 0}%
                                    </span>
                                </div>
                                <Progress value={analytics.tutorAnalytics?.averageBatchPerformance || 0} className="h-2" />

                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-medium">Student Improvement Rate</span>
                                    <span className="font-bold text-green-600">
                                        {analytics.tutorAnalytics?.averageStudentImprovement || 0}%
                                    </span>
                                </div>
                                <Progress value={analytics.tutorAnalytics?.averageStudentImprovement || 0} className="h-2" />

                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-medium">Engagement Index</span>
                                    <span className="font-bold text-purple-600">
                                        {analytics.comparativeAnalytics?.averageEngagementIndex || 0}%
                                    </span>
                                </div>
                                <Progress value={analytics.comparativeAnalytics?.averageEngagementIndex || 0} className="h-2" />
                            </CardContent>
                        </Card>

                        {/* Recent Activity */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Activity className="h-5 w-5" />
                                    Recent Activity
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                        <span className="text-sm">
                                            {analytics.overview?.growthTrends?.newStudentsThisMonth || 0} new students enrolled
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                        <span className="text-sm">
                                            {analytics.examAnalytics?.totalExams || 0} exams conducted this month
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                                        <span className="text-sm">
                                            {analytics.goals?.achievementRate || 0}% goal achievement rate
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                {/* Tutors Tab */}
                <TabsContent value="tutors" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="h-5 w-5" />
                                Tutor Performance Overview
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {analytics.tutorAnalytics?.tutorPerformance?.map((tutor) => (
                                    <div key={tutor.tutorId} className="border rounded-lg p-4">
                                        <div className="flex justify-between items-start mb-3">
                                            <div>
                                                <h4 className="font-semibold">{tutor.tutorName}</h4>
                                                <p className="text-sm text-muted-foreground">{tutor.subject}</p>
                                            </div>
                                            <Badge variant={tutor.status === 'active' ? 'default' : 'secondary'}>
                                                {tutor.status}
                                            </Badge>
                                        </div>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                            <div>
                                                <p className="text-muted-foreground">Batches</p>
                                                <p className="font-semibold">{tutor.totalBatches}</p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground">Students</p>
                                                <p className="font-semibold">{tutor.totalStudents}</p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground">Avg Score</p>
                                                <p className="font-semibold">{tutor.averageBatchScore}%</p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground">Engagement</p>
                                                <p className="font-semibold">{tutor.engagementScore}%</p>
                                            </div>
                                        </div>
                                    </div>
                                )) || (
                                        <p className="text-muted-foreground text-center py-4">No tutor data available</p>
                                    )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Batches Tab */}
                <TabsContent value="batches" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BookOpen className="h-5 w-5" />
                                Batch Performance
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {analytics.batchAnalytics?.batchPerformance?.map((batch) => (
                                    <div key={batch.batchId} className="border rounded-lg p-4">
                                        <div className="flex justify-between items-start mb-3">
                                            <div>
                                                <h4 className="font-semibold">{batch.batchName}</h4>
                                                <p className="text-sm text-muted-foreground">Tutor: {batch.tutorName}</p>
                                            </div>
                                            <Badge variant={batch.status === 'active' ? 'default' : 'secondary'}>
                                                {batch.status}
                                            </Badge>
                                        </div>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                            <div>
                                                <p className="text-muted-foreground">Students</p>
                                                <p className="font-semibold">{batch.totalStudents}</p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground">Avg Score</p>
                                                <p className="font-semibold">{batch.averageScore}%</p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground">Completion</p>
                                                <p className="font-semibold">{batch.completionRate}%</p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground">Attendance</p>
                                                <p className="font-semibold">{batch.attendanceRate}%</p>
                                            </div>
                                        </div>
                                    </div>
                                )) || (
                                        <p className="text-muted-foreground text-center py-4">No batch data available</p>
                                    )}
                            </div>

                            {/* Dropout Alerts */}
                            {analytics.batchAnalytics?.dropoutAlerts && analytics.batchAnalytics.dropoutAlerts.length > 0 && (
                                <Card className="border-orange-200">
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2 text-orange-700">
                                            <AlertTriangle className="h-5 w-5" />
                                            Dropout Alerts
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-3">
                                            {analytics.batchAnalytics.dropoutAlerts.map((alert) => (
                                                <div key={alert.batchId} className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <h5 className="font-semibold text-orange-800">{alert.batchName}</h5>
                                                        <Badge variant="destructive">{alert.riskLevel} risk</Badge>
                                                    </div>
                                                    <p className="text-sm text-orange-700 mb-2">
                                                        Dropout rate: {alert.dropoutRate}%
                                                    </p>
                                                    <div className="text-xs text-orange-600">
                                                        <p className="font-medium">Recommended actions:</p>
                                                        <ul className="list-disc list-inside mt-1">
                                                            {alert.recommendedActions.map((action, index) => (
                                                                <li key={index}>{action}</li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Students Tab */}
                <TabsContent value="students" className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Top Performers */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Trophy className="h-5 w-5" />
                                    Top Performers
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {analytics.studentAnalytics?.topPerformers?.map((student) => (
                                        <div key={student.studentId} className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                                            <div>
                                                <h5 className="font-semibold">{student.studentName}</h5>
                                                <p className="text-sm text-muted-foreground">{student.batchName}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-green-600">{student.currentScore}%</p>
                                                <p className="text-xs text-green-600">+{student.improvementRate}%</p>
                                            </div>
                                        </div>
                                    )) || (
                                            <p className="text-muted-foreground text-center py-4">No top performers data</p>
                                        )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Struggling Students */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <AlertTriangle className="h-5 w-5" />
                                    Students Needing Support
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {analytics.studentAnalytics?.strugglingStudents?.map((student) => (
                                        <div key={student.studentId} className="p-3 bg-red-50 rounded-lg border border-red-200">
                                            <div className="flex justify-between items-start mb-2">
                                                <h5 className="font-semibold text-red-800">{student.studentName}</h5>
                                                <Badge variant="destructive">{student.riskLevel} risk</Badge>
                                            </div>
                                            <p className="text-sm text-red-700 mb-2">
                                                Score: {student.currentScore}%
                                            </p>
                                            <div className="text-xs text-red-600">
                                                <p className="font-medium">Support needed:</p>
                                                <ul className="list-disc list-inside mt-1">
                                                    {student.recommendedSupport.map((support, index) => (
                                                        <li key={index}>{support}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>
                                    )) || (
                                            <p className="text-muted-foreground text-center py-4">No struggling students data</p>
                                        )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Pass/Fail Ratio */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <UserCheck className="h-5 w-5" />
                                Pass/Fail Ratio
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                                <div className="p-4 bg-green-50 rounded-lg">
                                    <div className="text-2xl font-bold text-green-600">
                                        {analytics.studentAnalytics?.passFailRatio?.passCount || 0}
                                    </div>
                                    <p className="text-sm text-green-600">Passed</p>
                                </div>
                                <div className="p-4 bg-red-50 rounded-lg">
                                    <div className="text-2xl font-bold text-red-600">
                                        {analytics.studentAnalytics?.passFailRatio?.failCount || 0}
                                    </div>
                                    <p className="text-sm text-red-600">Failed</p>
                                </div>
                                <div className="p-4 bg-blue-50 rounded-lg">
                                    <div className="text-2xl font-bold text-blue-600">
                                        {analytics.studentAnalytics?.passFailRatio?.passRate || 0}%
                                    </div>
                                    <p className="text-sm text-blue-600">Pass Rate</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Exams Tab */}
                <TabsContent value="exams" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="h-5 w-5" />
                                Exam & Assignment Analytics
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                                <div className="text-center p-4 bg-blue-50 rounded-lg">
                                    <div className="text-2xl font-bold text-blue-600">
                                        {analytics.examAnalytics?.totalExams || 0}
                                    </div>
                                    <p className="text-sm text-blue-600">Total Exams</p>
                                </div>
                                <div className="text-center p-4 bg-green-50 rounded-lg">
                                    <div className="text-2xl font-bold text-green-600">
                                        {analytics.examAnalytics?.totalAssignments || 0}
                                    </div>
                                    <p className="text-sm text-green-600">Assignments</p>
                                </div>
                                <div className="text-center p-4 bg-purple-50 rounded-lg">
                                    <div className="text-2xl font-bold text-purple-600">
                                        {analytics.examAnalytics?.averageParticipationRate || 0}%
                                    </div>
                                    <p className="text-sm text-purple-600">Participation</p>
                                </div>
                                <div className="text-center p-4 bg-orange-50 rounded-lg">
                                    <div className="text-2xl font-bold text-orange-600">
                                        {analytics.examAnalytics?.averageExamScore || 0}%
                                    </div>
                                    <p className="text-sm text-orange-600">Avg Score</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {analytics.examAnalytics?.examResults?.map((exam) => (
                                    <div key={exam.examId} className="border rounded-lg p-4">
                                        <div className="flex justify-between items-start mb-3">
                                            <div>
                                                <h4 className="font-semibold">{exam.examTitle}</h4>
                                                <p className="text-sm text-muted-foreground">Batch: {exam.batchId}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold">{exam.averageScore}%</p>
                                                <p className="text-sm text-muted-foreground">{exam.passRate}% pass rate</p>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-3 gap-4 text-sm">
                                            <div>
                                                <p className="text-muted-foreground">Total Students</p>
                                                <p className="font-semibold">{exam.totalStudents}</p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground">Participants</p>
                                                <p className="font-semibold">{exam.participants}</p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground">Completion Date</p>
                                                <p className="font-semibold">
                                                    {exam.completionDate ? new Date(exam.completionDate).toLocaleDateString() : 'N/A'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )) || (
                                        <p className="text-muted-foreground text-center py-4">No exam data available</p>
                                    )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Goals Tab */}
                <TabsContent value="goals" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Target className="h-5 w-5" />
                                Goals & Targets
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="mb-6">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm font-medium">Overall Achievement Rate</span>
                                    <span className="font-bold text-blue-600">
                                        {analytics.goals?.achievementRate || 0}%
                                    </span>
                                </div>
                                <Progress value={analytics.goals?.achievementRate || 0} className="h-2" />
                                <p className="text-xs text-muted-foreground mt-1">
                                    {analytics.goals?.achievedGoals || 0} of {analytics.goals?.totalGoals || 0} goals achieved
                                </p>
                            </div>

                            <div className="space-y-4">
                                <h4 className="font-semibold">Current Goals</h4>
                                {analytics.goals?.currentGoals?.map((goal) => (
                                    <div key={goal.id} className="border rounded-lg p-4">
                                        <div className="flex justify-between items-start mb-3">
                                            <div>
                                                <h5 className="font-semibold">{goal.title}</h5>
                                                <p className="text-sm text-muted-foreground">{goal.description}</p>
                                            </div>
                                            <Badge variant={goal.priority === 'high' ? 'destructive' : goal.priority === 'medium' ? 'default' : 'secondary'}>
                                                {goal.priority}
                                            </Badge>
                                        </div>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-3">
                                            <div>
                                                <p className="text-muted-foreground">Target</p>
                                                <p className="font-semibold">{goal.targetValue}</p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground">Current</p>
                                                <p className="font-semibold">{goal.currentValue}</p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground">Progress</p>
                                                <p className="font-semibold">{goal.progress}%</p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground">Due Date</p>
                                                <p className="font-semibold">
                                                    {goal.dueDate ? new Date(goal.dueDate).toLocaleDateString() : 'N/A'}
                                                </p>
                                            </div>
                                        </div>
                                        <Progress value={goal.progress} className="h-2" />
                                    </div>
                                )) || (
                                        <p className="text-muted-foreground text-center py-4">No current goals</p>
                                    )}

                                <h4 className="font-semibold mt-6">Completed Goals</h4>
                                {analytics.goals?.completedGoals?.map((goal) => (
                                    <div key={goal.id} className="border rounded-lg p-4 bg-green-50">
                                        <div className="flex justify-between items-start mb-3">
                                            <div>
                                                <h5 className="font-semibold text-green-800">{goal.title}</h5>
                                                <p className="text-sm text-green-600">{goal.description}</p>
                                            </div>
                                            <Badge variant="default" className="bg-green-600">
                                                <CheckCircle className="h-3 w-3 mr-1" />
                                                Completed
                                            </Badge>
                                        </div>
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                                            <div>
                                                <p className="text-muted-foreground">Target</p>
                                                <p className="font-semibold">{goal.targetValue}</p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground">Achieved</p>
                                                <p className="font-semibold">{goal.achievedValue}</p>
                                            </div>
                                            <div>
                                                <p className="text-muted-foreground">Rate</p>
                                                <p className="font-semibold">{goal.achievementRate}%</p>
                                            </div>
                                        </div>
                                    </div>
                                )) || (
                                        <p className="text-muted-foreground text-center py-4">No completed goals</p>
                                    )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
