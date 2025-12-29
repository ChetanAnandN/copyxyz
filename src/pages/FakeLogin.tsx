import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { AlertTriangle, ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { SCORE_IMPACTS, updateUserScore } from '@/utils/scoring';
import { useToast } from '@/hooks/use-toast';

const FakeLogin = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [hasTyped, setHasTyped] = useState(false);
  const [showWarning, setShowWarning] = useState(false);

  const emailSource = searchParams.get('source');

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowWarning(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const logAction = async (action: string, scoreImpact: number) => {
    if (!user) return;
    
    // Get the email ID from the source parameter
    const emailIdMap: Record<string, string> = {
      'email1': '11111111-1111-1111-1111-111111111111',
      'email3': '33333333-3333-3333-3333-333333333333',
      'email5': '55555555-5555-5555-5555-555555555555',
    };
    
    const emailId = emailIdMap[emailSource || ''] || '11111111-1111-1111-1111-111111111111';
    
    try {
      await supabase.from('user_actions').insert({
        user_id: user.id,
        email_id: emailId,
        action,
        score_impact: scoreImpact,
      });
      
      // Update user score properly
      await updateUserScore(supabase, user.id, scoreImpact);
    } catch (error) {
      console.error('Error logging action:', error);
    }
  };

  const handleInputChange = (value: string, field: 'username' | 'password') => {
    if (field === 'username') setUsername(value);
    if (field === 'password') setPassword(value);

    if (!hasTyped && value.length > 0) {
      setHasTyped(true);
      logAction('typed_credentials', SCORE_IMPACTS.typed_credentials);
      
      toast({
        title: '⚠️ Credentials Entered!',
        description: 'You just typed on a fake login page. -20 points',
        variant: 'destructive',
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/phishing-caught');
  };

  const handleGoBack = () => {
    navigate('/inbox');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-primary/5 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Fake College Portal Login */}
        <Card className="p-8 shadow-xl">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl mx-auto mb-4 flex items-center justify-center">
              <span className="text-2xl text-white font-bold">CP</span>
            </div>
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
                className="h-11"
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
                className="h-11"
              />
            </div>
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded border-border" />
                <span>Remember me</span>
              </label>
              <a href="#" className="text-primary hover:underline">
                Forgot password?
              </a>
            </div>
            <Button type="submit" className="w-full h-11">
              Sign In
            </Button>
          </form>

          <div className="mt-6 text-center text-xs text-muted-foreground">
            <p>© 2025 College Name. All rights reserved.</p>
          </div>
        </Card>

        {/* Warning Message */}
        {showWarning && (
          <Card className="p-6 bg-destructive/10 border-destructive animate-in fade-in slide-in-from-bottom-4 shadow-lg">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-destructive/20">
                <ShieldAlert className="w-5 h-5 text-destructive" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-destructive mb-2">⚠️ This is a Phishing Simulation!</h3>
                <p className="text-sm mb-4">
                  This is a <strong>fake login page</strong>. You clicked a suspicious link from an email.
                  In a real scenario, your credentials would have been stolen.
                </p>
                {hasTyped && (
                  <p className="text-sm text-destructive font-medium mb-4">
                    ❌ You also typed credentials! In reality, attackers would now have your login info.
                  </p>
                )}
                <Button onClick={handleGoBack} variant="outline" size="sm" className="w-full">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Return to Safety
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Educational Info */}
        <Card className="p-6 bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold mb-2">🎓 Learning Point</h3>
              <p className="text-sm text-muted-foreground">
                Always verify the URL before entering credentials. Legitimate college portals use
                official domains (e.g., <strong>portal.college.edu</strong>). Phishing sites often use 
                similar-looking domains with slight variations like <strong>portal.college-edu.com</strong>.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default FakeLogin;
