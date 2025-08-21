
"use client"

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { generateExamQuestionsAction, saveQuestionsAction, validateQuestionQualityAction } from '@/app/actions';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle, Lightbulb, Loader2, List, Save, ShieldCheck, Thermometer } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { Question } from '@/lib/types';

const generatorSchema = z.object({
    topic: z.string().min(3, 'Topic must be at least 3 characters'),
    difficulty: z.enum(['easy', 'medium', 'hard', 'university']),
    numberOfQuestions: z.coerce.number().min(1).max(10),
});

const validatorSchema = z.object({
    questionText: z.string().min(10, 'Question must be at least 10 characters'),
    topic: z.string().min(3, 'Topic must be at least 3 characters'),
    difficulty: z.enum(['easy', 'medium', 'hard']),
});

type GeneratorFormData = z.infer<typeof generatorSchema>;
type ValidatorFormData = z.infer<typeof validatorSchema>;
type ValidationResult = {
    difficultyAssessment: string;
    clarityAssessment: string;
    topicAlignmentAssessment: string;
    overallFeedback: string;
};

export function QuestionCreator() {
    const { toast } = useToast();
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isValidating, setIsValidating] = useState(false);
    const [generatedQuestions, setGeneratedQuestions] = useState<string[]>([]);
    const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);

    const generatorForm = useForm<GeneratorFormData>({
        resolver: zodResolver(generatorSchema),
        defaultValues: { topic: '', difficulty: 'medium', numberOfQuestions: 5 }
    });
    const validatorForm = useForm<ValidatorFormData>({
        resolver: zodResolver(validatorSchema),
        defaultValues: { questionText: '', topic: '', difficulty: 'medium' }
    });

    const onGenerateSubmit = async (data: GeneratorFormData) => {
        setIsGenerating(true);
        setGeneratedQuestions([]);
        try {
            const result = await generateExamQuestionsAction(data);
            setGeneratedQuestions(result.questions);
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Error Generating Questions',
                description: 'An unexpected error occurred. Please try again.',
            });
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSaveQuestions = async () => {
        setIsSaving(true);
        try {
            const questionsToSave: Partial<Question>[] = generatedQuestions.map(q => ({
                questionText: q,
                tags: [generatorForm.getValues('topic')],
                difficulty: generatorForm.getValues('difficulty'),
            }));
            const result = await saveQuestionsAction(questionsToSave);
            if (result.success) {
                toast({
                    title: 'Success!',
                    description: result.message,
                })
                setGeneratedQuestions([]);
            }
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Error Saving Questions',
                description: 'An unexpected error occurred. Please try again.',
            });
        } finally {
            setIsSaving(false);
        }
    }

    const onValidateSubmit = async (data: ValidatorFormData) => {
        setIsValidating(true);
        setValidationResult(null);
        try {
            const result = await validateQuestionQualityAction(data);
            setValidationResult(result);
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Error Validating Question',
                description: 'An unexpected error occurred. Please try again.',
            });
        } finally {
            setIsValidating(false);
        }
    };

    return (
        <Tabs defaultValue="generator" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="generator">Generate with AI</TabsTrigger>
                <TabsTrigger value="validator">Validate Question</TabsTrigger>
            </TabsList>
            <TabsContent value="generator">
                <Card>
                    <CardHeader>
                        <CardTitle>AI Question Generator</CardTitle>
                        <CardDescription>Provide a topic and let AI create multiple-choice questions for you.</CardDescription>
                    </CardHeader>
                    <form onSubmit={generatorForm.handleSubmit(onGenerateSubmit)}>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="topic">Topic</Label>
                                <Input id="topic" {...generatorForm.register('topic')} placeholder="e.g., Quantum Physics" />
                                {generatorForm.formState.errors.topic && <p className="text-sm text-destructive">{generatorForm.formState.errors.topic.message}</p>}
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="difficulty">Difficulty</Label>
                                    <Select onValueChange={(value: 'easy' | 'medium' | 'hard' | 'university') => generatorForm.setValue('difficulty', value)} defaultValue="medium">
                                        <SelectTrigger id="difficulty">
                                            <SelectValue placeholder="Select difficulty" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="easy">Easy</SelectItem>
                                            <SelectItem value="medium">Medium</SelectItem>
                                            <SelectItem value="hard">Hard</SelectItem>
                                            <SelectItem value="university">University</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="numberOfQuestions">Number of Questions</Label>
                                    <Input id="numberOfQuestions" type="number" {...generatorForm.register('numberOfQuestions')} />
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button type="submit" disabled={isGenerating}>
                                {isGenerating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Generate Questions
                            </Button>
                        </CardFooter>
                    </form>
                </Card>
                {generatedQuestions.length > 0 && (
                    <Card className="mt-6">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>Generated Questions</CardTitle>
                            <Button onClick={handleSaveQuestions} disabled={isSaving}>
                                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                <Save className="mr-2 h-4 w-4" /> Save to Question Bank
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-2">
                                {generatedQuestions.map((q, i) => (
                                    <li key={i} className="flex items-start gap-2 p-2 bg-accent/50 rounded-md">
                                        <List className="h-4 w-4 mt-1 text-primary shrink-0" />
                                        <span>{q}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                )}
            </TabsContent>
            <TabsContent value="validator">
                <Card>
                    <CardHeader>
                        <CardTitle>AI Question Validator</CardTitle>
                        <CardDescription>Get feedback on the quality, clarity, and difficulty of your question.</CardDescription>
                    </CardHeader>
                    <form onSubmit={validatorForm.handleSubmit(onValidateSubmit)}>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="questionText">Question Text</Label>
                                <Textarea id="questionText" {...validatorForm.register('questionText')} placeholder="Enter the full question text, including options if it's an MCQ." />
                                {validatorForm.formState.errors.questionText && <p className="text-sm text-destructive">{validatorForm.formState.errors.questionText.message}</p>}
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="val-topic">Topic</Label>
                                    <Input id="val-topic" {...validatorForm.register('topic')} placeholder="e.g., Data Structures" />
                                    {validatorForm.formState.errors.topic && <p className="text-sm text-destructive">{validatorForm.formState.errors.topic.message}</p>}
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="val-difficulty">Assumed Difficulty</Label>
                                    <Select onValueChange={(value: 'easy' | 'medium' | 'hard') => validatorForm.setValue('difficulty', value)} defaultValue="medium">
                                        <SelectTrigger id="val-difficulty">
                                            <SelectValue placeholder="Select difficulty" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="easy">Easy</SelectItem>
                                            <SelectItem value="medium">Medium</SelectItem>
                                            <SelectItem value="hard">Hard</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button type="submit" disabled={isValidating}>
                                {isValidating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Validate Question
                            </Button>
                        </CardFooter>
                    </form>
                </Card>
                {validationResult && (
                    <Card className="mt-6">
                        <CardHeader>
                            <CardTitle>Validation Report</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <Alert>
                                    <Thermometer className="h-4 w-4" />
                                    <AlertTitle>Difficulty</AlertTitle>
                                    <AlertDescription>{validationResult.difficultyAssessment}</AlertDescription>
                                </Alert>
                                <Alert>
                                    <CheckCircle className="h-4 w-4" />
                                    <AlertTitle>Clarity</AlertTitle>
                                    <AlertDescription>{validationResult.clarityAssessment}</AlertDescription>
                                </Alert>
                                <Alert>
                                    <ShieldCheck className="h-4 w-4" />
                                    <AlertTitle>Topic Alignment</AlertTitle>
                                    <AlertDescription>{validationResult.topicAlignmentAssessment}</AlertDescription>
                                </Alert>
                            </div>
                            <Alert>
                                <Lightbulb className="h-4 w-4" />
                                <AlertTitle>Overall Feedback & Suggestions</AlertTitle>
                                <AlertDescription>{validationResult.overallFeedback}</AlertDescription>
                            </Alert>
                        </CardContent>
                    </Card>
                )}
            </TabsContent>
        </Tabs>
    );
}
