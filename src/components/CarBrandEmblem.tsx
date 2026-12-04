import React from 'react';

interface CarBrandEmblemProps {
  brand: string;
  className?: string;
}

export const CarBrandEmblem: React.FC<CarBrandEmblemProps> = ({ brand, className = 'w-12 h-8' }) => {
  switch (brand) {
    case 'Maruti Suzuki':
      return (
        <svg viewBox="0 0 64 40" className={className} fill="none" aria-label="Maruti Suzuki">
          <path d="M22 6L12 18L24 23L14 34L30 22L19 17L22 6Z" fill="#1D4ED8" />
          <path d="M42 6L32 18L44 23L34 34L50 22L39 17L42 6Z" fill="#DC2626" />
        </svg>
      );
    case 'Hyundai':
      return (
        <svg viewBox="0 0 64 40" className={className} fill="none" aria-label="Hyundai">
          <ellipse cx="32" cy="20" rx="22" ry="12" stroke="#1E3A5F" strokeWidth="2.6" />
          <path d="M23 28L28 12M36 28L41 12M25.5 21C29 19 35 21 38.5 19" stroke="#1E3A5F" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'Tata':
      return (
        <svg viewBox="0 0 64 40" className={className} fill="none" aria-label="Tata">
          <ellipse cx="32" cy="20" rx="22" ry="12" stroke="#1D4ED8" strokeWidth="2.6" />
          <path d="M20 15H44M32 15V29M22 25C26 21 38 21 42 25" stroke="#1D4ED8" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'Honda':
      return (
        <svg viewBox="0 0 64 40" className={className} fill="none" aria-label="Honda">
          <rect x="14" y="6" width="36" height="28" rx="6" stroke="#1F2937" strokeWidth="2.4" />
          <path d="M22 12L24 28M42 12L40 28M23.5 21H40.5" stroke="#1F2937" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 'Toyota':
      return (
        <svg viewBox="0 0 64 40" className={className} fill="none" aria-label="Toyota">
          <ellipse cx="32" cy="20" rx="22" ry="13" stroke="#1F2937" strokeWidth="2.2" />
          <ellipse cx="32" cy="20" rx="6" ry="12.5" stroke="#1F2937" strokeWidth="2" />
          <ellipse cx="32" cy="14.5" rx="14" ry="5" stroke="#1F2937" strokeWidth="2" />
        </svg>
      );
    case 'Mahindra':
      return (
        <svg viewBox="0 0 64 40" className={className} fill="none" aria-label="Mahindra">
          <path d="M14 28V12L24 22L32 13L40 22L50 12V28" stroke="#991B1B" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 64 40" className={className} fill="none" aria-label={brand}>
          <ellipse cx="32" cy="20" rx="22" ry="12" stroke="#374151" strokeWidth="2.2" />
          <path d="M22 20H42" stroke="#374151" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
  }
};
