'use client';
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { GraduationCap, Users, BookCopy, BarChart3, Database } from 'lucide-react';
import type { Tutor, Student, Exam } from '@/lib/types';
import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, onSnapshot } from 'firebase/firestore';
import { CreateExamDialog } from '@/components/create-exam-dialog';
import { CreateUserDialog } from '@/components/user-management/create-user-dialog';
import { ApprovalRequests } from '@/components/user-management/approval-requests';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Link from 'next/link';

export default function ClientAdminDashboard() {
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [upcomingExams, setUpcomingExams] = useState<Exam[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    // Check for development user
    const devUser = sessionStorage.getItem('devUser');
    if (devUser) {
      try {
        const userData = JSON.parse(devUser);
        setCurrentUser(userData);
        console.log('🔍 Development user detected:', userData);
      } catch (e) {
        console.error('Failed to parse dev user:', e);
      }
    }

    const unsubTutors = onSnapshot(collection(db, 'tutors'), (snapshot) => {
      const tutorsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Tutor));
      setTutors(tutorsData);
    });

    const unsubStudents = onSnapshot(collection(db, 'students'), (snapshot) => {
      const studentsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student));
      setStudents(studentsData);
    });

    const unsubExams = onSnapshot(collection(db, 'exams'), (snapshot) => {
      const examsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Exam));
      setUpcomingExams(examsData.filter(e => e.status !== 'completed'));
    });

    return () => {
      unsubTutors();
      unsubStudents();
      unsubExams();
    }
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold font-headline">
          Client Admin Dashboard
        </h1>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/client-admin/analytics">
              <BarChart3 className="mr-2 h-4 w-4" /> Analytics
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/client-admin/seed-analytics">
              <Database className="mr-2 h-4 w-4" /> Seed Data
            </Link>
          </Button>
          <CreateExamDialog />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tutors</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tutors.length}</div>
            <p className="text-xs text-muted-foreground">
              Managed within your organization
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{students.length}</div>
            <p className="text-xs text-muted-foreground">
              Enrolled in active batches
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Batches</CardTitle>
            <BookCopy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {/* This is hardcoded as there's no batches collection yet */}
            <div className="text-2xl font-bold">1</div>
            <p className="text-xs text-muted-foreground">
              Across all departments
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upcoming Exams</CardTitle>
          <CardDescription>
            Exams scheduled for your organization.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Batch</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {upcomingExams.length > 0 ? (
                upcomingExams.map((exam) => (
                  <TableRow key={exam.id}>
                    <TableCell className="font-medium">{exam.title}</TableCell>
                    <TableCell>{exam.batchId}</TableCell>
                    <TableCell>{new Date(exam.targetDate).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">{exam.status}</Badge>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center">
                    No upcoming exams.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* User Management Section - Only show if currentUser is client-admin */}
      {currentUser?.role === 'client-admin' && (
        <Card>
          <CardHeader>
            <CardTitle>User Management</CardTitle>
            <CardDescription>
              Create new users and manage approval requests.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="create" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="create">Create User</TabsTrigger>
                <TabsTrigger value="approvals">Approval Requests</TabsTrigger>
              </TabsList>
              <TabsContent value="create" className="space-y-4">
                <CreateUserDialog
                  currentUser={currentUser}
                  onUserCreated={() => {
                    // Refresh data if needed
                  }}
                />
              </TabsContent>
              <TabsContent value="approvals" className="space-y-4">
                <ApprovalRequests currentUser={currentUser} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
