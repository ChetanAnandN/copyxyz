import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { mockEmails } from '@/data/mockEmails';
import { Email, UserAction } from '@/types/email';
import { ArrowLeft, AlertTriangle, ShieldAlert, ExternalLink, Flag } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { SCORE_IMPACTS } from '@/utils/scoring';

const EmailView = () => {
  const { emailId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [email, setEmail] = useState<Email | null>(null);

  useEffect(() => {
    const found = mockEmails.find((e) => e.id === emailId);
    if (found) {
      setEmail(found);
      // Log "opened" action
      logAction({
        emailId: found.id,
        action: 'opened',
        timestamp: new Date(),
        scoreImpact: found.isPhishing ? SCORE_IMPACTS.opened_phishing : SCORE_IMPACTS.opened_safe,
      });
    } else {
      navigate('/inbox');
    }
  }, [emailId, navigate]);

  const logAction = (action: UserAction) => {
    const existingActions = JSON.parse(localStorage.getItem('userActions') || '[]');
    localStorage.setItem('userActions', JSON.stringify([...existingActions, action]));
  };

  const handleClickLink = () => {
    if (email?.isPhishing) {
      logAction({
        emailId: email.id,
        action: 'clicked_link',
        timestamp: new Date(),
        scoreImpact: SCORE_IMPACTS.clicked_link,
      });
      navigate(email.phishingLink || '/fake-login');
    }
  };

  const handleReportPhishing = () => {
    if (email) {
      const scoreImpact = email.isPhishing ? SCORE_IMPACTS.reported_phishing : -10;
      logAction({
        emailId: email.id,
        action: 'reported',
        timestamp: new Date(),
        scoreImpact,
      });
      
      toast({
        title: email.isPhishing ? '✅ Correct!' : '⚠️ False Report',
        description: email.isPhishing
          ? 'Good catch! You correctly identified a phishing email. +40 points'
          : 'This was a legitimate email. Be more careful. -10 points',
        variant: email.isPhishing ? 'default' : 'destructive',
      });
      
      setTimeout(() => navigate('/inbox'), 2000);
    }
  };

  if (!email) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => navigate('/inbox')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Inbox
            </Button>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={handleReportPhishing}
                className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
              >
                <Flag className="w-4 h-4 mr-2" />
                Report Phishing
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Email Header */}
          <Card className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h1 className="text-2xl font-bold">{email.subject}</h1>
                  {email.suspiciousScore >= 80 && (
                    <Badge variant="destructive">
                      <AlertTriangle className="w-3 h-3 mr-1" />
                      High Risk
                    </Badge>
                  )}
                </div>
                <div className="space-y-1 text-sm">
                  <p>
                    <span className="font-semibold">From:</span> {email.sender} &lt;
                    {email.senderEmail}&gt;
                  </p>
                  <p>
                    <span className="font-semibold">Date:</span>{' '}
                    {format(email.timestamp, 'MMMM d, yyyy h:mm a')}
                  </p>
                </div>
              </div>
            </div>

            {/* Phishing Indicators Warning */}
            {email.isPhishing && email.phishingIndicators && (
              <Card className="bg-destructive/10 border-destructive p-4 mb-4">
                <div className="flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="font-semibold text-destructive mb-2">
                      ⚠️ Suspicious Indicators Detected
                    </h3>
                    <ul className="space-y-1 text-sm">
                      {email.phishingIndicators.map((indicator, idx) => (
                        <li key={idx}>{indicator}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>
            )}

            {/* Email Body */}
            <div
              className="prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: email.body }}
            />

            {/* Phishing Link Button (if present) */}
            {email.phishingLink && (
              <div className="mt-6 p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground mb-3">
                  This email contains a suspicious link. What will you do?
                </p>
                <Button
                  onClick={handleClickLink}
                  variant="destructive"
                  className="w-full"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Click the link in this email
                </Button>
              </div>
            )}
          </Card>

          {/* Educational Tip */}
          <Card className="p-6 bg-primary/5 border-primary">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-primary" />
              💡 Security Tip
            </h3>
            <p className="text-sm text-muted-foreground">
              Before clicking any link in an email, hover over it to check if the URL matches the
              expected destination. Phishing emails often use misleading links that appear
              legitimate but redirect to fake websites designed to steal your credentials.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EmailView;
