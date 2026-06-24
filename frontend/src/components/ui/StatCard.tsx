import Card from './Card';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, type LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  suffix?: string;
  change?: {
    value: number;
    isIncrease: boolean;
  };
  icon: LucideIcon;
  iconColor?: string;
  iconBgColor?: string;
  className?: string;
  loading?: boolean;
}

export default function StatCard({
  title,
  value,
  suffix,
  change,
  icon: Icon,
  iconColor,
  iconBgColor,
  className,
  loading = false,
}: StatCardProps) {
  if (loading) {
    return (
      <Card variant="elevated" className={cn('h-full border-0 shadow-sm', className)}>
        <div className="animate-pulse">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-2xl bg-surface-container-high"></div>
            <div className="w-14 h-5 rounded-full bg-surface-container-high"></div>
          </div>
          <div className="h-4 w-24 rounded bg-surface-container-high mb-2"></div>
          <div className="h-8 w-32 rounded bg-surface-container-high"></div>
        </div>
      </Card>
    );
  }

  // Use a fallback for the icon background if none provided, ensuring it matches PRANAVĀ green
  const iconBgStyle = iconBgColor?.startsWith('bg-') 
    ? {} 
    : { backgroundColor: iconBgColor || '#6bb31515' };

  return (
    <Card variant="elevated" className={cn('h-full border-0 shadow-ambient transition-all hover:shadow-ambient-lg group', className)}>
      <div className="flex items-center justify-between mb-6">
        <div 
          className={cn('w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 group-hover:rotate-3', !iconBgColor && 'bg-primary/10')}
          style={iconBgStyle}
        >
          <Icon 
            className={cn('w-6 h-6', !iconColor && 'text-primary')} 
            style={iconColor ? { color: iconColor } : {}}
          />
        </div>

        {change && (
          <div
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-1 rounded-full text-label-sm font-bold',
              change.isIncrease 
                ? 'bg-primary/10 text-primary' 
                : 'bg-error/10 text-error'
            )}
          >
            {change.isIncrease ? (
              <TrendingUp className="w-3.5 h-3.5" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5" />
            )}
            {change.value}%
          </div>
        )}
      </div>

      <div>
        <h3 className="text-label-md font-bold text-on-surface-variant uppercase tracking-wider mb-2">{title}</h3>
        <div className="flex items-baseline gap-1.5">
          <span className="text-display-sm md:text-display-md font-display font-black text-on-surface tracking-tight leading-none">
            {value}
          </span>
          {suffix && (
            <span className="text-headline-sm font-display font-bold text-on-surface-variant">{suffix}</span>
          )}
        </div>
      </div>
    </Card>
  );
}
