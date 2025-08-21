
'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSignInWithEmailAndPassword } from 'react-firebase-hooks/auth';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Loader2, BookOpenCheck, Eye, EyeOff, Lock, Mail, User, HelpCircle, AlertCircle, Database } from 'lucide-react';
import { testFirebaseConnection, testCredentials } from '@/lib/fetch-users';
import { verifyFirebaseSetup, getUserUIDs } from '@/lib/verify-setup';
import { createAllUserDocuments } from '@/lib/create-firestore-users';
import { checkUserApproval, activateApprovedUser } from '@/lib/user-approval-system';
import Link from 'next/link';

const userRoles = [
  { value: 'student', label: 'Student', description: 'Access your learning dashboard and take exams' },
  { value: 'tutor', label: 'Tutor', description: 'Create exams and manage question banks' },
  { value: 'client-admin', label: 'Client Admin', description: 'Manage your organization\'s data' },
  { value: 'super-admin', label: 'Super Admin', description: 'Platform-wide administration' },
];

function LoginForm() {
  const [email, setEmail] = useState('demo@example.com');
  const [password, setPassword] = useState('password123');
  const [selectedRole, setSelectedRole] = useState('student');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isDevelopment, setIsDevelopment] = useState(false);
  const [hasError, setHasError] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [signInWithEmailAndPassword, user, loading, error] =
    useSignInWithEmailAndPassword(auth || undefined);

  // Detect development environment
  useEffect(() => {
    try {
      const hostname = window.location.hostname;
      const port = window.location.port;

      // Check for development environment
      const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1';
      const isLocalIP = hostname.startsWith('192.168.') || hostname.startsWith('10.') || hostname.startsWith('172.');
      const isDevPort = port === '9002' || port === '3000';

      const isDev = isLocalhost || (isLocalIP && isDevPort);
      setIsDevelopment(isDev);

      console.log('Development environment detection:', {
        hostname,
        port,
        isLocalhost,
        isLocalIP,
        isDevPort,
        isDevelopment: isDev
      });
    } catch (err) {
      console.error('Error detecting development environment:', err);
      setIsDevelopment(false);
    }
  }, []);

  // Set role from URL params if available
  useEffect(() => {
    try {
      const roleFromUrl = searchParams.get('role');
      console.log('Role from URL:', roleFromUrl);
      if (roleFromUrl && userRoles.some(r => r.value === roleFromUrl)) {
        setSelectedRole(roleFromUrl);
        console.log('Setting selected role to:', roleFromUrl);
      } else {
        console.log('Using default role:', selectedRole);
      }
    } catch (err) {
      console.error('Error setting role from URL:', err);
      setSelectedRole('student');
    }
  }, [searchParams, selectedRole]);

  useEffect(() => {
    try {
      if (user) {
        const redirectPath = `/${selectedRole}`;
        console.log('User authenticated, redirecting to:', redirectPath);
        router.push(redirectPath);
      }
    } catch (err) {
      console.error('Error redirecting user:', err);
      setHasError(true);
    }
  }, [user, router, selectedRole]);

  useEffect(() => {
    try {
      if (error) {
        toast({
          variant: 'destructive',
          title: 'Authentication Failed',
          description: error.message,
        });
      }
    } catch (err) {
      console.error('Error showing error toast:', err);
    }
  }, [error, toast]);

  // Show error state if something went wrong
  if (hasError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center text-red-600">Something went wrong</CardTitle>
            <CardDescription className="text-center">
              Please refresh the page and try again.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button onClick={() => window.location.reload()}>
              Refresh Page
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Login attempt with:', { email, password, selectedRole, isDevelopment });

    if (!email || !password) {
      toast({
        variant: 'destructive',
        title: 'Missing Fields',
        description: 'Please enter both email and password.',
      });
      return;
    }
    setIsLoading(true);
    try {
      // Development bypass for testing
      if (isDevelopment && email === 'demo@example.com' && password === 'password123') {
        console.log('✅ Using development bypass for demo credentials');

        // Store development user data
        const devUser = {
          uid: 'dev-user-001',
          email: email,
          role: selectedRole,
          displayName: 'Demo User',
          isDevelopment: true
        };
        sessionStorage.setItem('devUser', JSON.stringify(devUser));
        console.log('✅ Stored dev user in sessionStorage:', devUser);

        toast({
          title: 'Development Mode',
          description: 'Using development bypass. Redirecting to dashboard...',
        });

        // Simulate successful login
        setTimeout(() => {
          const redirectPath = `/${selectedRole}`;
          console.log('🚀 Redirecting to:', redirectPath);
          router.push(redirectPath);
        }, 1000);
        return;
      }

      console.log('🔐 Attempting Firebase authentication...');

      // Check if user is approved before authentication
      const approvalCheck = await checkUserApproval(email);

      if (!approvalCheck.approved) {
        toast({
          variant: 'destructive',
          title: 'Access Denied',
          description: 'Your account has not been approved yet. Please contact your administrator.',
        });
        return;
      }

      // Regular Firebase authentication
      const result = await signInWithEmailAndPassword(email, password);
      if (result) {
        console.log('✅ Firebase authentication successful');

        // Activate the approved user
        await activateApprovedUser(email, result.user.uid);

        // Get user data from Firestore to determine role
        try {
          const userDoc = await getDoc(doc(db, 'users', result.user.uid));

          if (userDoc.exists()) {
            const userData = userDoc.data();
            const userRole = userData.role || selectedRole;

            toast({
              title: 'Login Successful',
              description: `Welcome back, ${userData.name || email}!`,
            });

            const redirectPath = `/${userRole}`;
            console.log('🚀 Redirecting to:', redirectPath);
            router.push(redirectPath);
          } else {
            // If user doesn't exist in Firestore, use selected role
            toast({
              title: 'Login Successful',
              description: `Welcome back!`,
            });

            const redirectPath = `/${selectedRole}`;
            console.log('🚀 Redirecting to:', redirectPath);
            router.push(redirectPath);
          }
        } catch (firestoreError) {
          console.error('❌ Firestore error:', firestoreError);
          // Fallback to selected role if Firestore fails
          const redirectPath = `/${selectedRole}`;
          console.log('🚀 Redirecting to fallback path:', redirectPath);
          router.push(redirectPath);
        }
      }
    } catch (error: any) {
      console.error('❌ Login error:', error);

      // Provide user-friendly error messages
      let errorMessage = 'An unexpected error occurred. Please try again.';

      if (error.code) {
        switch (error.code) {
          case 'auth/user-not-found':
            errorMessage = 'No account found with this email address.';
            break;
          case 'auth/wrong-password':
            errorMessage = 'Incorrect password. Please try again.';
            break;
          case 'auth/invalid-email':
            errorMessage = 'Please enter a valid email address.';
            break;
          case 'auth/too-many-requests':
            errorMessage = 'Too many failed attempts. Please try again later.';
            break;
          case 'auth/configuration-not-found':
            errorMessage = 'Authentication service is not properly configured. Please contact support.';
            break;
          case 'auth/network-request-failed':
            errorMessage = 'Network error. Please check your internet connection.';
            break;
          default:
            errorMessage = `Authentication failed: ${error.message}`;
        }
      }

      toast({
        variant: 'destructive',
        title: 'Authentication Failed',
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRoleChange = (role: string) => {
    setSelectedRole(role);
    // Update URL without navigation
    const url = new URL(window.location.href);
    url.searchParams.set('role', role);
    window.history.replaceState({}, '', url.toString());
  };

  const selectedRoleInfo = userRoles.find(r => r.value === selectedRole);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-grid-slate-100 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:bg-grid-slate-700/25 dark:[mask-image:linear-gradient(0deg,rgba(255,255,255,0.1),rgba(255,255,255,0.5))]" />

      {/* Logo and Back Link */}
      <div className="absolute top-6 left-6">
        <Link href="/" className="flex items-center gap-3 text-lg font-bold text-slate-700 dark:text-slate-200 hover:text-primary transition-colors">
          <BookOpenCheck className="h-8 w-8 text-primary" />
          <span className="font-headline">Wiseman</span>
        </Link>
      </div>

      {/* Main Login Card */}
      <Card className="w-full max-w-md relative z-10 shadow-2xl border-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
        <CardHeader className="space-y-4 text-center pb-6">
          <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
            <Lock className="h-6 w-6 text-primary" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              Welcome Back
            </CardTitle>
            <CardDescription className="text-slate-600 dark:text-slate-400 mt-2">
              Sign in to your {selectedRoleInfo?.label.toLowerCase()} account
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <form onSubmit={handleSignIn} className="space-y-4">
            {/* Role Selection */}
            <div className="space-y-2">
              <Label htmlFor="role" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                I am a...
              </Label>
              <Select value={selectedRole} onValueChange={handleRoleChange}>
                <SelectTrigger className="w-full h-11 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700">
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent>
                  {userRoles.map((role) => (
                    <SelectItem key={role.value} value={role.value} className="py-3">
                      <div className="flex flex-col items-start">
                        <span className="font-medium">{role.label}</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {role.description}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Email Field */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Email Address
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-11 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:border-primary focus:ring-primary/20"
                  required
                  aria-describedby="email-error"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 h-11 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 focus:border-primary focus:ring-primary/20"
                  required
                  aria-describedby="password-error"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-1 top-1/2 transform -translate-y-1/2 h-9 w-9 p-0 hover:bg-slate-200 dark:hover:bg-slate-700"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-slate-400" />
                  ) : (
                    <Eye className="h-4 w-4 text-slate-400" />
                  )}
                </Button>
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <AlertCircle className="h-4 w-4 text-red-500" />
                <span className="text-sm text-red-700 dark:text-red-400">
                  {error.message}
                </span>
              </div>
            )}

            {/* Sign In Button */}
            <Button
              type="submit"
              className="w-full h-11 bg-primary hover:bg-primary/90 text-white font-medium"
              disabled={loading || isLoading}
              aria-describedby="submit-status"
            >
              {(loading || isLoading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Sign In
            </Button>
          </form>

          {/* Secondary Actions */}
          <div className="flex items-center justify-between pt-2">
            <Link
              href="/help"
              className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
            >
              <HelpCircle className="h-4 w-4" />
              Need Help?
            </Link>
            <Link
              href="/forgot-password"
              className="text-sm text-slate-600 dark:text-slate-400 hover:text-primary transition-colors"
            >
              Forgot Password?
            </Link>
          </div>

          {/* Development Mode Notice */}
          {isDevelopment && (
            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <p className="text-xs text-blue-700 dark:text-blue-400 text-center mb-3">
                <strong>Development Mode:</strong> Use <code>demo@example.com</code> / <code>password123</code> to test the application while Firebase is being configured.
              </p>

              {/* Firebase Test Section */}
              <div className="border-t border-blue-200 dark:border-blue-700 pt-3">
                <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400 mb-2">
                  <Database className="h-4 w-4" />
                  <span className="text-xs font-medium">Firebase Connection Test</span>
                </div>

                <div className="space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      try {
                        const result = await testFirebaseConnection();
                        if (result.success) {
                          toast({
                            title: 'Firebase Connected!',
                            description: `Successfully connected to project: ${result.projectId}`,
                          });
                        } else {
                          toast({
                            variant: 'destructive',
                            title: 'Firebase Connection Failed',
                            description: result.message,
                          });
                        }
                      } catch (error) {
                        toast({
                          variant: 'destructive',
                          title: 'Test Failed',
                          description: 'Error testing Firebase connection',
                        });
                      }
                    }}
                    className="w-full"
                  >
                    Test Firebase Connection
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      try {
                        const uids = await getUserUIDs();
                        console.log('User UIDs:', uids);
                        toast({
                          title: 'UIDs Retrieved',
                          description: 'Check browser console for user UIDs',
                        });
                      } catch (error) {
                        toast({
                          variant: 'destructive',
                          title: 'Failed to get UIDs',
                          description: 'Error retrieving user UIDs',
                        });
                      }
                    }}
                    className="w-full"
                  >
                    Get User UIDs
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      try {
                        const results = await verifyFirebaseSetup();
                        const successCount = results.filter(r => r.success).length;
                        toast({
                          title: 'Setup Verification Complete',
                          description: `${successCount}/${results.length} users configured correctly`,
                        });
                      } catch (error) {
                        toast({
                          variant: 'destructive',
                          title: 'Verification Failed',
                          description: 'Error verifying Firebase setup',
                        });
                      }
                    }}
                    className="w-full"
                  >
                    Verify Setup
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      try {
                        const results = await createAllUserDocuments();
                        const successCount = results.filter(r => r.success).length;
                        toast({
                          title: 'Firestore Documents Created',
                          description: `${successCount}/${results.length} user documents created successfully`,
                        });
                      } catch (error) {
                        toast({
                          variant: 'destructive',
                          title: 'Creation Failed',
                          description: 'Error creating Firestore documents',
                        });
                      }
                    }}
                    className="w-full"
                  >
                    Create Firestore Documents
                  </Button>
                </div>

                <div className="text-xs text-blue-600 dark:text-blue-400">
                  <p className="font-medium mb-2">Test Credentials to Try:</p>
                  <div className="space-y-1">
                    {testCredentials.map((cred, index) => (
                      <div key={index} className="bg-blue-100 dark:bg-blue-900/30 rounded px-2 py-1">
                        <span className="font-mono text-xs">
                          {cred.email} / {cred.password} ({cred.role})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Status Announcements for Screen Readers */}
      <div id="submit-status" className="sr-only" aria-live="polite">
        {loading || isLoading ? 'Signing in...' : ''}
      </div>
      <div id="email-error" className="sr-only" aria-live="polite">
        {!email ? 'Email is required' : ''}
      </div>
      <div id="password-error" className="sr-only" aria-live="polite">
        {!password ? 'Password is required' : ''}
      </div>

      {/* Footer */}
      <footer className="absolute bottom-6 text-center text-sm text-slate-500 dark:text-slate-400">
        <p>&copy; {new Date().getFullYear()} Wiseman. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-slate-600 dark:text-slate-400">Loading login form...</p>
        </div>
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
