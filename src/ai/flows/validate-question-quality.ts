'use server';

/**
 * @fileOverview A question quality validation AI agent.
 *
 * - validateQuestionQuality - A function that handles the question quality validation process.
 * - ValidateQuestionQualityInput - The input type for the validateQuestionQuality function.
 * - ValidateQuestionQualityOutput - The return type for the validateQuestionQuality function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ValidateQuestionQualityInputSchema = z.object({
  questionText: z.string().describe('The text of the question to validate.'),
  topic: z.string().describe('The topic of the question.'),
  difficulty: z.string().describe('The difficulty level of the question (e.g., easy, medium, hard).'),
});
export type ValidateQuestionQualityInput = z.infer<typeof ValidateQuestionQualityInputSchema>;

const ValidateQuestionQualityOutputSchema = z.object({
  difficultyAssessment: z.string().describe('AI assessment of the difficulty level of the question.'),
  clarityAssessment: z.string().describe('AI assessment of the clarity of the question.'),
  topicAlignmentAssessment: z.string().describe('AI assessment of how well the question aligns with the specified topic.'),
  overallFeedback: z.string().describe('Overall feedback on the question, including suggestions for improvement.'),
});
export type ValidateQuestionQualityOutput = z.infer<typeof ValidateQuestionQualityOutputSchema>;

export async function validateQuestionQuality(input: ValidateQuestionQualityInput): Promise<ValidateQuestionQualityOutput> {
  return validateQuestionQualityFlow(input);
}

const prompt = ai.definePrompt({
  name: 'validateQuestionQualityPrompt',
  input: {schema: ValidateQuestionQualityInputSchema},
  output: {schema: ValidateQuestionQualityOutputSchema},
  prompt: `You are an AI tool that validates the quality of exam questions. Provide assessments for difficulty, clarity, and topic alignment, along with overall feedback and suggestions for improvement.

Question Text: {{{questionText}}}
Topic: {{{topic}}}
Difficulty: {{{difficulty}}}

Assess the difficulty, clarity, and topic alignment of the question. Provide specific feedback and suggestions for improvement in the overallFeedback field.
`,
});

const validateQuestionQualityFlow = ai.defineFlow(
  {
    name: 'validateQuestionQualityFlow',
    inputSchema: ValidateQuestionQualityInputSchema,
    outputSchema: ValidateQuestionQualityOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
