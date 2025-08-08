'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating various types of content from a given text.
 *
 * It includes:
 * - `generateContent`: A function to generate content based on the specified output type and language.
 * - `GenerateContentInput`: The Zod schema for the input.
 * - `GenerateContentOutput`: The Zod schema for the output.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Define schemas for input and output
const GenerateContentInputSchema = z.object({
  text: z.string().describe('The source text to be processed.'),
  outputType: z.enum(["Ringkas", "Poin Penting", "Pertanyaan", "Ide Konten"])
    .describe('The desired type of content to generate.'),
  language: z.enum(["Indonesia", "Inggris", "Arab"])
    .describe('The desired output language.'),
});
export type GenerateContentInput = z.infer<typeof GenerateContentInputSchema>;

const GenerateContentOutputSchema = z.object({
  generatedContent: z.string().describe('The generated content in the specified format and language.'),
});
export type GenerateContentOutput = z.infer<typeof GenerateContentOutputSchema>;


// Create an exported wrapper function
export async function generateContent(input: GenerateContentInput): Promise<GenerateContentOutput> {
  return generateContentFlow(input);
}


// Define the prompt with instructions for the AI
const generateContentPrompt = ai.definePrompt({
  name: 'generateContentPrompt',
  input: {schema: GenerateContentInputSchema},
  output: {schema: GenerateContentOutputSchema},
  prompt: `Anda adalah asisten ahli dalam memproses teks. Berdasarkan teks yang diberikan, hasilkan output sesuai dengan jenis dan bahasa yang diminta.

Tugas:
Berdasarkan Jenis Output '{{{outputType}}}' dan Bahasa '{{{language}}}', proses Teks berikut.

Teks untuk Diproses:
---
{{{text}}}
---

Instruksi berdasarkan Jenis Output:
- Jika 'Ringkas': Buat ringkasan yang koheren dan padat dari teks dalam bentuk paragraf. Jangan gunakan format daftar berpoin (bullet points) atau penomoran.
- Jika 'Poin Penting': Ekstrak dan sajikan poin-poin kunci dalam format daftar berpoin (bullet points). Selalu gunakan simbol • sebagai penanda. Beri jarak satu baris kosong antar poin. Contoh:\n• Poin pertama.\n\n• Poin kedua.
- Jika 'Pertanyaan': Buat daftar pertanyaan relevan yang dapat dijawab oleh teks. Gunakan format daftar bernomor (contoh: 1., 2., 3., dst.) dan pastikan ada satu baris kosong di antara setiap pertanyaan. Jangan gunakan kurung siku atau kurung kurawal.
- Jika 'Ide Konten': Hasilkan beberapa ide konten (misalnya, judul posting blog, tweet, atau topik diskusi) yang terinspirasi dari teks dalam format daftar berpoin (bullet points). Selalu gunakan simbol • sebagai penanda.

Pastikan output akhir HANYA dalam bahasa '{{{language}}}' dan diformat dengan baik sesuai dengan jenis output yang diminta. Jangan menambahkan komentar atau teks tambahan di luar hasil yang diminta.`,
});

// Define the main flow
const generateContentFlow = ai.defineFlow(
  {
    name: 'generateContentFlow',
    inputSchema: GenerateContentInputSchema,
    outputSchema: GenerateContentOutputSchema,
  },
  async input => {
    // Call the prompt with the validated input
    const {output} = await generateContentPrompt(input);
    
    // Return the generated content
    return output!;
  }
);
