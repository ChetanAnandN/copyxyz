import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Shield,
  Mail,
  Target,
  Lock,
  AlertTriangle,
  Moon,
  Sun,
} from 'lucide-react';
import { useTheme } from 'next-themes';

const Index = () => {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (isLoggedIn === 'true') {
      navigate('/inbox');
    }
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/10">

      {/* Dark Mode Toggle */}
      <div className="flex justify-end p-4">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? <Sun /> : <Moon />}
        </Button>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Hero */}
        <div className="max-w-5xl mx-auto text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-primary rounded-full mb-6">
            <Shield className="w-10 h-10 text-primary-foreground" />
          </div>

          <h1 className="text-5xl font-extrabold tracking-tight mb-4 bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            PhishGuard
          </h1>

          <p className="text-xl text-muted-foreground mb-6">
            Cybersecurity Awareness Training Platform
          </p>

          <Button size="lg" onClick={() => navigate('/login')}>
            Get Started
          </Button>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <Card className="border-2 hover:shadow-lg transition">
            <CardHeader>
              <Mail className="w-12 h-12 text-primary mb-4" />
              <CardTitle>Realistic Email Simulation</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Learn to identify phishing emails through real-world attack scenarios.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition">
            <CardHeader>
              <Target className="w-12 h-12 text-green-500 mb-4" />
              <CardTitle>Awareness Scoring</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Improve your cyber awareness score based on your actions.
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* Phishing Awareness */}
        <Card className="max-w-4xl mx-auto bg-warning/10 border-warning">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-warning">
              <AlertTriangle className="w-6 h-6" />
              Common Phishing Indicators
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="grid md:grid-cols-2 gap-3 text-sm">
              <li>⚠️ Urgent or threatening messages</li>
              <li>⚠️ Fake or misspelled domains</li>
              <li>⚠️ Requests for personal information</li>
              <li>⚠️ Unknown attachments</li>
              <li>⚠️ Grammar or spelling mistakes</li>
              <li>⚠️ Suspicious links</li>
            </ul>
          </CardContent>
        </Card>

        {/* CTA */}
        <div className="text-center mt-12">
          <Card className="max-w-2xl mx-auto bg-primary/5 border-primary">
            <CardHeader>
              <CardTitle className="text-2xl">
                Start Your Cyber Awareness Journey
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Button size="lg" onClick={() => navigate('/login')}>
                <Lock className="w-5 h-5 mr-2" />
                Login to Continue
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Index;
