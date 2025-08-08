import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Logo } from '@/components/logo';
import { BrainCircuit, Files, SlidersHorizontal, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function Home() {
  const features = [
    {
      icon: <BrainCircuit className="w-8 h-8 text-primary" />,
      title: 'Ringkasan Akurat',
      description: 'Model AI canggih kami menganalisis dan meringkas teks dengan presisi tinggi, menangkap poin-poin penting.',
    },
    {
      icon: <Files className="w-8 h-8 text-primary" />,
      title: 'Dukungan Berbagai Format',
      description: 'Cukup unggah file PDF, DOCX, TXT, atau tempelkan URL artikel untuk diringkas secara instan.',
    },
    {
      icon: <SlidersHorizontal className="w-8 h-8 text-primary" />,
      title: 'Kustomisasi Panjang Ringkasan',
      description: 'Sesuaikan panjang ringkasan sesuai kebutuhan Anda, dari ringkasan singkat hingga detail yang lebih komprehensif.',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <header className="py-4 px-4 sm:px-6 md:px-8 border-b">
        <div className="container mx-auto">
          <Logo />
        </div>
      </header>

      <main className="flex-grow">
        <section className="py-20 md:py-32">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground font-headline">
              Meringkas Jurnal Ilmiah dalam Hitungan Detik.
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground">
              Ubah dokumen panjang dan artikel kompleks menjadi ringkasan yang jelas dan ringkas. Hemat waktu, tingkatkan pemahaman.
            </p>
            <Button asChild size="lg" className="mt-8 text-lg">
              <Link href="/summarize">
                Coba Sekarang, Gratis! <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
            <div className="mt-12 relative w-full max-w-4xl mx-auto aspect-video rounded-xl shadow-2xl">
              <Image
                src="https://placehold.co/1200x675.png"
                alt="Dashboard MeringkasAI"
                layout="fill"
                objectFit="cover"
                className="rounded-xl"
                data-ai-hint="abstract technology"
              />
            </div>
          </div>
        </section>

        <section id="features" className="py-20 md:py-24 bg-secondary">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl md:text-4xl font-bold text-center font-headline">Fitur Andalan Kami</h2>
            <p className="mt-3 text-lg text-muted-foreground text-center max-w-xl mx-auto">
              Dirancang untuk efisiensi dan kemudahan, memberdayakan penelitian Anda.
            </p>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {features.map((feature, index) => (
                <Card key={index} className="text-center shadow-lg hover:shadow-xl transition-shadow duration-300">
                  <CardHeader>
                    <div className="mx-auto bg-primary/10 rounded-full w-16 h-16 flex items-center justify-center">
                      {feature.icon}
                    </div>
                    <CardTitle className="mt-4 font-headline">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="py-8 border-t">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} MeringkasAI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
