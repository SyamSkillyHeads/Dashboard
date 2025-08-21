'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { seedTutorAnalytics } from '@/lib/seed-tutor-analytics';
import { testFirebaseConnection } from '@/lib/test-firebase-connection';
import { analyzeDatabase } from '@/lib/analyze-database';
import { organizeDatabase } from '@/lib/organize-database';
import { Database, CheckCircle, AlertTriangle, RefreshCw, Wifi, Search, Wrench } from 'lucide-react';

export default function SeedTutorAnalyticsPage() {
    const [isSeeding, setIsSeeding] = useState(false);
    const [isTesting, setIsTesting] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isOrganizing, setIsOrganizing] = useState(false);
    const [isSeeded, setIsSeeded] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState<'unknown' | 'success' | 'failed'>('unknown');
    const [analysisResult, setAnalysisResult] = useState<any>(null);
    const { toast } = useToast();

    const handleTestConnection = async () => {
        setIsTesting(true);
        try {
            const success = await testFirebaseConnection();
            setConnectionStatus(success ? 'success' : 'failed');

            if (success) {
                toast({
                    title: 'Connection Test Successful',
                    description: 'Firebase is working correctly.',
                });
            } else {
                toast({
                    variant: 'destructive',
                    title: 'Connection Test Failed',
                    description: 'Firebase connection has issues. Check console for details.',
                });
            }
        } catch (error) {
            setConnectionStatus('failed');
            toast({
                variant: 'destructive',
                title: 'Connection Test Failed',
                description: 'Failed to test Firebase connection.',
            });
        } finally {
            setIsTesting(false);
        }
    };

    const handleAnalyzeDatabase = async () => {
        setIsAnalyzing(true);
        try {
            const analysis = await analyzeDatabase();
            setAnalysisResult(analysis);
            toast({
                title: 'Database Analysis Complete',
                description: 'Check the console for detailed analysis results.',
            });
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Analysis Failed',
                description: 'Failed to analyze database. Check console for details.',
            });
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleOrganizeDatabase = async () => {
        setIsOrganizing(true);
        try {
            await organizeDatabase();
            toast({
                title: 'Database Organization Complete',
                description: 'Database has been organized with proper structure.',
            });
            // Refresh analysis after organization
            setTimeout(() => handleAnalyzeDatabase(), 1000);
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Organization Failed',
                description: 'Failed to organize database. Check console for details.',
            });
        } finally {
            setIsOrganizing(false);
        }
    };

    const handleSeedAnalytics = async () => {
        setIsSeeding(true);
        try {
            await seedTutorAnalytics();
            setIsSeeded(true);
            toast({
                title: 'Success!',
                description: 'Tutor analytics data has been seeded successfully.',
            });
        } catch (error) {
            console.error('Seeding failed:', error);
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Failed to seed analytics data. Check console for details.',
            });
        } finally {
            setIsSeeding(false);
        }
    };

    const handleRefresh = () => {
        setIsSeeded(false);
        setConnectionStatus('unknown');
        setAnalysisResult(null);
    };

    return (
        <div className="container mx-auto py-6 max-w-4xl">
            <div className="mb-6">
                <h1 className="text-3xl font-bold mb-2">Database Management & Analytics</h1>
                <p className="text-muted-foreground">
                    Analyze, organize, and seed your Firebase database for the tutor analytics dashboard.
                </p>
            </div>

            {/* Firebase Connection Test */}
            <Card className="mb-6">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Wifi className="h-5 w-5" />
                        Firebase Connection Test
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-4">
                        <Button
                            onClick={handleTestConnection}
                            disabled={isTesting}
                            variant="outline"
                            className="flex items-center gap-2"
                        >
                            {isTesting ? (
                                <RefreshCw className="h-4 w-4 animate-spin" />
                            ) : (
                                <Wifi className="h-4 w-4" />
                            )}
                            {isTesting ? 'Testing...' : 'Test Firebase Connection'}
                        </Button>

                        {connectionStatus === 'success' && (
                            <div className="flex items-center gap-2 text-green-600">
                                <CheckCircle className="h-4 w-4" />
                                <span>Connection Successful</span>
                            </div>
                        )}

                        {connectionStatus === 'failed' && (
                            <div className="flex items-center gap-2 text-red-600">
                                <AlertTriangle className="h-4 w-4" />
                                <span>Connection Failed</span>
                            </div>
                        )}
                    </div>

                    <p className="text-sm text-muted-foreground mt-2">
                        Test your Firebase connection before proceeding with other operations.
                    </p>
                </CardContent>
            </Card>

            {/* Database Analysis */}
            <Card className="mb-6">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Search className="h-5 w-5" />
                        Database Analysis
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-4">
                        <Button
                            onClick={handleAnalyzeDatabase}
                            disabled={isAnalyzing || connectionStatus === 'failed'}
                            variant="outline"
                            className="flex items-center gap-2"
                        >
                            {isAnalyzing ? (
                                <RefreshCw className="h-4 w-4 animate-spin" />
                            ) : (
                                <Search className="h-4 w-4" />
                            )}
                            {isAnalyzing ? 'Analyzing...' : 'Analyze Database'}
                        </Button>

                        {analysisResult && (
                            <div className="flex items-center gap-2 text-blue-600">
                                <CheckCircle className="h-4 w-4" />
                                <span>Analysis Complete</span>
                            </div>
                        )}
                    </div>

                    <p className="text-sm text-muted-foreground mt-2">
                        Analyze your current database structure to identify issues and missing data.
                    </p>
                </CardContent>
            </Card>

            {/* Database Organization */}
            <Card className="mb-6">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Wrench className="h-5 w-5" />
                        Database Organization
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-4">
                        <Button
                            onClick={handleOrganizeDatabase}
                            disabled={isOrganizing || connectionStatus === 'failed'}
                            variant="outline"
                            className="flex items-center gap-2"
                        >
                            {isOrganizing ? (
                                <RefreshCw className="h-4 w-4 animate-spin" />
                            ) : (
                                <Wrench className="h-4 w-4" />
                            )}
                            {isOrganizing ? 'Organizing...' : 'Organize Database'}
                        </Button>
                    </div>

                    <p className="text-sm text-muted-foreground mt-2">
                        Clean up and organize your database with proper structure for tutors, students, and analytics.
                    </p>
                </CardContent>
            </Card>

            {/* Sample Data Overview */}
            <Card className="mb-6">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Database className="h-5 w-5" />
                        Sample Data Overview
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3 text-sm">
                        <p><strong>Batch Management:</strong> 4 batches (3 active, 1 completed) with 28 total students</p>
                        <p><strong>Student Performance:</strong> Top performers and struggling students with detailed metrics</p>
                        <p><strong>Exam Analytics:</strong> 12 exams created/assigned with participation and completion rates</p>
                        <p><strong>Teaching Activity:</strong> 156 classes conducted with attendance and response time metrics</p>
                        <p><strong>Comparative Analytics:</strong> 2nd place ranking among 15 tutors</p>
                        <p><strong>Goals & Recognition:</strong> Syllabus progress, milestones, and performance ratings</p>
                    </div>
                </CardContent>
            </Card>

            {/* Important Notes */}
            <Card className="mb-6">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-yellow-600" />
                        Important Notes
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2 text-sm text-muted-foreground">
                        <p>• This will create/update data for <strong>tutor-01</strong></p>
                        <p>• Data will be stored in Firebase under <code>/tutors/tutor-01/analytics/main</code></p>
                        <p>• Sample students will also be created for testing</p>
                        <p>• Existing data will be overwritten</p>
                    </div>
                </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-4 mb-6">
                <Button
                    onClick={handleSeedAnalytics}
                    disabled={isSeeding || connectionStatus === 'failed'}
                    className="flex items-center gap-2"
                >
                    {isSeeding ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : (
                        <Database className="h-4 w-4" />
                    )}
                    {isSeeding ? 'Seeding Data...' : 'Seed Analytics Data'}
                </Button>

                {isSeeded && (
                    <Button
                        onClick={handleRefresh}
                        variant="outline"
                        className="flex items-center gap-2"
                    >
                        <RefreshCw className="h-4 w-4" />
                        Refresh
                    </Button>
                )}
            </div>

            {/* Success Message */}
            {isSeeded && (
                <Card className="mb-6 border-green-200 bg-green-50">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-2 text-green-800">
                            <CheckCircle className="h-5 w-5" />
                            <span className="font-medium">Data Seeded Successfully!</span>
                        </div>
                        <p className="text-green-700 mt-2">
                            The tutor analytics dashboard should now display sample data.
                            Navigate to <strong>/tutor/analytics</strong> to view the dashboard.
                        </p>
                    </CardContent>
                </Card>
            )}

            {/* Next Steps */}
            <Card className="mt-6">
                <CardHeader>
                    <CardTitle>Recommended Workflow</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2 text-sm">
                        <p>1. <strong>Test Firebase Connection</strong> - Ensure Firebase is accessible</p>
                        <p>2. <strong>Analyze Database</strong> - Check current structure and identify issues</p>
                        <p>3. <strong>Organize Database</strong> - Clean up and create proper structure</p>
                        <p>4. <strong>Seed Analytics Data</strong> - Create sample data for testing</p>
                        <p>5. <strong>View Dashboard</strong> - Navigate to <code>/tutor/analytics</code></p>
                        <p>6. <strong>Verify Data</strong> - Check all tabs show real data instead of zeros</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
