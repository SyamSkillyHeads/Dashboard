'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { TutorAnalyticsService } from '@/lib/tutor-analytics-service';
import { TutorAnalytics } from '@/lib/analytics-types';
import {
    TrendingUp, TrendingDown, Trophy, Users, Clock, Award, Target,
    BookOpen, CheckCircle, AlertTriangle, BarChart3, LineChart, PieChart,
    Activity, Star, Calendar, Zap, GraduationCap, FileText, Bot,
    Lightbulb, TargetIcon, Medal, Clock3, TrendingUpIcon
} from 'lucide-react';

interface TutorAnalyticsDashboardProps {
    tutorId: string;
}

export function TutorAnalyticsDashboard({ tutorId }: TutorAnalyticsDashboardProps) {
    const [analytics, setAnalytics] = useState<TutorAnalytics | null>(null);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        const analyticsService = new TutorAnalyticsService(tutorId);

        const initializeAndLoad = async () => {
            try {
                await analyticsService.initializeAnalytics();
                await analyticsService.autoUpdateAnalytics();
                await analyticsService.updateComparativeAnalytics();

                const data = await analyticsService.getAnalytics();
                if (data) {
                    setAnalytics(data);
                }
                setLoading(false);
            } catch (error) {
                console.error('Error loading analytics:', error);
                setLoading(false);
                toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: 'Failed to load analytics data.',
                });
            }
        };

        initializeAndLoad();

        // Set up real-time listener
        const unsubscribe = analyticsService.onAnalyticsUpdate((data) => {
            setAnalytics(data);
        });

        return () => unsubscribe();
    }, [tutorId, toast]);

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
                        Tutor Analytics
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
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header with Glassmorphism Effect */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-pink-600/10 backdrop-blur-sm border border-white/20 shadow-2xl">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-purple-600/5"></div>
                <div className="relative p-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                                📊 Tutor Analytics Dashboard
                            </h1>
                            <p className="text-lg text-muted-foreground">
                                Monitor your teaching performance, student progress, and batch analytics
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-muted-foreground">Last Updated</p>
                            <p className="font-medium">{analytics.lastUpdated?.toLocaleDateString() || 'N/A'}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Key Metrics Cards with Neumorphism */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Card className="relative overflow-hidden bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-0 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-300">Total Batches</CardTitle>
                            <GraduationCap className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-blue-700 dark:text-blue-300 mb-1">
                            {analytics.batchManagement?.totalBatches || 0}
                        </div>
                        <p className="text-sm text-blue-600 dark:text-blue-400">
                            {analytics.batchManagement?.activeBatches || 0} active
                        </p>
                    </CardContent>
                </Card>

                <Card className="relative overflow-hidden bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-0 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-medium text-green-700 dark:text-green-300">Total Students</CardTitle>
                            <Users className="h-5 w-5 text-green-600 dark:text-green-400" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-green-700 dark:text-green-300 mb-1">
                            {analytics.batchManagement?.totalStudents || 0}
                        </div>
                        <p className="text-sm text-green-600 dark:text-green-400">
                            {(analytics.batchManagement?.averageStudentsPerBatch || 0).toFixed(1)} per batch
                        </p>
                    </CardContent>
                </Card>

                <Card className="relative overflow-hidden bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-0 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-medium text-purple-700 dark:text-purple-300">Exams Created</CardTitle>
                            <FileText className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-purple-700 dark:text-purple-300 mb-1">
                            {analytics.examAnalytics?.totalExamsCreated || 0}
                        </div>
                        <p className="text-sm text-purple-600 dark:text-purple-400">
                            {analytics.examAnalytics?.totalExamsAssigned || 0} assigned
                        </p>
                    </CardContent>
                </Card>

                <Card className="relative overflow-hidden bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-0 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-sm font-medium text-orange-700 dark:text-orange-300">Tutor Ranking</CardTitle>
                            <Trophy className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-orange-700 dark:text-orange-300 mb-1">
                            #{analytics.comparative?.rankingAmongTutors || 0}
                        </div>
                        <p className="text-sm text-orange-600 dark:text-orange-400">
                            of {analytics.comparative?.totalTutors || 0} tutors
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Main Analytics Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-5 bg-muted/50 backdrop-blur-sm">
                    <TabsTrigger value="overview" className="data-[state=active]:bg-background">Overview</TabsTrigger>
                    <TabsTrigger value="batches" className="data-[state=active]:bg-background">Batches</TabsTrigger>
                    <TabsTrigger value="students" className="data-[state=active]:bg-background">Students</TabsTrigger>
                    <TabsTrigger value="performance" className="data-[state=active]:bg-background">Performance</TabsTrigger>
                    <TabsTrigger value="goals" className="data-[state=active]:bg-background">Goals</TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value="overview" className="space-y-6 mt-6">
                    <div className="grid gap-6 md:grid-cols-2">
                        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50/50 to-blue-100/50 dark:from-blue-900/10 dark:to-blue-800/10 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
                                    <Target className="h-5 w-5" />
                                    Batch Performance Averages
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-medium">Average Score</span>
                                        <span className="font-bold text-blue-600">{(analytics.batchManagement?.batchPerformanceAverages?.averageScore || 0).toFixed(1)}%</span>
                                    </div>
                                    <Progress value={analytics.batchManagement?.batchPerformanceAverages?.averageScore || 0} className="h-2" />
                                </div>

                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-medium">Completion Rate</span>
                                        <span className="font-bold text-green-600">{(analytics.batchManagement?.batchPerformanceAverages?.completionRate || 0).toFixed(1)}%</span>
                                    </div>
                                    <Progress value={analytics.batchManagement?.batchPerformanceAverages?.completionRate || 0} className="h-2" />
                                </div>

                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-medium">Attendance Rate</span>
                                        <span className="font-bold text-purple-600">{(analytics.batchManagement?.batchPerformanceAverages?.attendanceRate || 0).toFixed(1)}%</span>
                                    </div>
                                    <Progress value={analytics.batchManagement?.batchPerformanceAverages?.attendanceRate || 0} className="h-2" />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50/50 to-green-100/50 dark:from-green-900/10 dark:to-green-800/10 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-300">
                                    <TrendingUpIcon className="h-5 w-5" />
                                    Comparative Analytics
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                    <span className="text-sm font-medium">Batch Performance</span>
                                    <span className="font-bold text-green-600">+{(analytics.comparative?.batchPerformanceVsOverall || 0).toFixed(1)}%</span>
                                </div>

                                <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                    <span className="text-sm font-medium">Student Improvement</span>
                                    <span className="font-bold text-blue-600">+{(analytics.comparative?.studentImprovementVsOtherBatches || 0).toFixed(1)}%</span>
                                </div>

                                <div className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                                    <span className="text-sm font-medium">Tutor Ranking</span>
                                    <span className="font-bold text-purple-600">#{analytics.comparative?.rankingAmongTutors || 0}</span>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                {/* Batches Tab */}
                <TabsContent value="batches" className="space-y-6 mt-6">
                    <Card className="border-0 shadow-lg">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <GraduationCap className="h-5 w-5 text-blue-600" />
                                Batch Management Analytics
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-6 md:grid-cols-3">
                                <div className="text-center p-6 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                                    <div className="text-3xl font-bold text-blue-700 dark:text-blue-300 mb-2">
                                        {analytics.batchManagement?.activeBatches || 0}
                                    </div>
                                    <div className="text-sm text-blue-600 dark:text-blue-400">Active Batches</div>
                                </div>

                                <div className="text-center p-6 bg-green-50 dark:bg-green-900/20 rounded-xl">
                                    <div className="text-3xl font-bold text-green-700 dark:text-green-300 mb-2">
                                        {analytics.batchManagement?.completedBatches || 0}
                                    </div>
                                    <div className="text-sm text-green-600 dark:text-green-400">Completed Batches</div>
                                </div>

                                <div className="text-center p-6 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                                    <div className="text-3xl font-bold text-purple-700 dark:text-purple-300 mb-2">
                                        {(analytics.batchManagement?.averageStudentsPerBatch || 0).toFixed(1)}
                                    </div>
                                    <div className="text-sm text-purple-600 dark:text-purple-400">Avg Students/Batch</div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Students Tab */}
                <TabsContent value="students" className="space-y-6 mt-6">
                    <div className="grid gap-6 md:grid-cols-2">
                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-green-600">
                                    <Star className="h-5 w-5" />
                                    Top Performers
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {(analytics.studentPerformance?.topPerformers || []).length > 0 ? (
                                    <div className="space-y-3">
                                        {(analytics.studentPerformance?.topPerformers || []).slice(0, 5).map((student, index) => (
                                            <div key={student.studentId} className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 bg-green-100 dark:bg-green-800 rounded-full flex items-center justify-center">
                                                        <span className="text-sm font-bold text-green-700 dark:text-green-300">#{index + 1}</span>
                                                    </div>
                                                    <div>
                                                        <div className="font-medium">{student.studentName || 'Unknown Student'}</div>
                                                        <div className="text-sm text-muted-foreground">Score: {student.currentScore || 0}%</div>
                                                    </div>
                                                </div>
                                                <Badge variant="default" className="bg-green-100 text-green-800">
                                                    +{(student.improvementRate || 0).toFixed(1)}%
                                                </Badge>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-muted-foreground">
                                        No top performers data available
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-red-600">
                                    <AlertTriangle className="h-5 w-5" />
                                    Students Needing Attention
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {(analytics.studentPerformance?.strugglingStudents || []).length > 0 ? (
                                    <div className="space-y-3">
                                        {(analytics.studentPerformance?.strugglingStudents || []).slice(0, 5).map((student) => (
                                            <div key={student.studentId} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                                                <div>
                                                    <div className="font-medium">{student.studentName || 'Unknown Student'}</div>
                                                    <div className="text-sm text-muted-foreground">Score: {student.currentScore || 0}%</div>
                                                </div>
                                                <Badge variant="destructive">
                                                    {student.riskLevel || 'Medium'}
                                                </Badge>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-8 text-muted-foreground">
                                        No struggling students identified
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                {/* Performance Tab */}
                <TabsContent value="performance" className="space-y-6 mt-6">
                    <div className="grid gap-6 md:grid-cols-2">
                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BarChart3 className="h-5 w-5 text-indigo-600" />
                                    Exam Analytics
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="text-center p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                                        <div className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">
                                            {(analytics.examAnalytics?.averageParticipationRate || 0).toFixed(1)}%
                                        </div>
                                        <div className="text-sm text-indigo-600 dark:text-indigo-400">Participation Rate</div>
                                    </div>

                                    <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                        <div className="text-2xl font-bold text-green-700 dark:text-green-300">
                                            {(analytics.examAnalytics?.averageStudentScore || 0).toFixed(1)}%
                                        </div>
                                        <div className="text-sm text-green-600 dark:text-green-400">Average Score</div>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-medium">Assignment Completion</span>
                                        <span className="font-bold">{(analytics.examAnalytics?.assignmentCompletionRate || 0).toFixed(1)}%</span>
                                    </div>
                                    <Progress value={analytics.examAnalytics?.assignmentCompletionRate || 0} className="h-2" />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Clock3 className="h-5 w-5 text-purple-600" />
                                    Teaching Activity
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                                        <div className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                                            {analytics.teachingActivity?.totalClassesConducted || 0}
                                        </div>
                                        <div className="text-sm text-purple-600 dark:text-purple-400">Total Classes</div>
                                    </div>

                                    <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                                        <div className="text-2xl font-bold text-orange-700 dark:text-orange-300">
                                            {(analytics.teachingActivity?.averageTeachingHoursPerWeek || 0).toFixed(1)}h
                                        </div>
                                        <div className="text-sm text-orange-600 dark:text-orange-400">Avg Hours/Week</div>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-medium">Response Time</span>
                                        <span className="font-bold">{(analytics.teachingActivity?.averageResponseTime || 0).toFixed(1)}h</span>
                                    </div>
                                    <Progress value={Math.max(0, 100 - ((analytics.teachingActivity?.averageResponseTime || 0) * 10))} className="h-2" />
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                {/* Goals Tab */}
                <TabsContent value="goals" className="space-y-6 mt-6">
                    <div className="grid gap-6 md:grid-cols-2">
                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <TargetIcon className="h-5 w-5 text-blue-600" />
                                    Syllabus Progress
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-medium">Current Progress</span>
                                        <span className="font-bold text-blue-600">{(analytics.goals?.currentSyllabusCompletion || 0).toFixed(1)}%</span>
                                    </div>
                                    <Progress value={analytics.goals?.currentSyllabusCompletion || 0} className="h-2" />
                                    <p className="text-sm text-muted-foreground">
                                        Target: {analytics.goals?.syllabusCompletionTarget || 100}%
                                    </p>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-medium">Attendance Rate</span>
                                        <span className="font-bold text-green-600">{(analytics.goals?.currentAttendanceRate || 0).toFixed(1)}%</span>
                                    </div>
                                    <Progress value={analytics.goals?.currentAttendanceRate || 0} className="h-2" />
                                    <p className="text-sm text-muted-foreground">
                                        Target: {analytics.goals?.attendanceTarget || 90}%
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-0 shadow-lg">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Medal className="h-5 w-5 text-yellow-600" />
                                    Recognition & Consistency
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                                        <div className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">
                                            {(analytics.recognition?.performanceRating || 0).toFixed(1)}
                                        </div>
                                        <div className="text-sm text-yellow-600 dark:text-yellow-400">Performance Rating</div>
                                    </div>

                                    <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                        <div className="text-2xl font-bold text-green-700 dark:text-green-300">
                                            {(analytics.recognition?.studentFeedbackRating || 0).toFixed(1)}
                                        </div>
                                        <div className="text-sm text-green-600 dark:text-green-400">Student Rating</div>
                                    </div>
                                </div>

                                <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                    <div className="text-sm font-medium mb-2">Consistency Index</div>
                                    <Badge
                                        variant={(analytics.recognition?.consistencyIndex || 'stable') === 'improving' ? 'default' :
                                            (analytics.recognition?.consistencyIndex || 'stable') === 'stable' ? 'secondary' : 'destructive'}
                                        className="capitalize"
                                    >
                                        {analytics.recognition?.consistencyIndex || 'stable'}
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
