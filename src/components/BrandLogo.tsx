import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { LOGO_URL } from '../data/seedData';

interface BrandLogoProps {
  sizeClass?: string;
}

export function BrandLogo({ sizeClass = 'w-11 h-11' }: BrandLogoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${sizeClass} rounded-md bg-light-surface-container-lowest text-light-primary flex items-center justify-center shrink-0`}
        aria-label="Veliköy OSB MTAL Rehberlik Servisi Logosu"
      >
        <BookOpen className="w-6 h-6" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={LOGO_URL}
      alt="Veliköy OSB MTAL Rehberlik Servisi Logosu"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} rounded-md object-cover bg-light-surface-container-lowest shrink-0`}
    />
  );
}
