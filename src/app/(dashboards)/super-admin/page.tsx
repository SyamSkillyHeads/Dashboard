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
import { School, Users, FileText, BarChart as BarChartIcon, Database, Trash2, AlertTriangle } from 'lucide-react';
import {
  Bar,
  BarChart,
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
import type { Client, Exam, User } from '@/lib/types';
import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs, doc, getDoc } from 'firebase/firestore';
import { seedDatabaseAction, clearDatabaseAction, testFirebaseAdminAction, seedFirestoreOnlyAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { CreateUserDialog } from '@/components/user-management/create-user-dialog';
import { ApprovalRequests } from '@/components/user-management/approval-requests';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { testApprovalSystem, testSpecificScenarios } from '@/lib/test-approval-system';
import { testAnalyticsSeeding } from '@/lib/quick-seed-analytics';

const chartConfig = {
  clients: {
    label: 'New Clients',
    color: 'hsl(var(--chart-1))',
    icon: BarChartIcon,
  },
} satisfies ChartConfig;

export default function SuperAdminDashboard() {
  const [clients, setClients] = useState<Client[]>([]);
  const [clientGrowthData, setClientGrowthData] = useState<any[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [activeExams, setActiveExams] = useState(0);
  const [isSeeding, setIsSeeding] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [clientsSnapshot, clientGrowthSnapshot, examsSnapshot, tutorsSnapshot, studentsSnapshot] = await Promise.all([
          getDocs(collection(db, 'clients')),
          getDoc(doc(db, 'analytics', 'clientGrowth')),
          getDocs(collection(db, 'exams')),
          getDocs(collection(db, 'tutors')),
          getDocs(collection(db, 'students')),
        ]);

        const clientsData = clientsSnapshot.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() } as Client)
        );
        setClients(clientsData);

        if (clientGrowthSnapshot.exists()) {
          setClientGrowthData(clientGrowthSnapshot.data().data);
        }

        const examsData = examsSnapshot.docs.map(
          (doc) => doc.data() as Exam
        );
        setActiveExams(examsData.filter(e => e.status === 'ongoing' || e.status === 'published').length);

        setTotalUsers(tutorsSnapshot.size + studentsSnapshot.size);

      } catch (error) {
        console.error("Error fetching super admin data: ", error);
      }
    };
    fetchDashboardData();
  }, []);

  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    try {
      const result = await seedDatabaseAction();
      if (result.success) {
        toast({
          title: "Database Seeded Successfully",
          description: result.message,
        });
        // Refresh dashboard data
        window.location.reload();
      } else {
        toast({
          variant: "destructive",
          title: "Seeding Failed",
          description: result.message,
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "An unexpected error occurred while seeding the database.",
      });
    } finally {
      setIsSeeding(false);
    }
  };

  const handleClearDatabase = async () => {
    setIsClearing(true);
    try {
      const result = await clearDatabaseAction();
      if (result.success) {
        toast({
          title: "Database Cleared Successfully",
          description: result.message,
        });
        // Refresh dashboard data
        window.location.reload();
      } else {
        toast({
          variant: "destructive",
          title: "Clearing Failed",
          description: result.message,
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "An unexpected error occurred while clearing the database.",
      });
    } finally {
      setIsClearing(false);
    }
  };

  const handleTestApprovalSystem = async () => {
    setIsTesting(true);
    try {
      await testApprovalSystem();
      toast({
        title: 'Test Complete',
        description: 'Approval system test completed. Check console for results.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Test Error',
        description: 'Failed to run approval system test.',
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleTestSpecificScenarios = async () => {
    setIsTesting(true);
    try {
      await testSpecificScenarios();
      toast({
        title: 'Scenarios Test Complete',
        description: 'Specific scenarios test completed. Check console for results.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Test Error',
        description: 'Failed to run scenarios test.',
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleTestAnalyticsSeeding = async () => {
    setIsTesting(true);
    try {
      await testAnalyticsSeeding();
      toast({
        title: 'Analytics Seeding Complete',
        description: 'Analytics data seeded for test students. Check console for results.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Analytics Seeding Failed',
        description: 'Error seeding analytics data.',
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold font-headline">Super Admin Dashboard</h1>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
            <School className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{clients.length}</div>
            <p className="text-xs text-muted-foreground">
              +2 since last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              Across all clients
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Exams Globally
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeExams}</div>
            <p className="text-xs text-muted-foreground">
              Ongoing or published
            </p>
          </CardContent>
        </Card>
      </div>

      {/* User Management Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            User Management
          </CardTitle>
          <CardDescription>
            Create new users and manage approval requests.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="create" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="create">Create Users</TabsTrigger>
              <TabsTrigger value="approvals">Approval Requests</TabsTrigger>
            </TabsList>
            <TabsContent value="create" className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">Create New Users</h4>
                  <p className="text-sm text-muted-foreground">
                    Create new users with hierarchical approval workflow.
                  </p>
                </div>
                <CreateUserDialog
                  currentUser={{
                    uid: 'super-admin-uid',
                    email: 'admin@examplify.com',
                    name: 'Super Admin',
                    role: 'super-admin',
                    isActive: true,
                    createdAt: new Date()
                  }}
                  onUserCreated={() => {
                    // Refresh dashboard data
                    window.location.reload();
                  }}
                />
              </div>
            </TabsContent>
            <TabsContent value="approvals">
              <ApprovalRequests
                currentUser={{
                  uid: 'super-admin-uid',
                  email: 'admin@examplify.com',
                  name: 'Super Admin',
                  role: 'super-admin',
                  isActive: true,
                  createdAt: new Date()
                }}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Database Management Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Database Management
          </CardTitle>
          <CardDescription>
            Administrative tools for database operations. Use with extreme caution.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Test Firebase Admin SDK</h4>
              <p className="text-xs text-muted-foreground">
                Test if Firebase Admin SDK is working correctly before seeding.
              </p>
              <Button
                onClick={async () => {
                  const result = await testFirebaseAdminAction();
                  if (result.success) {
                    toast({
                      title: "Firebase Admin Test",
                      description: result.message,
                    });
                  } else {
                    toast({
                      variant: "destructive",
                      title: "Firebase Admin Test Failed",
                      description: result.message,
                    });
                  }
                }}
                variant="outline"
                size="sm"
                className="w-full"
              >
                Test Firebase Admin SDK
              </Button>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Seed Database (Full)</h4>
              <p className="text-xs text-muted-foreground">
                Populate the database with sample data including authentication users.
              </p>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isSeeding}
                    className="w-full"
                  >
                    {isSeeding ? 'Seeding...' : 'Seed Database (Full)'}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Seed Database (Full)</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will populate your database with sample data including clients, tutors, students, and questions.
                      This action is safe and can be undone by clearing the database.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleSeedDatabase}>
                      Seed Database (Full)
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium text-sm">Seed Firestore Only</h4>
              <p className="text-xs text-muted-foreground">
                Populate Firestore with sample data (no authentication users).
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  setIsSeeding(true);
                  try {
                    const result = await seedFirestoreOnlyAction();
                    if (result.success) {
                      toast({
                        title: "Success",
                        description: result.message,
                      });
                    } else {
                      toast({
                        variant: "destructive",
                        title: "Error",
                        description: result.message,
                      });
                    }
                  } catch (error) {
                    toast({
                      variant: "destructive",
                      title: "Error",
                      description: "An unexpected error occurred.",
                    });
                  } finally {
                    setIsSeeding(false);
                  }
                }}
                disabled={isSeeding}
                className="w-full"
              >
                {isSeeding ? 'Seeding...' : 'Seed Firestore Only'}
              </Button>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium text-sm">Clear Database</h4>
              <p className="text-xs text-muted-foreground">
                Remove all data from the database. This action cannot be undone.
              </p>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="destructive"
                    size="sm"
                    disabled={isClearing}
                    className="w-full"
                  >
                    {isClearing ? 'Clearing...' : 'Clear Database'}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-destructive" />
                      Clear Database
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      <strong>Warning:</strong> This action will permanently delete ALL data from your database including clients,
                      users, exams, and questions. This action cannot be undone. Are you absolutely sure you want to proceed?
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleClearDatabase}
                      className="bg-destructive hover:bg-destructive/90"
                    >
                      Yes, Clear All Data
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>

          {/* Approval System Testing */}
          <div className="border-t pt-4 mt-4">
            <h4 className="font-medium text-sm mb-2">Approval System Testing</h4>
            <p className="text-xs text-muted-foreground mb-4">
              Test the hierarchical user approval system functionality.
            </p>
            <div className="grid gap-2 md:grid-cols-3">
              <Button
                variant="outline"
                size="sm"
                disabled={isTesting}
                onClick={handleTestApprovalSystem}
                className="w-full"
              >
                {isTesting ? 'Testing...' : 'Test Approval System'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={isTesting}
                onClick={handleTestSpecificScenarios}
                className="w-full"
              >
                {isTesting ? 'Testing...' : 'Test Scenarios'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={isTesting}
                onClick={handleTestAnalyticsSeeding}
                className="w-full"
              >
                {isTesting ? 'Seeding...' : 'Seed Analytics Data'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Client Growth</CardTitle>
            <CardDescription>New clients per month</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <BarChart data={clientGrowthData} accessibilityLayer>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar
                  dataKey="clients"
                  fill="var(--color-clients)"
                  radius={4}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Client Management</CardTitle>
            <CardDescription>
              Overview of all clients on the platform.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Users</TableHead>
                  <TableHead>Since</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clients.length > 0 ? (
                  clients.map((client) => (
                    <TableRow key={client.id}>
                      <TableCell className="font-medium">
                        {client.name}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            client.status === 'active' ? 'default' : 'secondary'
                          }
                          className={
                            client.status === 'active'
                              ? 'bg-green-500/20 text-green-700'
                              : ''
                          }
                        >
                          {client.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {client.maxLicences.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        {new Date(client.contractEndDate).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center">
                      No clients found.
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
