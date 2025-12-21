import { Badge } from '@/components/ui/badge';
import { ShieldCheck, ShieldAlert, ShieldQuestion } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmailLabelProps {
  type: 'safe' | 'phishing' | 'suspicious';
  className?: string;
}

export const EmailLabel = ({ type, className }: EmailLabelProps) => {
  const config = {
    safe: {
      icon: ShieldCheck,
      label: 'SAFE',
      className: 'bg-success/10 text-success border-success/30 hover:bg-success/20',
    },
    phishing: {
      icon: ShieldAlert,
      label: 'PHISHING',
      className: 'bg-destructive/10 text-destructive border-destructive/30 hover:bg-destructive/20',
    },
    suspicious: {
      icon: ShieldQuestion,
      label: 'SUSPICIOUS',
      className: 'bg-warning/10 text-warning border-warning/30 hover:bg-warning/20',
    },
  };

  const { icon: Icon, label, className: badgeClass } = config[type];

  return (
    <Badge 
      variant="outline" 
      className={cn('gap-1 font-semibold text-xs transition-colors', badgeClass, className)}
    >
      <Icon className="w-3 h-3" />
      {label}
    </Badge>
  );
};
