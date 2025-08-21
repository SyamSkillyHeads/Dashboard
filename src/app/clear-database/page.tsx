
"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { clearDatabaseAction } from '@/app/actions';
import { Loader2, CheckCircle, AlertTriangle, Trash2 } from 'lucide-react';
import Link from 'next/link';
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
} from "@/components/ui/alert-dialog"


export default function ClearDatabasePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);
  const { toast } = useToast();

  const handleClear = async () => {
    setIsLoading(true);
    setIsSuccess(false);
    setIsError(false);

    const result = await clearDatabaseAction();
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
          <CardTitle className="text-2xl font-headline">Clear Firestore Database</CardTitle>
          <CardDescription>
            This action will delete all documents from the main collections. It will NOT delete user accounts from Firebase Authentication.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="w-full" disabled={isLoading || isSuccess}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                <Trash2 className="mr-2 h-4 w-4" />
                {isSuccess ? 'Database Cleared' : isLoading ? 'Clearing...' : 'Clear All Data'}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete all data from your collections but will not affect user authentication accounts.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleClear} className="bg-destructive hover:bg-destructive/90">Continue</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          {isSuccess && (
            <div className="text-center text-green-600 flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              <p>Your database is now empty.</p>
            </div>
          )}
          {isError && (
            <div className="text-center text-destructive flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              <p>Something went wrong. Check the console for errors.</p>
            </div>
          )}

        </CardContent>
        <CardFooter>
          <Button asChild variant="outline" className="w-full">
            <Link href="/">Go to Home Page</Link>
          </Button>
        </CardFooter>
      </Card>
      <footer className="mt-12 text-center text-muted-foreground text-sm">
        <p>&copy; {new Date().getFullYear()} Wiseman. All Rights Reserved.</p>
      </footer>
    </div>
  );
}
