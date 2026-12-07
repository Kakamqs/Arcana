'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { useAppTheme } from '@/components/ui/theme-provider';
import { cn } from '@/lib/utils';

interface WitchDedicationBannerProps {
  compact?: boolean;
  className?: string;
}

export function WitchDedicationBanner({
  compact = false,
  className,
}: WitchDedicationBannerProps) {
  const { theme, setTheme } = useAppTheme();

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      role="note"
      aria-label="Dedicatória especial"
      className={cn(
        'rounded-xl border border-[#EC4899]/60 bg-gradient-to-r from-[#181018] via-[#2A1426] to-[#181018] shadow-[0_0_24px_rgba(236,72,153,0.22)]',
        compact ? 'p-3.5' : 'p-4 sm:p-5',
        className
      )}
    >
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'flex shrink-0 items-center justify-center rounded-full border border-[#F472B6]/60 bg-[#EC4899]/20 text-[#F9A8D4]',
              compact ? 'h-9 w-9' : 'h-11 w-11'
            )}
          >
            <Heart
              className={cn(compact ? 'h-4 w-4' : 'h-5 w-5', 'fill-[#EC4899]/60 text-[#F9A8D4]')}
              strokeWidth={1.75}
            />
          </div>
          <div className="min-w-0">
            <p className="font-display text-sm sm:text-base font-semibold text-[#F1F5F9] flex items-center gap-1.5 flex-wrap">
              <span>Feito para você, minha bruxinha</span>
              <Sparkles className="h-3.5 w-3.5 text-[#F472B6] shrink-0" strokeWidth={1.5} />
            </p>
            <p className="text-xs sm:text-sm text-[#F9A8D4] mt-0.5">
              Amo você, bruxinha ♥
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#EC4899]/25">
          <span className="text-[11px] text-[#F9A8D4]/90 mr-1">Tema:</span>
          <button
            type="button"
            onClick={() => setTheme('rose')}
            aria-pressed={theme === 'rose'}
            className={cn(
              'rounded-lg border px-2.5 py-1 text-xs font-medium transition-all duration-100 active:scale-95 cursor-pointer',
              theme === 'rose'
                ? 'border-[#EC4899] bg-[#EC4899]/30 text-[#F1F5F9]'
                : 'border-[#3B2135] bg-[#0E090D] text-[#F9A8D4]/80 hover:text-[#F1F5F9]'
            )}
          >
            Rosa de Paixão ♥
          </button>
          <button
            type="button"
            onClick={() => setTheme('default')}
            aria-pressed={theme === 'default'}
            className={cn(
              'rounded-lg border px-2.5 py-1 text-xs font-medium transition-all duration-100 active:scale-95 cursor-pointer',
              theme === 'default'
                ? 'border-[#3B82F6] bg-[#3B82F6]/30 text-[#F1F5F9]'
                : 'border-[#3B2135] bg-[#0E090D] text-[#94A3B8] hover:text-[#F1F5F9]'
            )}
          >
            Tema Normal
          </button>
        </div>
      </div>
    </motion.div>
  );
}
