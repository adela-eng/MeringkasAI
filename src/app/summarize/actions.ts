'use server';

import { generateContent } from '@/ai/flows/generate-content';
import { z } from 'zod';
import * as cheerio from 'cheerio';

const SummarizeSchema = z.object({
  inputType: z.enum(['text', 'pdf', 'url']),
  outputType: z.enum(["Ringkas", "Poin Penting", "Pertanyaan", "Ide Konten"]),
  language: z.enum(["Indonesia", "Inggris", "Arab"]),
  text: z.string().optional(),
  url: z.string().url({ message: "URL tidak valid." }).optional(),
  file: z.instanceof(File).optional(),
});

type Result = {
  summary: string | null;
  error: string | null;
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
    // Temporarily disabled to avoid the ENOENT error
    // const arrayBuffer = await file.arrayBuffer();
    // const buffer = Buffer.from(arrayBuffer);
    // const data = await pdf(buffer);
    // return data.text;
    throw new Error("Pemrosesan PDF sedang dalam perbaikan. Silakan coba metode input lain.");
}

export async function getSummary(formData: FormData): Promise<Result> {
  const rawData = {
    inputType: formData.get('inputType'),
    outputType: formData.get('outputType'),
    language: formData.get('language'),
    text: formData.get('text'),
    url: formData.get('url'),
    file: formData.get('file'),
  };

  const validatedFields = SummarizeSchema.safeParse(rawData);

  if (!validatedFields.success) {
    const errorMessages = Object.values(validatedFields.error.flatten().fieldErrors).flat();
    return {
      summary: null,
      error: errorMessages.join(' '),
    };
  }
  
  const { inputType, outputType, language, text, url, file } = validatedFields.data;
  let contentToProcess = '';

  try {
    switch (inputType) {
      case 'text':
        if (!text || text.trim().length < 50) {
          return { summary: null, error: 'Teks harus memiliki setidaknya 50 karakter.' };
        }
        contentToProcess = text;
        break;
      case 'pdf':
         return { summary: null, error: 'Maaf, fitur unggah PDF sedang dalam perbaikan. Silakan gunakan input teks atau URL.' };
      case 'url':
        if (!url) {
          return { summary: null, error: 'URL tidak ditemukan.' };
        }
        contentToProcess = await getTextFromUrl(url);
        break;
      default:
        return { summary: null, error: 'Jenis input tidak valid.' };
    }

    if (!contentToProcess.trim()) {
        return { summary: null, error: 'Tidak dapat mengekstrak konten untuk diproses.' };
    }

    const result = await generateContent({ text: contentToProcess, outputType, language });
    if (!result.generatedContent) {
        return { summary: null, error: 'Model AI tidak mengembalikan hasil.' };
    }
    return { summary: result.generatedContent, error: null };

  } catch (error) {
    console.error("Processing error:", error);
    if (error instanceof Error) {
        return { summary: null, error: `Terjadi kesalahan: ${error.message}` };
    }
    return { summary: null, error: 'Terjadi kesalahan tak terduga saat memproses permintaan Anda. Silakan coba lagi nanti.' };
  }
}
