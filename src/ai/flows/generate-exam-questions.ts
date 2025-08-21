'use server';

/**
 * @fileOverview A flow to generate exam questions using the Gemini API.
 *
 * - generateExamQuestions - A function that generates multiple choice questions based on a topic and difficulty level.
 * - GenerateExamQuestionsInput - The input type for the generateExamQuestions function.
 * - GenerateExamQuestionsOutput - The return type for the generateExamQuestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateExamQuestionsInputSchema = z.object({
  topic: z.string().describe('The topic for which to generate questions.'),
  difficulty: z
    .string()
    .describe(
      'The difficulty level of the questions (e.g., easy, medium, hard).' + "If the input is for a university course, you can also specify the course code (e.g. 'CS101')"
    ),
  numberOfQuestions: z
    .number()
    .describe('The number of multiple choice questions to generate.')
    .default(5),
});
export type GenerateExamQuestionsInput = z.infer<
  typeof GenerateExamQuestionsInputSchema
>;

const GenerateExamQuestionsOutputSchema = z.object({
  questions: z.array(z.string()).describe('An array of generated questions.'),
});
export type GenerateExamQuestionsOutput = z.infer<
  typeof GenerateExamQuestionsOutputSchema
>;

export async function generateExamQuestions(
  input: GenerateExamQuestionsInput
): Promise<GenerateExamQuestionsOutput> {
  return generateExamQuestionsFlow(input);
}

const generateExamQuestionsPrompt = ai.definePrompt({
  name: 'generateExamQuestionsPrompt',
  input: {schema: GenerateExamQuestionsInputSchema},
  output: {schema: GenerateExamQuestionsOutputSchema},
  prompt: `You are an expert in generating multiple choice questions for exams.

  Generate {{numberOfQuestions}} multiple choice questions on the topic of {{topic}} with a difficulty level of {{difficulty}}.
  The questions should be clear, concise, and relevant to the topic.
  Ensure that each question has only one correct answer.

  Your output should be an array of questions.

  Example output:
  [
    "Question 1: What is the capital of France?",
    "Question 2: What is the chemical symbol for water?",
    "Question 3: Who painted the Mona Lisa?"
  ]
  `,
});

const generateExamQuestionsFlow = ai.defineFlow(
  {
    name: 'generateExamQuestionsFlow',
    inputSchema: GenerateExamQuestionsInputSchema,
    outputSchema: GenerateExamQuestionsOutputSchema,
  },
  async input => {
    const {output} = await generateExamQuestionsPrompt(input);
    return output!;
  }
);
