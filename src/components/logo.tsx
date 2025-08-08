import { BookText } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2 text-foreground hover:text-foreground/80 transition-colors", className)}>
      <BookText className="h-6 w-6 text-primary" />
      <span className="text-xl font-bold text-foreground/90">
        Meringkas<span className="text-primary">AI</span>
      </span>
    </Link>
  );
}
