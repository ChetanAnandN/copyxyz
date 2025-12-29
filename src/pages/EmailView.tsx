import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { 
  ArrowLeft, ShieldAlert, ExternalLink, Flag, 
  AlertTriangle, CheckCircle, Info, Paperclip
} from 'lucide-react';
import { format } from 'date-fns';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { WarningBanner } from '@/components/WarningBanner';
import { CollapsibleSection } from '@/components/CollapsibleSection';
import { EmailViewSkeleton } from '@/components/LoadingSkeleton';
import { EmailLabel } from '@/components/EmailLabel';
import { PhishingExplanation } from '@/components/PhishingExplanation';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { SCORE_IMPACTS, updateUserScore } from '@/utils/scoring';

interface Email {
  id: string;
  sender: string;
  sender_email: string;
  subject: string;
  preview: string;
  body: string;
  is_phishing: boolean;
  phishing_indicators: string[] | null;
  phishing_link: string | null;
  suspicious_score: number;
  has_attachment: boolean | null;
  has_external_link: boolean | null;
  created_at: string;
}

const EmailView = () => {
  const { emailId } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  
  const [email, setEmail] = useState<Email | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasClickedLink, setHasClickedLink] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }
    
    if (emailId && user) {
      fetchEmail();
    }
  }, [emailId, user, authLoading]);

  const fetchEmail = async () => {
    try {
      const { data, error } = await supabase
        .from('emails')
        .select('*')
        .eq('id', emailId)
        .maybeSingle();
      
      if (error) throw error;
      
      if (!data) {
        navigate('/inbox');
        return;
      }
      
      setEmail(data);
      
      // Log "opened" action
      if (user) {
        await supabase.from('user_actions').insert({
          user_id: user.id,
          email_id: data.id,
          action: 'opened',
          score_impact: data.is_phishing ? SCORE_IMPACTS.opened_phishing : SCORE_IMPACTS.opened_safe,
        });
        
        // Update emails processed count
        const { data: scoreData } = await supabase
          .from('user_scores')
          .select('emails_processed')
          .eq('user_id', user.id)
          .maybeSingle();
        
        if (scoreData) {
          await supabase
            .from('user_scores')
            .update({ 
              emails_processed: (scoreData.emails_processed || 0) + 1,
              last_updated: new Date().toISOString()
            })
            .eq('user_id', user.id);
        }
      }
    } catch (error) {
      console.error('Error fetching email:', error);
      navigate('/inbox');
    } finally {
      setLoading(false);
    }
  };

  const handleClickLink = async () => {
    if (!email || !user) return;
    
    if (email.is_phishing) {
      // Log the click action
      await supabase.from('user_actions').insert({
        user_id: user.id,
        email_id: email.id,
        action: 'clicked_link',
        score_impact: SCORE_IMPACTS.clicked_link,
      });
      
      // Update user score properly
      await updateUserScore(supabase, user.id, SCORE_IMPACTS.clicked_link, 'clicked');
      
      toast({
        title: '⚠️ You clicked a phishing link!',
        description: 'This was a simulated attack. -50 points. Be more careful!',
        variant: 'destructive',
      });
      
      setHasClickedLink(true);
      
      // Navigate to fake login after a short delay so user sees the warning
      setTimeout(() => {
        navigate(`/fake-login?source=email${email.id.substring(0, 1)}`);
      }, 1500);
    }
  };

  const handleReportPhishing = async () => {
    if (!email || !user) return;
    
    const isCorrectReport = email.is_phishing;
    const scoreImpact = isCorrectReport ? SCORE_IMPACTS.reported_phishing : SCORE_IMPACTS.reported_safe;
    
    await supabase.from('user_actions').insert({
      user_id: user.id,
      email_id: email.id,
      action: 'reported',
      score_impact: scoreImpact,
    });
    
    // Update user score
    await updateUserScore(
      supabase, 
      user.id, 
      scoreImpact, 
      isCorrectReport ? 'reported' : null
    );
    
    toast({
      title: isCorrectReport ? '✅ Correct!' : '⚠️ False Report',
      description: isCorrectReport
        ? 'Good catch! You correctly identified a phishing email. +40 points'
        : 'This was a legitimate email. Be more careful. -10 points',
      variant: isCorrectReport ? 'default' : 'destructive',
    });
    
    setTimeout(() => navigate('/inbox'), 2000);
  };

  const getEmailLabel = (): 'safe' | 'phishing' | 'suspicious' => {
    if (!email) return 'safe';
    if (email.suspicious_score >= 80) return 'phishing';
    if (email.suspicious_score >= 40) return 'suspicious';
    return 'safe';
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card sticky top-0 z-10">
          <div className="container mx-auto px-4 py-4">
            <Button variant="ghost" onClick={() => navigate('/inbox')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Inbox
            </Button>
          </div>
        </header>
        <div className="container mx-auto px-4 py-6 max-w-4xl">
          <EmailViewSkeleton />
        </div>
      </div>
    );
  }

  if (!email) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => navigate('/inbox')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Inbox
            </Button>
            <Button
              onClick={handleReportPhishing}
              className="bg-destructive hover:bg-destructive/90"
            >
              <Flag className="w-4 h-4 mr-2" />
              Report Phishing
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Warning Banner for Phishing */}
          {email.is_phishing && (
            <WarningBanner
              type="danger"
              title="⚠️ This email contains phishing indicators"
              description="Be cautious! This email shows signs of being a phishing attempt. Review the indicators below before taking any action."
            />
          )}

          {/* Email Header Card */}
          <Card className="p-6 shadow-lg">
            <div className="flex items-start justify-between mb-4 flex-wrap gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-3 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-bold">{email.subject}</h1>
                  <EmailLabel type={getEmailLabel()} />
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold">From:</span>
                    <span>{email.sender}</span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="text-muted-foreground cursor-help underline decoration-dotted">
                          &lt;{email.sender_email}&gt;
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="text-xs">
                          {email.is_phishing 
                            ? '⚠️ Check for misspellings or suspicious domains'
                            : '✓ This appears to be a legitimate email address'}
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <p>
                    <span className="font-semibold">Date:</span>{' '}
                    {format(new Date(email.created_at), 'MMMM d, yyyy h:mm a')}
                  </p>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    {email.has_attachment && (
                      <span className="flex items-center gap-1 text-xs">
                        <Paperclip className="w-3 h-3" />
                        Attachment
                      </span>
                    )}
                    {email.has_external_link && (
                      <span className="flex items-center gap-1 text-xs">
                        <ExternalLink className="w-3 h-3" />
                        External Links
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Why This Email May Be Dangerous */}
            {email.is_phishing && email.phishing_indicators && (
              <CollapsibleSection
                title="Why this email may be dangerous"
                icon={<ShieldAlert className="w-4 h-4 text-destructive" />}
                defaultOpen={true}
                variant="danger"
              >
                <ul className="space-y-2 text-sm">
                  {email.phishing_indicators.map((indicator, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                      <span>{indicator}</span>
                    </li>
                  ))}
                </ul>
              </CollapsibleSection>
            )}

            {/* Email Body */}
            <div className="mt-6 pt-6 border-t">
              <div
                className="prose prose-sm max-w-none dark:prose-invert"
                dangerouslySetInnerHTML={{ __html: email.body }}
              />
            </div>

            {/* Phishing Link Button (if present) */}
            {email.phishing_link && !hasClickedLink && (
              <div className="mt-6 p-4 bg-muted/50 rounded-lg border border-dashed border-muted-foreground/30">
                <div className="flex items-start gap-3 mb-3">
                  <Info className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                  <p className="text-sm text-muted-foreground">
                    This email contains a suspicious link. What will you do?
                  </p>
                </div>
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

          {/* Phishing Explanation (shown after clicking link or for phishing emails) */}
          {hasClickedLink && email.is_phishing && (
            <PhishingExplanation
              indicators={email.phishing_indicators || []}
              senderEmail={email.sender_email}
              isPhishing={true}
              showAfterClick={true}
            />
          )}

          {/* Educational Tips */}
          <Card className="p-6 bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-primary" />
              Security Best Practices
            </h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-primary">•</span>
                Before clicking any link, hover over it to check the actual URL destination.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary">•</span>
                Verify the sender's email address for misspellings or suspicious domains.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary">•</span>
                Be skeptical of urgent requests or threats about account suspension.
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary">•</span>
                When in doubt, contact the organization directly through official channels.
              </li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EmailView;
