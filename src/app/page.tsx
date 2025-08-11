import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Logo } from '@/components/logo';
import { BrainCircuit, Files, SlidersHorizontal, ArrowRight, CheckCircle, Linkedin, Twitter, Facebook, Heart } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';


export default function Home() {
  const features = [
    {
      icon: <BrainCircuit className="w-8 h-8 text-primary" />,
      title: 'Ringkasan Otomatis',
      description: 'Tidak perlu lagi membaca dari halaman ke halaman, dapatkan poin utama dalam hitungan detik.',
    },
    {
      icon: <Files className="w-8 h-8 text-primary" />,
      title: 'Mendukung Multi-Format',
      description: 'Unggah dokumen dari berbagai format (PDF, DOCX, TXT) tanpa perlu konversi.',
    },
    {
      icon: <SlidersHorizontal className="w-8 h-8 text-primary" />,
      title: 'Kustomisasi Panjang Ringkasan',
      description: 'Sesuaikan panjang ringkasan sesuai kebutuhan Anda, dari ringkasan singkat hingga detail yang lebih komprehensif.',
    },
  ];

  const testimonials = [
    {
      name: 'Dr. Anya Sharma',
      title: 'Peneliti Akademik',
      quote: 'MeringkasAI telah mengubah cara saya bekerja. Saya bisa menghemat berjam-jam setiap minggu dan fokus pada analisis, bukan membaca.',
    },
    {
      name: 'Budi Hartono',
      title: 'Mahasiswa Pascasarjana',
      quote: 'Sebagai mahasiswa, waktu sangat berharga. Aplikasi ini membantu saya memahami materi kuliah dan jurnal dengan cepat. Sangat direkomendasikan!',
    },
    {
      name: 'Citra Dewi',
      title: 'Analis Kebijakan',
      quote: 'Saya perlu menganalisis banyak dokumen setiap hari. MeringkasAI memberikan ringkasan yang akurat dan to-the-point.',
    },
    {
      name: 'Doni Saputra',
      title: 'Content Creator',
      quote: 'Alat ini luar biasa untuk riset cepat. Saya bisa mendapatkan intisari dari berbagai artikel dalam waktu singkat untuk materi konten saya.',
    },
    {
      name: 'Elisa Wijaya',
      title: 'Pengacara',
      quote: 'Membantu saya meninjau dokumen hukum yang panjang dengan efisien. Sangat mempercepat proses kerja saya.',
    },
    {
      name: 'Fajar Nugroho',
      title: 'Product Manager',
      quote: 'Kami menggunakan MeringkasAI untuk menganalisis feedback pengguna yang panjang. Hasilnya, kami bisa lebih cepat mengambil keputusan.',
    },
    {
      name: 'Gita Lestari',
      title: 'Jurnalis',
      quote: 'Sangat berguna untuk memahami laporan dan siaran pers dengan cepat. Sebuah alat yang wajib dimiliki oleh setiap jurnalis.',
    },
    {
      name: 'Hadi Santoso',
      title: 'Konsultan Bisnis',
      quote: 'Menghemat waktu saya dalam menganalisis laporan industri. Ringkasannya padat dan relevan.',
    },
    {
      name: 'Indah Permata',
      title: 'Siswa SMA',
      quote: 'Membantu saya belajar untuk ujian dengan lebih efektif. Materi yang panjang jadi lebih mudah dipahami. Terima kasih!',
    },
    {
      name: 'Joko Susilo',
      title: 'Penerjemah',
      quote: 'Sebelum menerjemahkan, saya gunakan alat ini untuk memahami konteks keseluruhan teks. Sangat membantu pekerjaan saya.',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      {/* 1. Header Section */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <Logo />
          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
            <Link href="#features" className="transition-colors hover:text-primary">Fitur</Link>
            <Link href="#support" className="transition-colors hover:text-primary">Support</Link>
          </nav>
          <div className="flex items-center space-x-4">
             <Button asChild><Link href="/summarize">Masuk</Link></Button>
          </div>
        </div>
      </header>

      <main className="flex-grow">
        {/* Hero Section */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4 md:px-6 text-center">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground leading-snug">
              Dapatkan Ringkasan Teks Apapun, Secepat Kilat.
            </h1>
            <p className="mt-6 max-w-3xl mx-auto text-lg md:text-xl text-muted-foreground">
              Meringkas teks panjang, artikel, dokumen, dan lainnya secara otomatis dengan teknologi AI canggih.
            </p>
            <Button asChild size="lg" className="mt-10 text-lg">
              <Link href="/summarize">
                Coba Gratis Sekarang <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            </Button>
          </div>
        </section>
        
        {/* 2. Problem & Solution Section */}
        <section className="py-20 md:py-24">
            <div className="container mx-auto px-4 md:px-6 text-center">
                <div className="max-w-3xl mx-auto">
                    <h2 className="text-3xl md:text-4xl font-bold">Kewalahan dengan Teks yang Panjang?</h2>
                    <p className="mt-4 text-lg text-muted-foreground">Anda tidak sendirian. Kami membangun MeringkasAI untuk mengubah dokumen padat dan artikel panjang menjadi ringkasan yang mudah dicerna, sehingga Anda bisa fokus pada ide-ide besarnya.</p>
                    <Button variant="outline" className="mt-6" asChild>
                        <Link href="#features">Lihat Caranya Bekerja</Link>
                    </Button>
                </div>
            </div>
        </section>


        {/* 3. Features & Benefits Section */}
        <section id="features" className="py-20 md:py-24 bg-secondary">
          <div className="container mx-auto px-4 md:px-6">
            <h2 className="text-3xl md:text-4xl font-bold text-center">Fitur Andalan Kami</h2>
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
                    <CardTitle className="mt-4">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Social Proof Section */}
        <section className="py-20 md:py-24">
          <div className="container mx-auto px-4 md:px-6">
             <h2 className="text-3xl md:text-4xl font-bold text-center">Dipercaya oleh Para Profesional</h2>
             <p className="mt-3 text-lg text-muted-foreground text-center max-w-xl mx-auto">
              Lihat apa kata mereka yang telah merasakan manfaat MeringkasAI.
            </p>
            <Carousel
              opts={{
                align: "start",
                loop: true,
              }}
              className="w-full max-w-4xl mx-auto mt-12"
            >
              <CarouselContent>
                {testimonials.map((testimonial, index) => (
                  <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
                    <div className="p-1 h-full">
                       <Card className="flex flex-col justify-between h-full">
                          <CardContent className="pt-6">
                              <p className="italic">"{testimonial.quote}"</p>
                          </CardContent>
                          <CardHeader>
                              <div>
                                  <CardTitle className="text-base">{testimonial.name}</CardTitle>
                                  <p className="text-sm text-muted-foreground">{testimonial.title}</p>
                              </div>
                          </CardHeader>
                      </Card>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious />
              <CarouselNext />
            </Carousel>
          </div>
        </section>
        
        {/* 5. Case Study Section */}
        <section className="py-20 md:py-24 bg-secondary">
          <div className="container mx-auto px-4 md:px-6 text-center">
                <div className="max-w-3xl mx-auto">
                    <h2 className="text-3xl md:text-4xl font-bold">Studi Kasus: Produktivitas Meningkat Drastis</h2>
                    <p className="mt-4 text-lg text-muted-foreground"><span className="font-bold">Sebelum:</span> Menghabiskan berjam-jam untuk membaca dokumen yang padat.</p>
                    <p className="mt-2 text-lg text-muted-foreground"><span className="font-bold">Sesudah:</span> Hanya butuh beberapa menit untuk mendapatkan inti sari dan poin-poin kunci.</p>
                    <p className="mt-4 text-xl font-semibold text-primary">Hasil: Hemat waktu hingga 97%!</p>
                </div>
          </div>
        </section>

        {/* 6. Support Section */}
        <section id="support" className="py-20 md:py-24">
          <div className="container mx-auto px-4 md:px-6 text-center">
            <div className="max-w-2xl mx-auto">
                <Heart className="w-16 h-16 text-red-500 mx-auto mb-6"/>
                <h2 className="text-3xl md:text-4xl font-bold">Dukung Pengembangan MeringkasAI</h2>
                <p className="mt-4 text-lg text-muted-foreground">
                    Jika Anda merasa MeringkasAI bermanfaat dan ingin mendukung pengembangan fitur-fitur baru yang lebih canggih, Anda dapat memberikan dukungan melalui Trakteer. Setiap dukungan sangat berarti bagi kami!
                </p>
                <div className="mt-8 flex justify-center">
                   <a href="https://trakteer.id/MeringkasAI" target="_blank" rel="noopener noreferrer" className="inline-block transition-transform duration-300 ease-in-out hover:scale-105">
                      <Image 
                        src="https://cdn.trakteer.id/images/embed/trbtn-red-5.png" 
                        height={60}
                        width={217} 
                        style={{border: '0px', height: '60px', width: 'auto'}} 
                        alt="Trakteer"
                        data-ai-hint="logo"
                      />
                    </a>
                </div>
            </div>
          </div>
        </section>

      </main>

      {/* 7. Footer */}
      <footer className="py-12 border-t bg-secondary">
        <div className="container mx-auto px-4 md:px-6 text-center">
            <div className="grid md:grid-cols-4 gap-8 text-left">
                <div>
                    <Logo />
                    <p className="text-muted-foreground mt-2 text-sm">Mempercepat pemahaman riset dengan AI.</p>
                </div>
                 <div>
                    <h4 className="font-semibold">Produk</h4>
                    <ul className="space-y-2 mt-4 text-muted-foreground">
                        <li><Link href="#features" className="hover:text-primary">Fitur</Link></li>
                        <li><Link href="#support" className="hover:text-primary">Support</Link></li>
                        <li><Link href="#" className="hover:text-primary">Demo</Link></li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-semibold">Perusahaan</h4>
                    <ul className="space-y-2 mt-4 text-muted-foreground">
                        <li><Link href="#" className="hover:text-primary">Tentang Kami</Link></li>
                        <li><Link href="#" className="hover:text-primary">Kontak</Link></li>
                        <li><Link href="#" className="hover:text-primary">Syarat & Ketentuan</Link></li>
                        <li><Link href="#" className="hover:text-primary">Kebijakan Privasi</Link></li>
                    </ul>
                </div>
                 <div>
                    <h4 className="font-semibold">Terhubung</h4>
                     <div className="flex space-x-4 mt-4">
                        <Link href="#" className="text-muted-foreground hover:text-primary"><Twitter /></Link>
                        <Link href="#" className="text-muted-foreground hover:text-primary"><Facebook /></Link>
                        <Link href="#" className="text-muted-foreground hover:text-primary"><Linkedin /></Link>
                    </div>
                </div>
            </div>
            <div className="border-t mt-8 pt-8">
             <p className="text-muted-foreground text-sm">&copy; {new Date().getFullYear()} MeringkasAI. All rights reserved.</p>
            </div>
        </div>
      </footer>
    </div>
  );
}
