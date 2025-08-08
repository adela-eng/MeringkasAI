"use client";

import { useState, useTransition, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { Logo } from '@/components/logo';
import { getSummary } from './actions';
import { useToast } from "@/hooks/use-toast"
import { Skeleton } from '@/components/ui/skeleton';
import { Clipboard, Download, FileDown, FileText, Loader, Bot } from 'lucide-react';

export default function SummarizePage() {
  const [sliderValue, setSliderValue] = useState([20]);
  const [inputText, setInputText] = useState("");
  const [summary, setSummary] = useState("");
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleSummarize = () => {
    if (inputText.trim().length < 50) {
      toast({
        variant: "destructive",
        title: "Teks Terlalu Pendek",
        description: "Silakan masukkan setidaknya 50 karakter untuk diringkas.",
      });
      return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.append('text', inputText);
      formData.append('summaryLengthPercentage', String(sliderValue[0]));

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
        description: "Ringkasan telah disalin ke clipboard.",
      });
    }
  };
  
  const handleDownload = () => {
    if (!summary) return;
    const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ringkasan.txt';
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
                Teks Asli
              </CardTitle>
              <CardDescription>
                Tempelkan teks Anda di bawah ini atau unggah file.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Mulai ketik atau tempelkan teks Anda di sini..."
                className="min-h-[300px] lg:min-h-[400px] resize-y"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
              <div className="space-y-2">
                <Label htmlFor="summary-length">Panjang Ringkasan: {sliderValue[0]}%</Label>
                <Slider
                  id="summary-length"
                  min={10}
                  max={50}
                  step={5}
                  value={sliderValue}
                  onValueChange={setSliderValue}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button onClick={handleSummarize} disabled={isPending} className="w-full">
                {isPending ? (
                  <>
                    <Loader className="mr-2 h-4 w-4 animate-spin" />
                    Meringkas...
                  </>
                ) : (
                  'Buat Ringkasan'
                )}
              </Button>
            </CardFooter>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="w-6 h-6" />
                Hasil Ringkasan
              </CardTitle>
              <CardDescription>
                Ringkasan yang dihasilkan AI akan muncul di sini.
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
                  </div>
                ) : summary ? (
                  <p className="whitespace-pre-wrap">{summary}</p>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                    <Bot className="w-12 h-12 mb-4" />
                    <p>Ringkasan Anda akan ditampilkan di sini setelah diproses.</p>
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex justify-end gap-2">
              <Button variant="outline" onClick={handleCopyToClipboard} disabled={!summary || isPending}>
                <Clipboard className="mr-2 h-4 w-4" />
                Salin
              </Button>
              <Button onClick={handleDownload} disabled={!summary || isPending}>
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
