'use client';

import { ClientAdminAnalyticsDashboard } from '@/components/client-admin-analytics/client-admin-analytics-dashboard';

export default function ClientAdminAnalyticsPage() {
    const clientId = 'client-01'; // Hardcoded for demo, should come from auth context

    return (
        <div className="container mx-auto py-6">
            <ClientAdminAnalyticsDashboard clientId={clientId} />
        </div>
    );
}
