import React from 'react';
import { cn } from '@/lib/utils';

export function CardBackArtwork({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('h-full w-full', className)}
      aria-hidden="true"
    >
      <rect x="6" y="6" width="108" height="168" rx="9" stroke="#2563EB" strokeOpacity="0.65" strokeWidth="1.2" />
      <rect x="12" y="12" width="96" height="156" rx="6" stroke="#60A5FA" strokeOpacity="0.28" strokeWidth="0.9" />
      <circle cx="60" cy="90" r="34" stroke="#3B82F6" strokeOpacity="0.45" strokeWidth="1" />
      <circle cx="60" cy="90" r="22" stroke="#60A5FA" strokeOpacity="0.35" strokeWidth="0.9" strokeDasharray="2 3" />
      <path
        d="M60 44 L66 84 L106 90 L66 96 L60 136 L54 96 L14 90 L54 84 Z"
        stroke="#60A5FA"
        strokeOpacity="0.65"
        strokeWidth="1.1"
        fill="#2563EB"
        fillOpacity="0.12"
      />
      <rect
        x="43"
        y="73"
        width="34"
        height="34"
        transform="rotate(45 60 90)"
        stroke="#93C5FD"
        strokeOpacity="0.45"
        strokeWidth="0.9"
      />
      <circle cx="60" cy="90" r="4.5" stroke="#93C5FD" strokeWidth="1.2" fill="#090B10" />
      <circle cx="26" cy="28" r="1.4" fill="#60A5FA" fillOpacity="0.6" />
      <circle cx="94" cy="28" r="1.4" fill="#60A5FA" fillOpacity="0.6" />
      <circle cx="26" cy="152" r="1.4" fill="#60A5FA" fillOpacity="0.6" />
      <circle cx="94" cy="152" r="1.4" fill="#60A5FA" fillOpacity="0.6" />
    </svg>
  );
}

export function CardFrontSymbol({
  symbolKey,
  className,
}: {
  symbolKey: string;
  className?: string;
}) {
  const renderSymbol = () => {
    switch (symbolKey) {
      case 'moon':
      case 'crescent-moon':
      case 'waning-moon':
        return (
          <>
            <path
              d="M46 20 C56 26 60 39 54 50 C48 61 35 65 24 60 C33 58 40 52 43 43 C46 34 44 26 39 20 Z"
              stroke="#93C5FD"
              strokeWidth="1.75"
              fill="#3B82F6"
              fillOpacity="0.18"
            />
            <circle cx="26" cy="28" r="1.5" fill="#93C5FD" />
            <circle cx="20" cy="40" r="1" fill="#60A5FA" />
          </>
        );
      case 'sun':
      case 'full-moon':
        return (
          <>
            <circle cx="40" cy="40" r="14" stroke="#93C5FD" strokeWidth="1.75" fill="#3B82F6" fillOpacity="0.18" />
            <path
              d="M40 16 V22 M40 58 V64 M16 40 H22 M58 40 H64 M23 23 L27.5 27.5 M52.5 52.5 L57 57 M57 23 L52.5 27.5 M27.5 52.5 L23 57"
              stroke="#60A5FA"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </>
        );
      case 'star':
      case 'north-star':
        return (
          <>
            <path
              d="M40 14 L44.5 35.5 L66 40 L44.5 44.5 L40 66 L35.5 44.5 L14 40 L35.5 35.5 Z"
              stroke="#93C5FD"
              strokeWidth="1.6"
              fill="#3B82F6"
              fillOpacity="0.2"
            />
            <circle cx="40" cy="40" r="4" stroke="#F1F5F9" strokeWidth="1.2" fill="#090B10" />
          </>
        );
      case 'wheel':
      case 'world':
      case 'eclipse':
        return (
          <>
            <circle cx="40" cy="40" r="21" stroke="#60A5FA" strokeWidth="1.6" />
            <circle cx="40" cy="40" r="12" stroke="#93C5FD" strokeWidth="1.2" strokeDasharray="2 2" />
            <path d="M40 19 V61 M19 40 H61 M25 25 L55 55 M55 25 L25 55" stroke="#60A5FA" strokeOpacity="0.65" strokeWidth="1.1" />
            <circle cx="40" cy="40" r="3.5" fill="#93C5FD" />
          </>
        );
      case 'justice':
        return (
          <>
            <path d="M40 18 V60 M24 26 H56 M26 60 H54" stroke="#93C5FD" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M24 26 L18 42 H30 Z M56 26 L50 42 H62 Z" stroke="#60A5FA" strokeWidth="1.4" fill="#3B82F6" fillOpacity="0.15" />
          </>
        );
      case 'tower':
      case 'death':
        return (
          <>
            <path d="M28 60 L32 24 H48 L52 60 Z" stroke="#60A5FA" strokeWidth="1.6" fill="#3B82F6" fillOpacity="0.12" />
            <path d="M46 14 L36 30 H44 L34 46" stroke="#93C5FD" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case 'heart':
      case 'lovers':
        return (
          <>
            <path
              d="M40 58 C24 47 18 36 18 28 C18 21 24 17 30 17 C35 17 38 20 40 24 C42 20 45 17 50 17 C56 17 62 21 62 28 C62 36 56 47 40 58 Z"
              stroke="#93C5FD"
              strokeWidth="1.6"
              fill="#3B82F6"
              fillOpacity="0.18"
            />
          </>
        );
      case 'key':
        return (
          <>
            <circle cx="30" cy="40" r="9" stroke="#93C5FD" strokeWidth="1.75" fill="#3B82F6" fillOpacity="0.15" />
            <path d="M39 40 H62 M54 40 V48 M60 40 V46" stroke="#93C5FD" strokeWidth="1.75" strokeLinecap="round" />
          </>
        );
      default:
        return (
          <>
            <circle cx="40" cy="40" r="20" stroke="#60A5FA" strokeOpacity="0.55" strokeWidth="1.3" />
            <path d="M24 50 L36 34 L46 42 L56 26" stroke="#93C5FD" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="24" cy="50" r="2.3" fill="#93C5FD" />
            <circle cx="36" cy="34" r="2.3" fill="#93C5FD" />
            <circle cx="46" cy="42" r="2.3" fill="#93C5FD" />
            <circle cx="56" cy="26" r="2.5" fill="#F1F5F9" />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('w-16 h-16', className)}
      aria-hidden="true"
    >
      {renderSymbol()}
    </svg>
  );
}
