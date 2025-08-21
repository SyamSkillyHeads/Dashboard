'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { seedClientAnalytics } from '@/lib/seed-client-analytics';
import { Database, CheckCircle, AlertTriangle, RefreshCw, BarChart3 } from 'lucide-react';

export default function SeedClientAnalyticsPage() {
    const [isSeeding, setIsSeeding] = useState(false);
    const [isSeeded, setIsSeeded] = useState(false);
    const { toast } = useToast();

    const handleSeedAnalytics = async () => {
        setIsSeeding(true);
        try {
            await seedClientAnalytics();
            setIsSeeded(true);
            toast({
                title: 'Success!',
                description: 'Client analytics data has been seeded successfully.',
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
    };

    return (
        <div className="container mx-auto py-6 max-w-4xl">
            <div className="mb-6">
                <h1 className="text-3xl font-bold mb-2">Seed Client Analytics Data</h1>
                <p className="text-muted-foreground">
                    This page will create sample analytics data for the client admin dashboard.
                </p>
            </div>

            {/* Sample Data Overview */}
            <Card className="mb-6">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5" />
                        Sample Data Overview
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3 text-sm">
                        <p><strong>Client:</strong> Exemplify Education (client-01)</p>
                        <p><strong>Tutors:</strong> 4 active tutors (Mathematics, Physics, Chemistry, Biology)</p>
                        <p><strong>Batches:</strong> 5 active batches with different subjects</p>
                        <p><strong>Students:</strong> 7 sample students across different batches</p>
                        <p><strong>Exams:</strong> 3 sample exams with results and participation data</p>
                        <p><strong>Analytics:</strong> Comprehensive metrics and trends</p>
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
                        <p>• This will create/update data for <strong>client-01</strong></p>
                        <p>• Data will be stored in Firebase under <code>/clients/client-01/analytics/main</code></p>
                        <p>• Sample tutors, batches, students, and exams will also be created</p>
                        <p>• Existing data will be overwritten</p>
                    </div>
                </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-4 mb-6">
                <Button
                    onClick={handleSeedAnalytics}
                    disabled={isSeeding}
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
                            The client analytics dashboard should now display sample data.
                            Navigate to <strong>/client-admin/analytics</strong> to view the dashboard.
                        </p>
                    </CardContent>
                </Card>
            )}

            {/* Next Steps */}
            <Card className="mt-6">
                <CardHeader>
                    <CardTitle>Next Steps</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2 text-sm">
                        <p>1. Click "Seed Analytics Data" to create sample data</p>
                        <p>2. Navigate to <code>/client-admin/analytics</code> to view the dashboard</p>
                        <p>3. Check all tabs: Overview, Tutors, Batches, Students, Exams, Goals</p>
                        <p>4. Verify that real data is displayed instead of zeros</p>
                        <p>5. Explore the comprehensive analytics metrics</p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
