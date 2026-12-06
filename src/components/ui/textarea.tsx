import * as React from 'react';
import { cn } from '@/lib/utils';

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          'block min-h-[100px] w-full min-w-0 max-w-full box-border rounded-lg border border-[#1E293B] bg-[#090B10] px-3.5 py-2.5 text-base sm:text-sm text-[#F1F5F9] placeholder:text-[#94A3B8]/65 transition-colors focus:border-[#3B82F6] disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = 'Textarea';

export { Textarea };
