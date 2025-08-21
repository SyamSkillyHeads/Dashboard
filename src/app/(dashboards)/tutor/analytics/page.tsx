'use client';

import { TutorAnalyticsDashboard } from '@/components/tutor-analytics/tutor-analytics-dashboard';

export default function TutorAnalyticsPage() {
    // In a real app, this would come from auth context
    const tutorId = 'tutor-01';

    return (
        <div className="container mx-auto py-6">
            <TutorAnalyticsDashboard tutorId={tutorId} />
        </div>
    );
}
