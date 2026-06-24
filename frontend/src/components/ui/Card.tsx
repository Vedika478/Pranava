import { cn } from '@/lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'tonal' | 'elevated' | 'container';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export default function Card({
  children,
  className,
  variant = 'tonal',
  padding = 'md',
}: CardProps) {
  const variants = {
    tonal: 'bg-surface-container-lowest',
    elevated: 'bg-surface-container-lowest shadow-ambient',
    container: 'bg-surface-container',
  };

  const paddings = {
    none: '',
    sm: 'p-5',
    md: 'p-5',
    lg: 'p-7',
  };

  return (
    <div
      className={cn(
        'rounded-lg',
        variants[variant],
        paddings[padding],
        className
      )}
    >
      {children}
    </div>
  );
}

// Card Header Component
interface CardHeaderProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  leftIcon?: React.ReactNode;
  className?: string;
}

export function CardHeader({ title, subtitle, action, leftIcon, className }: CardHeaderProps) {
  return (
    <div className={cn('flex items-start justify-between mb-4', className)}>
      <div className="flex gap-4">
        {leftIcon && (
          <div className="mt-1 flex-shrink-0">
            {leftIcon}
          </div>
        )}
        <div>
          <h3 className="font-display font-bold text-headline-sm text-on-surface tracking-tight">{title}</h3>
          {subtitle && (
            <p className="text-body-sm text-on-surface-variant mt-1 leading-snug">{subtitle}</p>
          )}
        </div>
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}
