import { Card } from '@/components/ui/card';
import { Lightbulb } from 'lucide-react';

const tips = [
  "Always verify the sender's email address before clicking any links.",
  "Hover over links to preview the actual URL destination.",
  "Be skeptical of emails creating urgency or threatening consequences.",
  "Never provide credentials or personal information via email links.",
  "When in doubt, contact the organization directly through official channels.",
  "Check for misspellings in domain names - phishers often use similar-looking domains.",
  "Legitimate organizations rarely ask for sensitive information via email.",
  "Look for generic greetings like 'Dear Customer' instead of your actual name.",
];

export const SecurityTip = () => {
  const randomTip = tips[Math.floor(Math.random() * tips.length)];
  
  return (
    <Card className="p-4 bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg bg-primary/10 flex-shrink-0">
          <Lightbulb className="w-4 h-4 text-primary" />
        </div>
        <div>
          <p className="font-semibold text-sm text-primary mb-1">Security Tip</p>
          <p className="text-sm text-muted-foreground">{randomTip}</p>
        </div>
      </div>
    </Card>
  );
};
