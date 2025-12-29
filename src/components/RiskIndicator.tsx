import { cn } from '@/lib/utils';
import { Shield, AlertTriangle, CheckCircle } from 'lucide-react';

interface RiskIndicatorProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export const RiskIndicator = ({ score, size = 'md', showLabel = true }: RiskIndicatorProps) => {
  const getRiskLevel = (score: number) => {
    if (score >= 71) return { level: 'low', label: 'Low Risk', color: 'success' };
    if (score >= 31) return { level: 'medium', label: 'Medium Risk', color: 'warning' };
    return { level: 'high', label: 'High Risk', color: 'destructive' };
  };

  const risk = getRiskLevel(score);

  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-20 h-20',
    lg: 'w-28 h-28',
  };

  const iconSizes = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  const fontSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-4xl',
  };

  const Icon = risk.level === 'low' 
    ? CheckCircle 
    : risk.level === 'high' 
      ? AlertTriangle 
      : Shield;

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={cn(
          'relative rounded-full flex items-center justify-center',
          sizeClasses[size],
          risk.color === 'success' && 'bg-success/20',
          risk.color === 'warning' && 'bg-warning/20',
          risk.color === 'destructive' && 'bg-destructive/20',
        )}
      >
        {/* Animated ring */}
        <div
          className={cn(
            'absolute inset-0 rounded-full animate-pulse',
            risk.color === 'success' && 'bg-success/10',
            risk.color === 'warning' && 'bg-warning/10',
            risk.color === 'destructive' && 'bg-destructive/10',
          )}
        />
        <Icon
          className={cn(
            iconSizes[size],
            risk.color === 'success' && 'text-success',
            risk.color === 'warning' && 'text-warning',
            risk.color === 'destructive' && 'text-destructive',
          )}
        />
      </div>
      {showLabel && (
        <div className="text-center">
          <div
            className={cn(
              'font-bold',
              fontSizes[size],
              risk.color === 'success' && 'text-success',
              risk.color === 'warning' && 'text-warning',
              risk.color === 'destructive' && 'text-destructive',
            )}
          >
            {score}
          </div>
          <div className="text-sm text-muted-foreground uppercase tracking-wide font-medium">
            {risk.label}
          </div>
        </div>
      )}
    </div>
  );
};
