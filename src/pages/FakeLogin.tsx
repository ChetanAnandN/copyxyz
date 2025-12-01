import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { AlertTriangle } from 'lucide-react';
import { UserAction } from '@/types/email';
import { SCORE_IMPACTS } from '@/utils/scoring';

const FakeLogin = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [hasTyped, setHasTyped] = useState(false);
  const [showWarning, setShowWarning] = useState(false);

  const emailSource = searchParams.get('source');

  useEffect(() => {
    // Show warning after 3 seconds
    const timer = setTimeout(() => {
      setShowWarning(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const logAction = (action: UserAction) => {
    const existingActions = JSON.parse(localStorage.getItem('userActions') || '[]');
    localStorage.setItem('userActions', JSON.stringify([...existingActions, action]));
  };

  const handleInputChange = (value: string, field: 'username' | 'password') => {
    if (field === 'username') setUsername(value);
    if (field === 'password') setPassword(value);

    if (!hasTyped && value.length > 0) {
      setHasTyped(true);
      // Log that user typed credentials
      logAction({
        emailId: emailSource || 'unknown',
        action: 'typed_credentials',
        timestamp: new Date(),
        scoreImpact: SCORE_IMPACTS.typed_credentials,
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Redirect to feedback page
    navigate('/phishing-caught');
  };

  const handleGoBack = () => {
    navigate('/inbox');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 to-background flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Fake College Portal Login */}
        <Card className="p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold mb-2">College Student Portal</h1>
            <p className="text-sm text-muted-foreground">Sign in to access your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Student ID / Email</Label>
              <Input
                id="username"
                type="text"
                placeholder="Enter your student ID"
                value={username}
                onChange={(e) => handleInputChange(e.target.value, 'username')}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => handleInputChange(e.target.value, 'password')}
              />
            </div>
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="rounded" />
                <span>Remember me</span>
              </label>
              <a href="#" className="text-primary hover:underline">
                Forgot password?
              </a>
            </div>
            <Button type="submit" className="w-full">
              Sign In
            </Button>
          </form>

          <div className="mt-6 text-center text-xs text-muted-foreground">
            <p>© 2025 College Name. All rights reserved.</p>
          </div>
        </Card>

        {/* Warning Message */}
        {showWarning && (
          <Card className="p-6 bg-destructive/10 border-destructive animate-in fade-in slide-in-from-bottom-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-destructive flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-destructive mb-2">⚠️ Warning!</h3>
                <p className="text-sm mb-4">
                  This is a <strong>fake login page</strong> used in this phishing simulation. You
                  clicked a suspicious link from an email. In a real scenario, entering your
                  credentials here would compromise your account.
                </p>
                <Button onClick={handleGoBack} variant="outline" size="sm" className="w-full">
                  Go Back to Inbox
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Educational Info */}
        <Card className="p-6 bg-primary/5 border-primary">
          <h3 className="font-semibold mb-2">🎓 Learning Point</h3>
          <p className="text-sm text-muted-foreground">
            Always verify the URL before entering credentials. Legitimate college portals use
            official domains (e.g., portal.college.edu). Phishing sites often use similar-looking
            domains with slight variations.
          </p>
        </Card>
      </div>
    </div>
  );
};

export default FakeLogin;
