'use server';

import { summarizeDocument } from '@/ai/flows/summarize-document';
import { z } from 'zod';

const SummarizeSchema = z.object({
  text: z.string().min(50, { message: 'Text must be at least 50 characters long.' }),
  summaryLengthPercentage: z.coerce.number().min(10).max(50),
});

type SummaryResult = {
  summary: string | null;
  error: string | null;
};

export async function getSummary(formData: FormData): Promise<SummaryResult> {
  const data = Object.fromEntries(formData.entries());
  
  const validatedFields = SummarizeSchema.safeParse(data);

  if (!validatedFields.success) {
    const errorMessages = Object.values(validatedFields.error.flatten().fieldErrors).flat();
    return {
      summary: null,
      error: errorMessages.join(' '),
    };
  }
  
  const { text, summaryLengthPercentage } = validatedFields.data;

  try {
    const result = await summarizeDocument({ text, summaryLengthPercentage });
    if (!result.summary) {
        return { summary: null, error: 'AI model did not return a summary.' };
    }
    return { summary: result.summary, error: null };
  } catch (error) {
    console.error("Summarization error:", error);
    return { summary: null, error: 'An unexpected error occurred while generating the summary. Please try again later.' };
  }
}
