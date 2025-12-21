import { AlertTriangle, ShieldAlert, Info, X } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface WarningBannerProps {
  type: 'danger' | 'warning' | 'info';
  title: string;
  description?: string;
  dismissible?: boolean;
}

export const WarningBanner = ({ type, title, description, dismissible = false }: WarningBannerProps) => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const configs = {
    danger: {
      icon: ShieldAlert,
      className: 'bg-destructive/10 border-destructive/30 text-destructive',
      iconClass: 'text-destructive',
    },
    warning: {
      icon: AlertTriangle,
      className: 'bg-warning/10 border-warning/30 text-warning-foreground',
      iconClass: 'text-warning',
    },
    info: {
      icon: Info,
      className: 'bg-primary/10 border-primary/30 text-primary',
      iconClass: 'text-primary',
    },
  };

  const { icon: Icon, className, iconClass } = configs[type];

  return (
    <div className={cn('rounded-lg border p-4 flex items-start gap-3', className)}>
      <Icon className={cn('w-5 h-5 flex-shrink-0 mt-0.5', iconClass)} />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm">{title}</p>
        {description && (
          <p className="text-sm mt-1 opacity-90">{description}</p>
        )}
      </div>
      {dismissible && (
        <button
          onClick={() => setDismissed(true)}
          className="p-1 rounded-md hover:bg-background/50 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
