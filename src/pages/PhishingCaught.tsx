import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ShieldAlert, AlertTriangle, CheckCircle, ArrowRight } from 'lucide-react';

const PhishingCaught = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-destructive/20 via-background to-destructive/10 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl space-y-6">
        {/* Main Alert Card */}
        <Card className="p-8 text-center bg-destructive/10 border-destructive">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-destructive rounded-full mb-6">
            <ShieldAlert className="w-10 h-10 text-destructive-foreground" />
          </div>
          <h1 className="text-3xl font-bold mb-4 text-destructive">
            🎣 You've Been Caught by a Phishing Attack!
          </h1>
          <p className="text-lg mb-6">
            This was a simulated phishing attempt. In a real scenario, your credentials would have
            been compromised.
          </p>
          <div className="inline-flex items-center gap-2 bg-destructive text-destructive-foreground px-6 py-3 rounded-lg font-semibold">
            <AlertTriangle className="w-5 h-5" />
            Score Impact: -70 Points
          </div>
        </Card>

        {/* What Went Wrong */}
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-destructive" />
            What Went Wrong?
          </h2>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-destructive font-bold mt-0.5">❌</span>
              <span>
                <strong>Clicked a suspicious link</strong> from an unverified email without
                checking the URL
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-destructive font-bold mt-0.5">❌</span>
              <span>
                <strong>Entered credentials</strong> on a fake login page that mimicked the real
                portal
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-destructive font-bold mt-0.5">❌</span>
              <span>
                <strong>Ignored warning signs</strong> such as urgency tactics and suspicious sender
                domains
              </span>
            </li>
          </ul>
        </Card>

        {/* What You Should Have Done */}
        <Card className="p-6 bg-success/10 border-success">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-success">
            <CheckCircle className="w-6 h-6" />
            What You Should Have Done
          </h2>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-success font-bold mt-0.5">✓</span>
              <span>
                <strong>Hover over links</strong> before clicking to verify the actual destination
                URL
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-success font-bold mt-0.5">✓</span>
              <span>
                <strong>Check the sender's email</strong> for misspellings or suspicious domains
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-success font-bold mt-0.5">✓</span>
              <span>
                <strong>Report the email</strong> as phishing instead of interacting with it
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-success font-bold mt-0.5">✓</span>
              <span>
                <strong>Contact IT directly</strong> through official channels if you're unsure
                about an email
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-success font-bold mt-0.5">✓</span>
              <span>
                <strong>Never enter credentials</strong> after clicking a link from an email
              </span>
            </li>
          </ul>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button onClick={() => navigate('/student-dashboard')} className="flex-1" size="lg">
            View My Dashboard
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
          <Button
            onClick={() => navigate('/inbox')}
            variant="outline"
            className="flex-1"
            size="lg"
          >
            Back to Inbox
          </Button>
        </div>

        {/* Learning Resources */}
        <Card className="p-6 bg-primary/5 border-primary">
          <h3 className="font-semibold mb-3">📚 Learn More</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Phishing is one of the most common cyber threats. Understanding how to identify and
            avoid these attacks is crucial for your digital safety.
          </p>
          <Button variant="link" className="p-0 h-auto text-primary">
            Read our complete phishing awareness guide →
          </Button>
        </Card>
      </div>
    </div>
  );
};

export default PhishingCaught;
