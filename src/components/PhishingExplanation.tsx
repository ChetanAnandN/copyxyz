import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  AlertTriangle, 
  ShieldAlert, 
  Link2, 
  Clock, 
  User, 
  Brain,
  CheckCircle,
  XCircle,
} from 'lucide-react';

interface PhishingExplanationProps {
  indicators: string[];
  senderEmail: string;
  isPhishing: boolean;
  showAfterClick?: boolean;
}

export const PhishingExplanation = ({ 
  indicators, 
  senderEmail, 
  isPhishing,
  showAfterClick = false 
}: PhishingExplanationProps) => {
  const explanations = [
    {
      icon: <User className="w-5 h-5 text-destructive" />,
      title: "Fake Sender Domain",
      description: `The sender "${senderEmail}" may look legitimate but contains subtle changes from real domains.`,
      tip: "Always verify sender addresses match the official domain exactly.",
    },
    {
      icon: <Clock className="w-5 h-5 text-warning" />,
      title: "Urgency Language",
      description: "Phishing emails often create panic with threats like account suspension or missed deadlines.",
      tip: "Legitimate organizations rarely threaten immediate action via email.",
    },
    {
      icon: <Link2 className="w-5 h-5 text-destructive" />,
      title: "Suspicious Links",
      description: "Links in phishing emails lead to fake websites designed to steal your credentials.",
      tip: "Hover over links to preview URLs. Never enter credentials on unfamiliar sites.",
    },
    {
      icon: <Brain className="w-5 h-5 text-primary" />,
      title: "Psychological Manipulation",
      description: "Attackers use fear, greed, or curiosity to bypass your rational thinking.",
      tip: "Pause and think before acting on any email that triggers strong emotions.",
    },
  ];

  return (
    <Card className={`shadow-lg ${showAfterClick ? 'border-destructive bg-destructive/5' : 'border-warning/50'}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldAlert className={`w-5 h-5 ${showAfterClick ? 'text-destructive' : 'text-warning'}`} />
          {showAfterClick 
            ? "Why This Was Dangerous" 
            : "Phishing Indicators Detected"}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {showAfterClick && (
          <div className="p-4 bg-destructive/10 rounded-lg border border-destructive/20">
            <div className="flex items-start gap-3">
              <XCircle className="w-6 h-6 text-destructive flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-destructive mb-1">You Clicked a Phishing Link!</h4>
                <p className="text-sm text-muted-foreground">
                  In a real scenario, your credentials could have been stolen. 
                  Attackers would gain access to your accounts, personal data, and potentially your finances.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Specific Indicators */}
        {indicators && indicators.length > 0 && (
          <div>
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-warning" />
              Red Flags in This Email
            </h4>
            <ul className="space-y-2">
              {indicators.map((indicator, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm">
                  <Badge variant="destructive" className="mt-0.5 h-5 w-5 p-0 flex items-center justify-center flex-shrink-0">
                    {idx + 1}
                  </Badge>
                  <span>{indicator}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* General Explanations */}
        <div>
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Brain className="w-4 h-4 text-primary" />
            Common Phishing Tactics
          </h4>
          <div className="grid sm:grid-cols-2 gap-4">
            {explanations.map((exp, idx) => (
              <div key={idx} className="p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  {exp.icon}
                  <span className="font-medium text-sm">{exp.title}</span>
                </div>
                <p className="text-xs text-muted-foreground mb-2">{exp.description}</p>
                <div className="flex items-start gap-1.5 text-xs text-success">
                  <CheckCircle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                  <span>{exp.tip}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* What You Should Do */}
        <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
          <h4 className="font-semibold mb-2 flex items-center gap-2 text-primary">
            <CheckCircle className="w-4 h-4" />
            What You Should Do Instead
          </h4>
          <ul className="space-y-1.5 text-sm text-muted-foreground">
            <li>• Report suspicious emails using the "Report Phishing" button</li>
            <li>• Delete the email without clicking any links</li>
            <li>• Contact the organization directly through official channels if unsure</li>
            <li>• Never enter credentials on pages reached through email links</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};
