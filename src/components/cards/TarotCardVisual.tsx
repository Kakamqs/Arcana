'use client';

import React from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { CardBackArtwork, CardFrontSymbol } from '@/components/cards/CardArtwork';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface TarotCardVisualProps {
  name: string;
  numeral: string;
  symbolKey: string;
  imageUrl?: string;
  isReversed?: boolean;
  isRevealed?: boolean;
  positionLabel?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  active?: boolean;
  showCaption?: boolean;
  onClick?: () => void;
  className?: string;
}

export function TarotCardVisual({
  name,
  numeral,
  symbolKey,
  imageUrl,
  isReversed = false,
  isRevealed = true,
  positionLabel,
  size = 'md',
  active = false,
  showCaption = true,
  onClick,
  className,
}: TarotCardVisualProps) {
  const prefersReducedMotion = useReducedMotion();

  const sizeClasses = {
    xs: 'w-16 sm:w-20',
    sm: 'w-20 sm:w-24',
    md: 'w-32 sm:w-36',
    lg: 'w-44 sm:w-48',
  };

  const ariaLabel = isRevealed
    ? `${positionLabel ? `${positionLabel}: ` : ''}${name}${isReversed ? ', carta invertida' : ', carta normal'}`
    : `${positionLabel ? `${positionLabel}: ` : ''}Carta virada para baixo`;

  const cardInner = (
    <div
      className={cn(
        'relative aspect-[7/12] w-full rounded-md transition-shadow',
        active && 'ring-2 ring-[#3B82F6] shadow-[0_0_24px_rgba(59,130,246,0.35)]',
        className
      )}
      style={{ perspective: '1000px' }}
    >
      {prefersReducedMotion ? (
        <motion.div
          initial={false}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="h-full w-full"
        >
          {isRevealed ? (
            <CardFrontFace
              name={name}
              numeral={numeral}
              symbolKey={symbolKey}
              imageUrl={imageUrl}
              isReversed={isReversed}
              size={size}
            />
          ) : (
            <div className="h-full w-full rounded-md border border-[#1E293B] bg-[#0D111A] p-1">
              <CardBackArtwork />
            </div>
          )}
        </motion.div>
      ) : (
        <motion.div
          initial={false}
          animate={{ rotateY: isRevealed ? 180 : 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative h-full w-full"
        >
          {/* Back */}
          <div
            style={{ backfaceVisibility: 'hidden' }}
            className="absolute inset-0 rounded-md border border-[#1E293B] bg-[#0D111A] p-1"
          >
            <CardBackArtwork />
          </div>

          {/* Front */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
            className="absolute inset-0"
          >
            <CardFrontFace
              name={name}
              numeral={numeral}
              symbolKey={symbolKey}
              imageUrl={imageUrl}
              isReversed={isReversed}
              size={size}
            />
          </div>
        </motion.div>
      )}
    </div>
  );

  const caption = showCaption && isRevealed && imageUrl && (
    <span
      className={cn(
        'font-display text-center leading-tight text-[#F1F5F9]',
        size === 'xs'
          ? 'text-[10px] line-clamp-2'
          : size === 'sm'
            ? 'text-[11px] line-clamp-2'
            : 'text-xs'
      )}
    >
      {name}
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        aria-pressed={active}
        className={cn(
          'group flex flex-col items-center gap-1.5 text-center cursor-pointer',
          sizeClasses[size]
        )}
      >
        {cardInner}
        {caption}
        {active && (
          <span className="h-1 w-8 rounded-full bg-[#3B82F6]" aria-hidden="true" />
        )}
      </button>
    );
  }

  return (
    <div
      aria-label={ariaLabel}
      className={cn('flex flex-col items-center gap-1.5', sizeClasses[size])}
    >
      {cardInner}
      {caption}
    </div>
  );
}

function CardFrontFace({
  name,
  numeral,
  symbolKey,
  imageUrl,
  isReversed,
  size,
}: {
  name: string;
  numeral: string;
  symbolKey: string;
  imageUrl?: string;
  isReversed: boolean;
  size: 'xs' | 'sm' | 'md' | 'lg';
}) {
  if (imageUrl) {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-md border border-[#2563EB]/50 bg-[#090B10] shadow-lg">
        <Image
          src={imageUrl}
          alt={name}
          fill
          sizes="(max-width: 640px) 150px, 220px"
          className={cn(
            'object-contain bg-[#090B10] transition-transform',
            isReversed && 'rotate-180'
          )}
        />
        {isReversed && (
          <div className="absolute right-1 top-1 z-10">
            <Badge
              variant="reversed"
              className={cn(
                'bg-[#090B10]/90 backdrop-blur-sm px-1.5 py-0 text-[10px]',
                (size === 'xs' || size === 'sm') && 'px-1 text-[9px]'
              )}
            >
              <RotateCcw className="h-2.5 w-2.5" strokeWidth={1.5} />
              {size !== 'xs' && size !== 'sm' && 'Invertida'}
            </Badge>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col justify-between rounded-md border border-[#2563EB]/45 bg-[#111520] p-2 shadow-lg">
      <div
        className="flex h-full w-full flex-col items-center justify-between rounded-sm p-1.5"
        style={{ border: '1px solid rgba(96, 165, 250, 0.25)' }}
      >
        <div className="flex w-full items-center justify-between gap-1">
          <span className="font-display text-[11px] font-semibold tracking-widest text-[#93C5FD]">
            {numeral}
          </span>
          {isReversed && (
            <Badge
              variant="reversed"
              className={cn(
                'px-1.5 py-0 text-[10px]',
                (size === 'xs' || size === 'sm') && 'px-1 text-[9px]'
              )}
            >
              <RotateCcw className="h-2.5 w-2.5" strokeWidth={1.5} />
              {size !== 'xs' && size !== 'sm' && 'Invertida'}
            </Badge>
          )}
        </div>

        <div
          className={cn(
            'flex items-center justify-center transition-transform',
            isReversed && 'rotate-180'
          )}
        >
          <CardFrontSymbol
            symbolKey={symbolKey}
            className={cn(
              size === 'xs'
                ? 'w-8 h-8'
                : size === 'sm'
                  ? 'w-10 h-10'
                  : size === 'md'
                    ? 'w-14 h-14'
                    : 'w-20 h-20'
            )}
          />
        </div>

        <p
          className={cn(
            'font-display text-center font-medium leading-tight text-[#F1F5F9]',
            size === 'xs'
              ? 'text-[9px] line-clamp-2'
              : size === 'sm'
                ? 'text-[10px] line-clamp-2'
                : size === 'md'
                  ? 'text-xs'
                  : 'text-sm'
          )}
        >
          {name}
        </p>
      </div>
    </div>
  );
}
