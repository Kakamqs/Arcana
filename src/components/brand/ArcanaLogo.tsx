import React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

interface ArcanaLogoProps {
  className?: string;
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function ArcanaLogo({
  className,
  showWordmark = true,
  size = 'md',
}: ArcanaLogoProps) {
  const iconSizes = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-14 w-14',
  };

  const pixelSizes = {
    sm: 32,
    md: 40,
    lg: 56,
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-2xl',
  };

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <Image
        src="/images/arcana-logo.png"
        alt={showWordmark ? '' : 'ARCANA'}
        width={pixelSizes[size]}
        height={pixelSizes[size]}
        priority
        className={cn(iconSizes[size], 'shrink-0 object-contain')}
      />

      {showWordmark && (
        <span
          className={cn(
            'font-display font-semibold tracking-[0.14em] text-[#F1F5F9]',
            textSizes[size]
          )}
        >
          ARCANA
        </span>
      )}
    </div>
  );
}
