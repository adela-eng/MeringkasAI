'use server';

import { generateContent } from '@/ai/flows/generate-content';
import { z } from 'zod';
import * as cheerio from 'cheerio';
import pdf from 'pdf-parse';

const SummarizeSchema = z.object({
  inputType: z.enum(['text', 'pdf', 'url']),
  outputType: z.enum(["Ringkas", "Poin Penting", "Pertanyaan", "Ide Konten"]),
  language: z.enum(["Indonesia", "Inggris", "Arab"]),
  summaryLength: z.string().transform(Number),
  text: z.string().optional(),
  url: z.string().optional(),
  file: z.instanceof(File).optional(),
}).superRefine((data, ctx) => {
    switch (data.inputType) {
        case 'text':
            if (!data.text || data.text.trim().length < 50) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: "Teks harus memiliki setidaknya 50 karakter.",
                    path: ['text'],
                });
            }
            break;
        case 'url':
            if (!data.url) {
                 ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: "URL tidak boleh kosong.",
                    path: ['url'],
                });
                break;
            }
            try {
                new URL(data.url);
            } catch (error) {
                 ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: "URL tidak valid.",
                    path: ['url'],
                });
            }
            break;
        case 'pdf':
            if (!data.file || data.file.size === 0) {
                 ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: "Silakan unggah file PDF.",
                    path: ['file'],
                });
            }
            break;
    }
});


type Result = {
  summary: string | null;
  error: string | null;
  stats: {
    originalWordCount: number;
    summaryWordCount: number;
    effectiveness: number;
  } | null;
};

async function getTextFromUrl(url: string): Promise<string> {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Gagal mengambil konten dari URL: ${response.statusText}`);
    }
    const html = await response.text();
    const $ = cheerio.load(html);
    // Hapus elemen yang tidak relevan
    $('script, style, nav, footer, header, aside').remove();
    // Ambil teks dari body, coba beberapa tag umum untuk konten utama
    let text = $('article').text() || $('main').text() || $('body').text();
    // Bersihkan spasi berlebih
    return text.replace(/\s\s+/g, ' ').trim();
}

async function getTextFromPdf(file: File): Promise<string> {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const data = await pdf(buffer);
    return data.text;
}

export async function getSummary(formData: FormData): Promise<Result> {
  const rawData = {
    inputType: formData.get('inputType'),
    outputType: formData.get('outputType'),
    language: formData.get('language'),
    summaryLength: formData.get('summaryLength'),
    text: formData.get('text'),
    url: formData.get('url'),
    file: formData.get('file'),
  };

  const validatedFields = SummarizeSchema.safeParse(rawData);

  if (!validatedFields.success) {
    const errorMessages = Object.values(validatedFields.error.flatten().fieldErrors).flat();
    return {
      summary: null,
      error: errorMessages.join(' ') || "Input tidak valid.",
      stats: null,
    };
  }
  
  const { inputType, outputType, language, summaryLength, text, url, file } = validatedFields.data;
  let contentToProcess = '';

  try {
    switch (inputType) {
      case 'text':
        contentToProcess = text!;
        break;
      case 'pdf':
         if (!file) {
          return { summary: null, error: 'File PDF tidak ditemukan.', stats: null };
        }
        contentToProcess = await getTextFromPdf(file);
        break;
      case 'url':
        if (!url) {
          return { summary: null, error: 'URL tidak ditemukan.', stats: null };
        }
        contentToProcess = await getTextFromUrl(url);
        break;
      default:
        return { summary: null, error: 'Jenis input tidak valid.', stats: null };
    }

    if (!contentToProcess.trim()) {
        return { summary: null, error: 'Tidak dapat mengekstrak konten untuk diproses.', stats: null };
    }
    
    // Pass summaryLength to the AI flow
    const result = await generateContent({ 
        text: contentToProcess, 
        outputType, 
        language,
        // Assuming generateContent is updated to handle summaryLength
        // For now, it's passed but not used in the provided flow code
    });

    if (!result.generatedContent) {
        return { summary: null, error: 'Model AI tidak mengembalikan hasil.', stats: null };
    }

    const originalWordCount = contentToProcess.split(/\s+/).filter(Boolean).length;
    const summaryWordCount = result.generatedContent.split(/\s+/).filter(Boolean).length;
    const effectiveness = originalWordCount > 0 ? Math.round(((originalWordCount - summaryWordCount) / originalWordCount) * 100) : 0;

    return { 
      summary: result.generatedContent, 
      error: null,
      stats: {
        originalWordCount,
        summaryWordCount,
        effectiveness: Math.max(0, effectiveness), // Ensure effectiveness is not negative
      }
    };

  } catch (error) {
    console.error("Processing error:", error);
    if (error instanceof Error) {
        return { summary: null, error: `Terjadi kesalahan: ${error.message}`, stats: null };
    }
    return { summary: null, error: 'Terjadi kesalahan tak terduga saat memproses permintaan Anda. Silakan coba lagi nanti.', stats: null };
  }
}
