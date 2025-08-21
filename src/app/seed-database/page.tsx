"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { seedDatabaseAction } from '@/app/actions';
import { Loader2, CheckCircle, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function SeedDatabasePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);
  const { toast } = useToast();

  const handleSeed = async () => {
    setIsLoading(true);
    setIsSuccess(false);
    setIsError(false);
    const result = await seedDatabaseAction();
    if (result.success) {
      toast({
        title: "Success!",
        description: result.message,
      });
      setIsSuccess(true);
    } else {
      toast({
        variant: "destructive",
        title: "Error",
        description: result.message,
      });
      setIsError(true);
    }
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Seed Firestore Database</CardTitle>
          <CardDescription>
            Click the button below to populate your Firestore database with the initial sample data. This is a one-time action.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <Button onClick={handleSeed} disabled={isLoading || isSuccess} className="w-full">
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isSuccess ? 'Database Seeded' : 'Seed Database'}
          </Button>
          {isSuccess && (
            <div className="text-center text-green-600 flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              <p>Your database is ready. You can now visit the dashboards.</p>
            </div>
          )}
          {isError && (
            <div className="text-center text-destructive flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              <p>Something went wrong. Check the console for errors.</p>
            </div>
          )}
          {isSuccess && (
            <Button asChild variant="outline" className="w-full mt-4">
              <Link href="/">Go to Home Page</Link>
            </Button>
          )}
        </CardContent>
      </Card>
      <footer className="mt-12 text-center text-muted-foreground text-sm">
        <p>&copy; {new Date().getFullYear()} Wiseman. All Rights Reserved.</p>
      </footer>
    </div>
  );
}
