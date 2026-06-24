import { cn } from '@/lib/utils';

type ChipVariant = 'good' | 'moderate' | 'bad' | 'neutral';

interface ChipProps {
  children: React.ReactNode;
  variant?: ChipVariant;
  size?: 'sm' | 'md';
  className?: string;
}

export default function Chip({
  children,
  variant = 'neutral',
  size = 'md',
  className,
}: ChipProps) {
  const variants: Record<ChipVariant, string> = {
    good: 'bg-primary-container text-on-primary-container',
    moderate: 'bg-tertiary-container text-on-tertiary-container',
    bad: 'bg-error-container text-on-error-container',
    neutral: 'bg-surface-container-high text-on-surface-variant',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-label-sm',
    md: 'px-3 py-1 text-label-md',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {variant === 'good' && <span className="w-1.5 h-1.5 rounded-full bg-primary" />}
      {variant === 'moderate' && <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />}
      {variant === 'bad' && <span className="w-1.5 h-1.5 rounded-full bg-error" />}
      {children}
    </span>
  );
}
