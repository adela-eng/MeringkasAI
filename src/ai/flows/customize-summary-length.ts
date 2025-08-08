'use server';

/**
 * @fileOverview This file defines a Genkit flow for customizing the length of a text summary.
 *
 * It includes:
 * - `customizeSummaryLength`:  A function to adjust the summary length of a given text.
 * - `CustomizeSummaryLengthInput`: The input type for the customizeSummaryLength function.
 * - `CustomizeSummaryLengthOutput`: The output type for the customizeSummaryLength function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CustomizeSummaryLengthInputSchema = z.object({
  text: z.string().describe('The text to be summarized.'),
  lengthPercentage: z
    .number()
    .min(10)
    .max(50)
    .describe(
      'The desired length of the summary as a percentage of the original text (10-50).'
    ),
});
export type CustomizeSummaryLengthInput = z.infer<typeof CustomizeSummaryLengthInputSchema>;

const CustomizeSummaryLengthOutputSchema = z.object({
  summary: z.string().describe('The summarized text.'),
});
export type CustomizeSummaryLengthOutput = z.infer<typeof CustomizeSummaryLengthOutputSchema>;

export async function customizeSummaryLength(
  input: CustomizeSummaryLengthInput
): Promise<CustomizeSummaryLengthOutput> {
  return customizeSummaryLengthFlow(input);
}

const summarizeTextTool = ai.defineTool({
    name: 'summarizeText',
    description: 'Summarizes a given text to a specific length percentage.',
    inputSchema: z.object({
        text: z.string().describe('The text to be summarized.'),
        lengthPercentage: z.number().describe('The percentage of the original text length to use for the summary.'),
    }),
    outputSchema: z.string().describe('The summarized text.'),
    async run(input) {
        // Implementation of the summarization logic would go here.
        // For now, it returns a placeholder. In a real application,
        // this would call an actual summarization service or model.
        return `Summarized text (approximately ${input.lengthPercentage}% of original): ${input.text.substring(0, input.text.length * (input.lengthPercentage / 100))}`;
    }
});

const customizeSummaryLengthPrompt = ai.definePrompt({
  name: 'customizeSummaryLengthPrompt',
  input: {schema: CustomizeSummaryLengthInputSchema},
  output: {schema: CustomizeSummaryLengthOutputSchema},
  tools: [summarizeTextTool],
  prompt: `Summarize the following text to approximately {{{lengthPercentage}}}% of its original length, using the summarizeText tool.

Text: {{{text}}}`,  
});

const customizeSummaryLengthFlow = ai.defineFlow(
  {
    name: 'customizeSummaryLengthFlow',
    inputSchema: CustomizeSummaryLengthInputSchema,
    outputSchema: CustomizeSummaryLengthOutputSchema,
  },
  async input => {
    const {output} = await customizeSummaryLengthPrompt(input);
    return output!;
  }
);
