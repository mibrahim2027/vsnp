import { type ButtonHTMLAttributes, forwardRef } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from './cn'

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-body font-semibold rounded-[10px] border transition-[background-color,border-color,color,transform] duration-150 cursor-pointer select-none focus-visible:outline-3 focus-visible:outline-cerulean focus-visible:outline-offset-2 active:scale-[0.98] disabled:opacity-60 disabled:pointer-events-none no-underline',
  {
    variants: {
      variant: {
        primary: 'bg-blue text-surface border-transparent hover:bg-blue-hover shadow-card',
        urgent: 'bg-urgent text-surface border-transparent hover:bg-urgent-hover shadow-card',
        secondary: 'bg-surface text-blue border-blue hover:bg-blue-soft',
        outline: 'bg-surface text-ink border-border hover:border-border-strong hover:bg-surface-subtle/60',
        ghost: 'bg-transparent text-blue border-transparent hover:bg-blue-soft/70',
      },
      size: {
        default: 'min-h-[44px] min-w-[44px] px-5 text-[0.9375rem]',
        lg: 'min-h-[50px] min-w-[44px] px-6 text-[0.95rem]',
        sm: 'min-h-[44px] min-w-[44px] px-3.5 text-sm',
        icon: 'h-[48px] w-[48px] rounded-full p-0',
      },
      fullWidth: {
        true: 'w-full',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, fullWidth, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size, fullWidth }), className)}
        {...props}
      />
    )
  },
)
Button.displayName = 'Button'
