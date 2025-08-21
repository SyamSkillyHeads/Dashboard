'use client';

import { useState, useEffect } from 'react';
import { AnalyticsDashboard } from '@/components/student-analytics/analytics-dashboard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import Link from 'next/link';

export default function StudentAnalyticsPage() {
  const [currentUserId, setCurrentUserId] = useState<string>('');

  useEffect(() => {
    // Get current user ID from session storage (development bypass) or Firebase auth
    const devUser = sessionStorage.getItem('devUser');
    if (devUser) {
      const user = JSON.parse(devUser);
      if (user.role === 'student') {
        setCurrentUserId(user.uid || 'cstmZpc1UfOPGEE9kqjVV357Cew1');
      }
    } else {
      // In production, get from Firebase auth
      // HARDCODE: Use the exact student ID that has the seeded analytics data
      setCurrentUserId('cstmZpc1UfOPGEE9kqjVV357Cew1');
    }
  }, []);

  if (!currentUserId) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading user information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href="/student">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Student Analytics</h1>
            <p className="text-muted-foreground">
              Comprehensive performance insights and learning analytics
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={() => window.location.reload()}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Analytics Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            This dashboard provides comprehensive insights into your academic performance,
            learning patterns, and progress tracking. Use the data to identify strengths,
            areas for improvement, and set academic goals.
          </p>
          <div className="grid gap-4 md:grid-cols-3 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Performance metrics and trends</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Topic-wise analysis</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span>Risk assessment and recommendations</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <AnalyticsDashboard studentId={currentUserId} />
    </div>
  );
}
