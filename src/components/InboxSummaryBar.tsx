import { Card } from '@/components/ui/card';
import { Mail, ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';

interface InboxSummaryBarProps {
  totalEmails: number;
  phishingCount: number;
  safeCount: number;
  suspiciousCount: number;
}

export const InboxSummaryBar = ({ 
  totalEmails, 
  phishingCount, 
  safeCount, 
  suspiciousCount 
}: InboxSummaryBarProps) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <Card className="p-4 bg-card/50 backdrop-blur border-border/50 transition-all hover:shadow-md hover:border-primary/20">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Mail className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-2xl font-bold">{totalEmails}</p>
            <p className="text-xs text-muted-foreground">Total Emails</p>
          </div>
        </div>
      </Card>
      
      <Card className="p-4 bg-card/50 backdrop-blur border-border/50 transition-all hover:shadow-md hover:border-destructive/20">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-destructive/10">
            <ShieldAlert className="w-4 h-4 text-destructive" />
          </div>
          <div>
            <p className="text-2xl font-bold text-destructive">{phishingCount}</p>
            <p className="text-xs text-muted-foreground">Phishing</p>
          </div>
        </div>
      </Card>
      
      <Card className="p-4 bg-card/50 backdrop-blur border-border/50 transition-all hover:shadow-md hover:border-success/20">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-success/10">
            <ShieldCheck className="w-4 h-4 text-success" />
          </div>
          <div>
            <p className="text-2xl font-bold text-success">{safeCount}</p>
            <p className="text-xs text-muted-foreground">Safe</p>
          </div>
        </div>
      </Card>
      
      <Card className="p-4 bg-card/50 backdrop-blur border-border/50 transition-all hover:shadow-md hover:border-warning/20">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-warning/10">
            <AlertTriangle className="w-4 h-4 text-warning" />
          </div>
          <div>
            <p className="text-2xl font-bold text-warning">{suspiciousCount}</p>
            <p className="text-xs text-muted-foreground">Suspicious</p>
          </div>
        </div>
      </Card>
    </div>
  );
};
