'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WitchDedicationBannerProps {
  compact?: boolean;
  className?: string;
}

export function WitchDedicationBanner({
  compact = false,
  className,
}: WitchDedicationBannerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      role="note"
      aria-label="Dedicatória especial"
      className={cn(
        'rounded-xl border border-[#3B82F6]/55 bg-gradient-to-r from-[#111520] via-[#162038] to-[#111520] shadow-[0_0_24px_rgba(59,130,246,0.2)]',
        compact ? 'p-3.5' : 'p-4 sm:p-5',
        className
      )}
    >
      <div className="flex items-center gap-3">
        <div
          className={cn(
            'flex shrink-0 items-center justify-center rounded-full border border-[#60A5FA]/50 bg-[#3B82F6]/20 text-[#93C5FD]',
            compact ? 'h-9 w-9' : 'h-11 w-11'
          )}
        >
          <Heart className={cn(compact ? 'h-4 w-4' : 'h-5 w-5', 'fill-[#60A5FA]/40')} strokeWidth={1.75} />
        </div>
        <div className="min-w-0">
          <p className="font-display text-sm sm:text-base font-semibold text-[#F1F5F9] flex items-center gap-1.5 flex-wrap">
            <span>Feito para você, minha bruxinha</span>
            <Sparkles className="h-3.5 w-3.5 text-[#60A5FA] shrink-0" strokeWidth={1.5} />
          </p>
          <p className="text-xs sm:text-sm text-[#93C5FD] mt-0.5">
            Amo você, bruxinha ♥
          </p>
        </div>
      </div>
    </motion.div>
  );
}
