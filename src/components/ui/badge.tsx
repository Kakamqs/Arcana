import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'border-[#2563EB]/40 bg-[#3B82F6]/15 text-[#93C5FD]',
        secondary: 'border-[#1E293B] bg-[#181E2E] text-[#94A3B8]',
        reversed: 'border-[#818CF8]/40 bg-[#818CF8]/15 text-[#A5B4FC]',
        outline: 'border-[#1E293B] bg-transparent text-[#94A3B8]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
