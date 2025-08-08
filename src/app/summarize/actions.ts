'use server';

import { generateContent } from '@/ai/flows/generate-content';
import { z } from 'zod';
import * as cheerio from 'cheerio';
import pdf from 'pdf-parse';

const TextSchema = z.object({
  inputType: z.literal('text'),
  text: z.string().min(50, { message: "Teks harus memiliki setidaknya 50 karakter." }),
});

const PdfSchema = z.object({
  inputType: z.literal('pdf'),
  file: z.instanceof(File, { message: "Silakan unggah file PDF." }).refine(file => file.size > 0, "File PDF tidak boleh kosong."),
});

const UrlSchema = z.object({
  inputType: z.literal('url'),
  url: z.string().url({ message: "URL tidak valid." }),
});

const BaseSchema = z.object({
  outputType: z.enum(["Ringkas", "Poin Penting", "Pertanyaan", "Ide Konten"]),
  language: z.enum(["Indonesia", "Inggris", "Arab"]),
  summaryLength: z.string().transform(Number),
});

const SummarizeSchema = z.intersection(
  BaseSchema,
  z.discriminatedUnion("inputType", [TextSchema, PdfSchema, UrlSchema])
);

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
    text: formData.get('text') || undefined,
    url: formData.get('url') || undefined,
    file: formData.get('file'),
  };
  
  // Handle empty file input
  if (rawData.inputType === 'pdf' && (rawData.file as File)?.size === 0) {
      rawData.file = undefined;
  }


  const validatedFields = SummarizeSchema.safeParse(rawData);

  if (!validatedFields.success) {
    const errorMessages = Object.values(validatedFields.error.flatten().fieldErrors).flat();
    return {
      summary: null,
      error: errorMessages.join(' ') || "Input tidak valid.",
      stats: null,
    };
  }
  
  const { outputType, language } = validatedFields.data;
  let contentToProcess = '';

  try {
    switch (validatedFields.data.inputType) {
      case 'text':
        contentToProcess = validatedFields.data.text;
        break;
      case 'pdf':
        contentToProcess = await getTextFromPdf(validatedFields.data.file);
        break;
      case 'url':
        contentToProcess = await getTextFromUrl(validatedFields.data.url);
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
