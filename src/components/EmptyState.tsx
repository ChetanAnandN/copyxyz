import { Mail, BarChart, Users, ShieldCheck } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  type: 'inbox' | 'dashboard' | 'students' | 'actions';
  onAction?: () => void;
}

const configs = {
  inbox: {
    icon: Mail,
    title: 'No Emails Found',
    description: 'Your inbox is empty. Check back later for new training emails.',
    actionLabel: 'Refresh',
  },
  dashboard: {
    icon: BarChart,
    title: 'No Activity Yet',
    description: 'Start by reviewing emails in your inbox to track your progress.',
    actionLabel: 'Go to Inbox',
  },
  students: {
    icon: Users,
    title: 'No Students Enrolled',
    description: 'Students will appear here once they sign up for the training program.',
    actionLabel: null,
  },
  actions: {
    icon: ShieldCheck,
    title: 'No Actions Recorded',
    description: 'Your email interactions will be tracked here as you progress through training.',
    actionLabel: 'Start Training',
  },
};

export const EmptyState = ({ type, onAction }: EmptyStateProps) => {
  const { icon: Icon, title, description, actionLabel } = configs[type];

  return (
    <Card className="p-12 text-center">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-6">
        <Icon className="w-8 h-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground mb-6 max-w-sm mx-auto">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="outline">
          {actionLabel}
        </Button>
      )}
    </Card>
  );
};
