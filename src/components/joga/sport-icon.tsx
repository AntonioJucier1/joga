import { CircleDot, Sun, Volleyball } from 'lucide-react';
import type { SportFilter } from '@/features/courts/types';

export function SportIcon({ sport, className = '' }: { sport: SportFilter; className?: string }) {
  if (sport === 'Vôlei') {
    return <Volleyball className={className} aria-hidden="true" />;
  }
  if (sport === 'Futsal') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="m12 7 4 3-1.5 4h-5L8 10zM12 3v4M4 9l4 1M6 19l3.5-5M18 19l-3.5-5M20 9l-4 1" />
      </svg>
    );
  }
  if (sport === 'Basquete') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3v18M5.6 5.6c8.5 1.2 11.6 4.3 12.8 12.8M5.6 18.4C6.8 9.9 9.9 6.8 18.4 5.6" />
      </svg>
    );
  }
  if (sport === 'FutPraia') {
    return <Sun className={className} aria-hidden="true" />;
  }
  if (sport === 'Futevôlei') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M4 20V8M20 20V8M4 10h16M4 14h16M9 10v4M15 10v4" />
        <circle cx="12" cy="5.5" r="2.5" />
      </svg>
    );
  }
  return <CircleDot className={className} aria-hidden="true" />;
}