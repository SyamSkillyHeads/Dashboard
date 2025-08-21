'use client';

import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Bell, FileText, ArrowRight, BarChart3 } from 'lucide-react';
import {
  Line,
  LineChart,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useState, useEffect } from 'react';
import type { Result, Notification, Exam } from '@/lib/types';
import { db } from '@/lib/firebase';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';

const chartConfig = {
  score: {
    label: 'My Score',
    color: 'hsl(var(--chart-1))',
  },
} satisfies ChartConfig;

function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const notificationsSnapshot = await getDocs(collection(db, 'notifications'));
        const notificationsData = notificationsSnapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as Notification)
        );
        setNotifications(notificationsData);
      } catch (error) {
        console.error("Error fetching notifications: ", error);
      }
    }
    fetchNotifications();
  }, []);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <Bell className="h-4 w-4" />
          {notifications.length > 0 && (
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Notifications</h4>
            <p className="text-sm text-muted-foreground">
              You have {notifications.length} unread messages.
            </p>
          </div>
          <div className="grid gap-2">
            {notifications.length > 0 ? (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className="grid grid-cols-[25px_1fr] items-start pb-4 last:pb-0"
                >
                  <span className="flex h-2 w-2 translate-y-1 rounded-full bg-primary" />
                  <div className="grid gap-1">
                    <p className="text-sm font-medium">
                      {notification.createdBy}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {notification.message}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">
                No new notifications.
              </p>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default function StudentDashboard() {
  const [results, setResults] = useState<Result[]>([]);
  const [performanceData, setPerformanceData] = useState<any[]>([]);
  const [upcomingExam, setUpcomingExam] = useState<Exam | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
        try {
            const [resultsSnapshot, performanceSnapshot, examsSnapshot] = await Promise.all([
                getDocs(collection(db, 'results')),
                getDoc(doc(db, 'analytics', 'studentPerformance')),
                getDocs(collection(db, 'exams')),
            ]);

            const resultsData = resultsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Result));
            setResults(resultsData);

            if (performanceSnapshot.exists()) {
                setPerformanceData(performanceSnapshot.data().data);
            }
            
            const examsData = examsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Exam));
            const nextExam = examsData.find(e => e.status === 'published');
            setUpcomingExam(nextExam || null);

        } catch (error) {
            console.error("Error fetching student dashboard data: ", error);
        }
    };
    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold font-headline">Student Dashboard</h1>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline">
            <Link href="/student/analytics">
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </Link>
          </Button>
          <Notifications />
        </div>
      </div>

      {upcomingExam ? (
        <Card className="bg-primary text-primary-foreground">
        <CardHeader>
          <div className="flex items-center gap-4">
            <FileText className="h-8 w-8" />
            <div>
              <CardTitle className="text-2xl font-headline">{upcomingExam.title}</CardTitle>
              <CardDescription className="text-primary-foreground/80">
                Your next exam is approaching. Are you ready?
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <p>
              Scheduled for: <strong>{upcomingExam.targetDate}</strong>
            </p>
            <Button variant="secondary" asChild>
              <Link href={`/student/exam/${upcomingExam.id}`}>
                Start Exam <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
      ) : (
        <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
                No upcoming exams scheduled.
            </CardContent>
        </Card>
      )}
      

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>My Performance Trend</CardTitle>
            <CardDescription>Your scores on recent exams.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <LineChart
                data={performanceData}
                margin={{ top: 5, right: 20, left: -10, bottom: 0 }}
                accessibilityLayer
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                />
                <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="var(--color-score)"
                  strokeWidth={2}
                  dot={true}
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Recent Results</CardTitle>
            <CardDescription>Check your scores from past exams.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Exam Title</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.length > 0 ? (
                  results.map((result) => (
                    <TableRow key={result.id}>
                      <TableCell className="font-medium">
                        {result.examTitle}
                      </TableCell>
                      <TableCell>{result.score}</TableCell>
                      <TableCell>{result.date}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center">
                      No results found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
