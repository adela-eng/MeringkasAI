"use client";

import { useState, useTransition, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Logo } from '@/components/logo';
import { getSummary } from './actions';
import { useToast } from "@/hooks/use-toast"
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Clipboard, Download, Loader, Bot, FileText, Link as LinkIcon, Upload } from 'lucide-react';

type OutputType = "Ringkas" | "Poin Penting" | "Pertanyaan" | "Ide Konten";
type Language = "Indonesia" | "Inggris" | "Arab";
type InputType = 'text' | 'pdf' | 'url';


export default function SummarizePage() {
  const [inputType, setInputType] = useState<InputType>('text');
  const [inputText, setInputText] = useState("");
  const [inputUrl, setInputUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [outputType, setOutputType] = useState<OutputType>("Ringkas");
  const [language, setLanguage] = useState<Language>("Indonesia");

  const [summary, setSummary] = useState("");
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
        if (selectedFile.type === 'application/pdf' && selectedFile.size <= 5 * 1024 * 1024) {
            setFile(selectedFile);
            setFileName(selectedFile.name);
        } else {
            toast({
                variant: "destructive",
                title: "File Tidak Valid",
                description: "Silakan unggah file PDF dengan ukuran maksimal 5MB.",
            });
            setFile(null);
            setFileName('');
            if(fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    }
  };

  const handleSummarize = () => {
    startTransition(async () => {
      const formData = new FormData();
      formData.append('inputType', inputType);
      formData.append('outputType', outputType);
      formData.append('language', language);

      let hasInput = false;

      if (inputType === 'text' && inputText.trim().length >= 50) {
        formData.append('text', inputText);
        hasInput = true;
      } else if (inputType === 'pdf' && file) {
        formData.append('file', file);
        hasInput = true;
      } else if (inputType === 'url' && inputUrl.trim()) {
        formData.append('url', inputUrl);
        hasInput = true;
      }

      if (!hasInput) {
        toast({
          variant: "destructive",
          title: "Input Tidak Ditemukan",
          description: "Silakan masukkan teks, unggah PDF, atau berikan URL untuk diringkas.",
        });
        return;
      }

      setSummary(""); // Clear previous summary
      const result = await getSummary(formData);

      if (result.error) {
        toast({
          variant: "destructive",
          title: "Gagal Meringkas",
          description: result.error,
        });
        setSummary("");
      } else if (result.summary) {
        setSummary(result.summary);
      }
    });
  };

  const handleCopyToClipboard = () => {
    if (summary) {
      navigator.clipboard.writeText(summary);
      toast({
        title: "Berhasil Disalin",
        description: "Hasil telah disalin ke clipboard.",
      });
    }
  };
  
  const handleDownload = () => {
    if (!summary) return;
    const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${outputType.toLowerCase().replace(' ', '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <header className="py-4 px-4 sm:px-6 md:px-8 border-b sticky top-0 bg-background/80 backdrop-blur-sm z-10">
        <div className="container mx-auto">
          <Logo />
        </div>
      </header>

      <main className="flex-grow container mx-auto p-4 md:p-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-6 h-6" />
                Input Anda
              </CardTitle>
              <CardDescription>
                Pilih metode input: Teks, PDF, atau URL.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Tabs value={inputType} onValueChange={(value) => setInputType(value as InputType)} className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="text">Teks</TabsTrigger>
                  <TabsTrigger value="pdf">PDF</TabsTrigger>
                  <TabsTrigger value="url">URL</TabsTrigger>
                </TabsList>
                <TabsContent value="text" className="mt-4">
                  <Textarea
                    placeholder="Mulai ketik atau tempelkan teks Anda di sini (minimal 50 karakter)..."
                    className="min-h-[300px] lg:min-h-[400px] resize-y"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                  />
                </TabsContent>
                <TabsContent value="pdf" className="mt-4">
                   <div className="flex flex-col items-center justify-center min-h-[300px] lg:min-h-[400px] border-2 border-dashed rounded-lg p-6 text-center">
                      <Upload className="w-12 h-12 text-muted-foreground mb-4" />
                      <Label htmlFor="pdf-upload" className="mb-2 font-semibold text-primary cursor-pointer hover:underline">
                        Pilih file PDF
                      </Label>
                      <Input id="pdf-upload" type="file" accept="application/pdf" className="hidden" onChange={handleFileChange} ref={fileInputRef} />
                      <p className="text-sm text-muted-foreground">atau seret dan lepas file di sini</p>
                      <p className="text-xs text-muted-foreground mt-2">Ukuran maks: 5MB</p>
                      {fileName && <p className="mt-4 text-sm font-medium text-foreground">File Terpilih: {fileName}</p>}
                    </div>
                </TabsContent>
                <TabsContent value="url" className="mt-4">
                  <div className="flex flex-col items-center justify-center min-h-[300px] lg:min-h-[400px] space-y-4">
                    <LinkIcon className="w-12 h-12 text-muted-foreground" />
                    <Label htmlFor="url-input" className="text-lg">Masukkan URL Artikel</Label>
                    <Input id="url-input" type="url" placeholder="https://contoh.com/artikel" value={inputUrl} onChange={e => setInputUrl(e.target.value)} className="max-w-md"/>
                  </div>
                </TabsContent>
              </Tabs>
               <div className="space-y-4 pt-4">
                <div>
                    <Label className="font-semibold">Jenis Output</Label>
                    <RadioGroup value={outputType} onValueChange={(value) => setOutputType(value as OutputType)} className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
                        {(["Ringkas", "Poin Penting", "Pertanyaan", "Ide Konten"] as OutputType[]).map(type => (
                            <div key={type} className="flex items-center">
                                <RadioGroupItem value={type} id={`type-${type}`} />
                                <Label htmlFor={`type-${type}`} className="ml-2 cursor-pointer">{type}</Label>
                            </div>
                        ))}
                    </RadioGroup>
                </div>
                 <div>
                    <Label className="font-semibold">Bahasa Output</Label>
                    <RadioGroup value={language} onValueChange={(value) => setLanguage(value as Language)} className="grid grid-cols-3 gap-4 mt-2">
                        {(["Indonesia", "Inggris", "Arab"] as Language[]).map(lang => (
                             <div key={lang} className="flex items-center">
                                <RadioGroupItem value={lang} id={`lang-${lang}`} />
                                <Label htmlFor={`lang-${lang}`} className="ml-2 cursor-pointer">{lang}</Label>
                            </div>
                        ))}
                    </RadioGroup>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleSummarize} disabled={isPending} className="w-full text-lg font-semibold py-6 transition-all duration-300 ease-in-out hover:shadow-lg hover:-translate-y-1">
                {isPending ? (
                  <>
                    <Loader className="mr-2 h-5 w-5 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  'Buat Sekarang'
                )}
              </Button>
            </CardFooter>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="w-6 h-6" />
                Hasil
              </CardTitle>
              <CardDescription>
                Hasil yang dihasilkan AI akan muncul di sini.
              </CardDescription>
            </CardHeader>
            <CardContent className="relative">
              <div className="min-h-[300px] lg:min-h-[400px] p-4 border rounded-md bg-secondary/50 overflow-y-auto">
                {isPending ? (
                  <div className="space-y-4">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-[90%]" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-[85%]" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-[88%]" />
                  </div>
                ) : summary ? (
                  <p className="whitespace-pre-wrap">{summary}</p>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                    <Bot className="w-12 h-12 mb-4" />
                    <p>Hasil Anda akan ditampilkan di sini setelah diproses.</p>
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex justify-end gap-2">
              <Button variant="outline" onClick={handleCopyToClipboard} disabled={!summary || isPending} className="transition-colors duration-200">
                <Clipboard className="mr-2 h-4 w-4" />
                Salin
              </Button>
              <Button onClick={handleDownload} disabled={!summary || isPending} className="transition-colors duration-200">
                <Download className="mr-2 h-4 w-4" />
                Unduh
              </Button>
            </CardFooter>
          </Card>
        </div>
      </main>
    </div>
  );
}
