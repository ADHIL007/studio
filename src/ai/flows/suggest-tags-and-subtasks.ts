'use server';
/**
 * @fileOverview An AI agent that suggests tags and subtasks for a project based on its description.
 *
 * - suggestTagsAndSubtasks - A function that suggests tags and subtasks for a project.
 * - SuggestTagsAndSubtasksInput - The input type for the suggestTagsAndSubtasks function.
 * - SuggestTagsAndSubtasksOutput - The return type for the suggestTagsAndSubtasks function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestTagsAndSubtasksInputSchema = z.object({
  description: z
    .string()
    .describe('The description of the project for which to suggest tags and subtasks.'),
});
export type SuggestTagsAndSubtasksInput = z.infer<
  typeof SuggestTagsAndSubtasksInputSchema
>;

const SuggestTagsAndSubtasksOutputSchema = z.object({
  tags: z
    .array(z.string())
    .describe('A list of suggested tags for the project.'),
  subtasks: z
    .array(z.string())
    .describe('A list of suggested subtasks for the project.'),
});
export type SuggestTagsAndSubtasksOutput = z.infer<
  typeof SuggestTagsAndSubtasksOutputSchema
>;

export async function suggestTagsAndSubtasks(
  input: SuggestTagsAndSubtasksInput
): Promise<SuggestTagsAndSubtasksOutput> {
  return suggestTagsAndSubtasksFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestTagsAndSubtasksPrompt',
  input: {schema: SuggestTagsAndSubtasksInputSchema},
  output: {schema: SuggestTagsAndSubtasksOutputSchema},
  prompt: `You are a project management assistant. You will suggest tags and subtasks for a project based on its description.

Description: {{{description}}}

Tags: A comma separated list of tags relevant to the project.
Subtasks: A comma separated list of subtasks required to complete the project.

Please suggest relevant tags and subtasks for the project described above.`,
});

const suggestTagsAndSubtasksFlow = ai.defineFlow(
  {
    name: 'suggestTagsAndSubtasksFlow',
    inputSchema: SuggestTagsAndSubtasksInputSchema,
    outputSchema: SuggestTagsAndSubtasksOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
