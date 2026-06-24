import { cn } from '@/lib/utils';
import { forwardRef, useId } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, leftIcon, className, ...props }, ref) => {
    const generatedId = useId();
    const inputId = props.id ?? props.name ?? generatedId;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-label-md font-medium text-on-surface mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full bg-[#f0f4f3] rounded-xl px-4 py-3.5 text-body-md text-[#1a211f]',
              'placeholder:text-on-surface-variant/50',
              'transition-all duration-200 border border-transparent',
              'focus:bg-[#e6ebe9] focus:border-primary/30 focus:outline-none',
              leftIcon && 'pl-11',
              error && 'border-error focus:border-error',
              className
            )}
            {...props}
          />
        </div>

        {(error || helperText) && (
          <p
            className={cn(
              'mt-1.5 text-body-sm',
              error ? 'text-error' : 'text-on-surface-variant'
            )}
          >
            {error || helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
