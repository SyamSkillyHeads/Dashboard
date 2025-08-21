
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createExamAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Loader2, PlusCircle } from 'lucide-react';

const examSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  batchId: z.string().min(1, 'Please select a batch'),
});

type ExamFormData = z.infer<typeof examSchema>;

export function CreateExamDialog() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ExamFormData>({
    resolver: zodResolver(examSchema),
    defaultValues: {
      title: '',
      batchId: '',
    },
  });

  const onSubmit = async (data: ExamFormData) => {
    setIsSubmitting(true);
    try {
      const result = await createExamAction(data);
      if (result.success) {
        toast({
          title: 'Exam Created!',
          description: `The exam "${data.title}" has been successfully created.`,
        });
        setOpen(false);
        form.reset();
        // Here you might want to trigger a refresh of the exams list
      } else {
        throw new Error(result.message || 'An unknown error occurred.');
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error Creating Exam',
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Create New Exam
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Create New Exam</DialogTitle>
            <DialogDescription>
              Fill in the details below to create a new exam.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right">
                Title
              </Label>
              <div className="col-span-3">
                <Input id="title" {...form.register('title')} className="w-full" />
                {form.formState.errors.title && (
                  <p className="pt-1 text-xs text-destructive">
                    {form.formState.errors.title.message}
                  </p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="batchId" className="text-right">
                Batch
              </Label>
              <div className="col-span-3">
                <Select onValueChange={(value) => form.setValue('batchId', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a batch" />
                  </SelectTrigger>
                  <SelectContent>
                    {/* In a real app, this would be populated from Firestore */}
                    <SelectItem value="CS101-Fall24">CS101-Fall24</SelectItem>
                    <SelectItem value="MECH201-Spring24">MECH201-Spring24</SelectItem>
                  </SelectContent>
                </Select>
                {form.formState.errors.batchId && (
                  <p className="pt-1 text-xs text-destructive">
                    {form.formState.errors.batchId.message}
                  </p>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Exam
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
