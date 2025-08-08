"use client";

import { useState, useTransition, useRef, ReactNode } from 'react';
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
import { Slider } from "@/components/ui/slider"
import { cn } from '@/lib/utils';
import { Clipboard, Download, Loader, Bot, FileText, Link as LinkIcon, Upload, MessageSquareQuote, ListOrdered, Lightbulb, HelpCircle, BookText, Percent, ArrowRight } from 'lucide-react';

type OutputType = "Ringkas" | "Poin Penting" | "Pertanyaan" | "Ide Konten";
type Language = "Indonesia" | "Inggris" | "Arab";
type InputType = 'text' | 'pdf' | 'url';

type StatCardProps = {
  icon: ReactNode;
  label: string;
  value: string;
  className?: string;
};

const outputTypes: { value: OutputType, label: string, icon: ReactNode }[] = [
    { value: "Ringkas", label: "Ringkas", icon: <MessageSquareQuote className="w-5 h-5" /> },
    { value: "Poin Penting", label: "Poin Penting", icon: <ListOrdered className="w-5 h-5" /> },
    { value: "Pertanyaan", label: "Pertanyaan", icon: <HelpCircle className="w-5 h-5" /> },
    { value: "Ide Konten", label: "Ide Konten", icon: <Lightbulb className="w-5 h-5" /> },
];

const languageOptions: { value: Language, label: string }[] = [
    { value: "Indonesia", label: "Indonesia" },
    { value: "Inggris", label: "Inggris" },
    { value: "Arab", label: "Arab" },
];

const StatCard = ({ icon, label, value, className }: StatCardProps) => (
  <Card className={cn("flex flex-col items-center justify-center p-4 text-center", className)}>
    <div className="text-primary mb-2">{icon}</div>
    <p className="text-sm text-muted-foreground">{label}</p>
    <p className="text-xl font-bold">{value}</p>
  </Card>
);

export default function SummarizePage() {
  const [inputType, setInputType] = useState<InputType>('text');
  const [inputText, setInputText] = useState("");
  const [inputUrl, setInputUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [outputType, setOutputType] = useState<OutputType>("Ringkas");
  const [language, setLanguage] = useState<Language>("Indonesia");
  const [summaryLength, setSummaryLength] = useState([50]);

  const [summary, setSummary] = useState("");
  const [stats, setStats] = useState<{ originalWordCount: number, summaryWordCount: number, effectiveness: number } | null>(null);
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
      formData.append('summaryLength', String(summaryLength[0]));


      let hasInput = false;

      if (inputType === 'text') {
        if (inputText.trim().length >= 50) {
            formData.append('text', inputText);
            hasInput = true;
        } else {
            toast({
                variant: "destructive",
                title: "Input Tidak Cukup",
                description: "Teks harus memiliki setidaknya 50 karakter.",
            });
            return;
        }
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
      setStats(null);
      const result = await getSummary(formData);

      if (result.error) {
        toast({
          variant: "destructive",
          title: "Gagal Meringkas",
          description: result.error,
        });
        setSummary("");
        setStats(null);
      } else if (result.summary) {
        setSummary(result.summary);
        setStats(result.stats);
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
                Pilih metode input, jenis output, dan bahasa.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Tabs value={inputType} onValueChange={(value) => setInputType(value as InputType)} className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="text">Teks</TabsTrigger>
                  <TabsTrigger value="pdf">PDF</TabsTrigger>
                  <TabsTrigger value="url">URL</TabsTrigger>
                </TabsList>
                <TabsContent value="text" className="mt-4">
                  <Textarea
                    placeholder="Mulai ketik atau tempelkan teks Anda di sini (minimal 50 karakter)..."
                    className="min-h-[265px] lg:min-h-[300px] resize-y"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                  />
                </TabsContent>
                <TabsContent value="pdf" className="mt-4">
                   <div className="flex flex-col items-center justify-center min-h-[265px] lg:min-h-[300px] border-2 border-dashed rounded-lg p-6 text-center">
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
                  <div className="flex flex-col items-center justify-center min-h-[265px] lg:min-h-[300px] space-y-4">
                    <LinkIcon className="w-12 h-12 text-muted-foreground" />
                    <Label htmlFor="url-input" className="text-lg">Masukkan URL Artikel</Label>
                    <Input id="url-input" type="url" placeholder="https://contoh.com/artikel" value={inputUrl} onChange={e => setInputUrl(e.target.value)} className="max-w-md"/>
                  </div>
                </TabsContent>
              </Tabs>
              
               <div className="space-y-6 pt-4 border-t">
                 <div>
                    <Label className="font-semibold text-base">Jenis Konteks</Label>
                     <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-2">
                        {outputTypes.map(type => (
                            <Button key={type.value} variant={outputType === type.value ? 'default' : 'outline'} onClick={() => setOutputType(type.value)} className="w-full justify-start h-12 text-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
                                {type.icon} <span className="ml-2">{type.label}</span>
                            </Button>
                        ))}
                    </div>
                </div>
                 <div>
                    <Label className="font-semibold text-base">Bahasa</Label>
                    <div className="grid grid-cols-3 gap-3 mt-2">
                        {languageOptions.map(lang => (
                             <Button key={lang.value} variant={language === lang.value ? 'default' : 'outline'} onClick={() => setLanguage(lang.value)} className="w-full justify-center h-12 text-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
                                <span>{lang.label}</span>
                             </Button>
                        ))}
                    </div>
                </div>
                 <div>
                    <div className="flex justify-between items-center mb-2">
                      <Label htmlFor="summary-length" className="font-semibold text-base">Intensitas Ringkasan</Label>
                      <span className="text-sm font-bold text-primary">{summaryLength[0]}%</span>
                    </div>
                    <Slider id="summary-length" value={summaryLength} onValueChange={setSummaryLength} max={100} step={5} />
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>Lebih Pendek</span>
                      <span>Lebih Panjang</span>
                    </div>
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

          <div className="space-y-8">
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
                <div className="min-h-[250px] lg:min-h-[300px] p-4 border rounded-md bg-secondary/50 overflow-y-auto">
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

            { (isPending || stats) &&
              <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle>Statistik</CardTitle>
                </CardHeader>
                <CardContent>
                  {isPending ? (
                      <div className="grid grid-cols-3 gap-4">
                        <Skeleton className="h-24" />
                        <Skeleton className="h-24" />
                        <Skeleton className="h-24" />
                      </div>
                  ) : stats && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <StatCard 
                          icon={<BookText className="w-8 h-8"/>}
                          label="Kata Asli"
                          value={String(stats.originalWordCount)}
                        />
                         <StatCard 
                          icon={<ArrowRight className="w-8 h-8"/>}
                          label="Kata Hasil"
                          value={String(stats.summaryWordCount)}
                        />
                        <StatCard 
                          icon={<Percent className="w-8 h-8"/>}
                          label="Efektivitas"
                          value={`${stats.effectiveness}%`}
                          className="bg-green-50 text-green-800 dark:bg-green-900/50 dark:text-green-300"
                        />
                      </div>
                  )}
                </CardContent>
              </Card>
            }
          </div>
        </div>
      </main>
    </div>
  );
}
