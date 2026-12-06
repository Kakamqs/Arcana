import * as React from 'react';
import { cn } from '@/lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'block h-11 w-full min-w-0 max-w-full box-border appearance-none rounded-lg border border-[#1E293B] bg-[#090B10] px-3.5 py-2 text-base sm:text-sm text-[#F1F5F9] placeholder:text-[#94A3B8]/65 transition-colors focus:border-[#3B82F6] disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

export { Input };
