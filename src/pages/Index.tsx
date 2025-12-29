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
  TrendingUp,
  Lock,
  AlertTriangle,
} from 'lucide-react';

const Index = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userType = localStorage.getItem('userType');

    if (isLoggedIn === 'true') {
      if (userType === 'student') navigate('/inbox');
      if (userType === 'instructor') navigate('/instructor-dashboard');
    }
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/10">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-12">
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

          <p className="text-lg max-w-2xl mx-auto mb-8">
            Learn to detect phishing attacks through realistic simulations and
            improve your cybersecurity awareness with real-time feedback.
          </p>

          <Button size="lg" className="px-8 text-lg" onClick={() => navigate('/login')}>
            Get Started
          </Button>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="border-2 hover:shadow-lg transition">
            <CardHeader>
              <Mail className="w-12 h-12 text-primary mb-4" />
              <CardTitle>Realistic Email Simulation</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Practice identifying phishing emails that mimic real-world attacks.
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
                Track your cyber awareness score based on your decisions.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition">
            <CardHeader>
              <TrendingUp className="w-12 h-12 text-yellow-500 mb-4" />
              <CardTitle>Instructor Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Instructors can monitor performance and identify learning gaps.
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* How it Works */}
        <Card className="max-w-4xl mx-auto mb-12">
          <CardHeader>
            <CardTitle className="text-center text-2xl">
              How It Works
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-6 text-center">
              {[
                ['Login', 'Access your secure dashboard'],
                ['Review Emails', 'Analyze simulated messages'],
                ['Take Action', 'Click, report or ignore'],
                ['Improve', 'Learn and boost awareness'],
              ].map(([title, desc], i) => (
                <div key={i}>
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                    {i + 1}
                  </div>
                  <h3 className="font-semibold mb-1">{title}</h3>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Warning Section */}
        <Card className="max-w-4xl mx-auto bg-warning/10 border-warning">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-warning">
              <AlertTriangle className="w-6 h-6" />
              Common Phishing Indicators
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="grid md:grid-cols-2 gap-3 text-sm">
              <li>⚠️ Urgent or threatening language</li>
              <li>⚠️ Fake or misspelled domains</li>
              <li>⚠️ Requests for credentials</li>
              <li>⚠️ Unexpected attachments</li>
              <li>⚠️ Generic greetings</li>
              <li>⚠️ Mismatched links</li>
            </ul>
          </CardContent>
        </Card>

        {/* CTA */}
        <div className="text-center mt-12">
          <Card className="max-w-2xl mx-auto bg-primary/5 border-primary">
            <CardHeader>
              <CardTitle className="text-2xl">Ready to Test Your Skills?</CardTitle>
              <CardDescription>
                Become a cyber-aware digital citizen today.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button size="lg" className="px-8" onClick={() => navigate('/login')}>
                <Lock className="w-5 h-5 mr-2" />
                Login to Platform
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Index;
