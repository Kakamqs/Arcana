import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-100 active:scale-[0.97] motion-reduce:active:scale-100 disabled:pointer-events-none disabled:opacity-45 cursor-pointer',
  {
    variants: {
      variant: {
        default:
          'bg-[#3B82F6] text-[#F1F5F9] hover:bg-[#2563EB] shadow-sm shadow-blue-950/50',
        secondary:
          'bg-[#181E2E] text-[#F1F5F9] border border-[#1E293B] hover:border-[#3B82F6]/60 hover:bg-[#1E263B]',
        outline:
          'border border-[#1E293B] bg-transparent text-[#F1F5F9] hover:border-[#60A5FA]/60 hover:bg-[#111520]',
        ghost:
          'text-[#94A3B8] hover:text-[#F1F5F9] hover:bg-[#181E2E]',
        danger:
          'bg-red-950/60 text-red-200 border border-red-800/60 hover:bg-red-900/70',
      },
      size: {
        default: 'h-11 px-4 py-2',
        sm: 'h-9 px-3 text-xs',
        lg: 'h-12 px-6 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
