import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { UserScore, UserAction } from '@/types/email';
import { calculateScore, getRiskMessage, getRiskColor } from '@/utils/scoring';
import {
  ArrowLeft,
  Shield,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Mail,
  Target,
} from 'lucide-react';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [userScore, setUserScore] = useState<UserScore | null>(null);

  useEffect(() => {
    const userType = localStorage.getItem('userType');
    if (userType !== 'student') {
      navigate('/');
      return;
    }

    // Load user actions and calculate score
    const actions: UserAction[] = JSON.parse(localStorage.getItem('userActions') || '[]');
    const score = calculateScore(actions);
    setUserScore(score);
  }, [navigate]);

  if (!userScore) {
    return <div>Loading...</div>;
  }

  const getRiskBadge = () => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
      low: 'default',
      medium: 'secondary',
      high: 'destructive',
    };

    return (
      <Badge variant={variants[userScore.riskLevel]} className="text-lg px-4 py-1">
        {userScore.riskLevel.toUpperCase()} RISK
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => navigate('/inbox')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Inbox
            </Button>
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              <span className="font-semibold">PhishGuard Dashboard</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Page Title */}
          <div>
            <h1 className="text-3xl font-bold mb-2">My Cybersecurity Awareness Score</h1>
            <p className="text-muted-foreground">
              Track your progress in identifying phishing attempts
            </p>
          </div>

          {/* Score Overview */}
          <div className="grid md:grid-cols-3 gap-6">
            {/* Main Score Card */}
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Overall Awareness Score</span>
                  {getRiskBadge()}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center py-6">
                    <div className="text-6xl font-bold mb-2">{userScore.totalScore}</div>
                    <div className="text-xl text-muted-foreground">out of 100</div>
                  </div>
                  <Progress value={userScore.totalScore} className="h-4" />
                  <p className="text-center text-sm" style={{ color: getRiskColor(userScore.riskLevel) }}>
                    {getRiskMessage(userScore.totalScore)}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Risk Level Card */}
            <Card
              className="border-2"
              style={{ borderColor: getRiskColor(userScore.riskLevel) }}
            >
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Risk Level
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-6">
                  <div
                    className="text-4xl font-bold mb-2 uppercase"
                    style={{ color: getRiskColor(userScore.riskLevel) }}
                  >
                    {userScore.riskLevel}
                  </div>
                  {userScore.riskLevel === 'high' && (
                    <p className="text-sm text-muted-foreground mt-4">
                      You need to review phishing indicators and be more cautious
                    </p>
                  )}
                  {userScore.riskLevel === 'medium' && (
                    <p className="text-sm text-muted-foreground mt-4">
                      You're doing okay but there's room for improvement
                    </p>
                  )}
                  {userScore.riskLevel === 'low' && (
                    <p className="text-sm text-muted-foreground mt-4">
                      Great job! Keep up the vigilance
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Statistics */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Mail className="w-4 h-4 text-primary" />
                  Emails Processed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userScore.emailsProcessed}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-destructive" />
                  Phishing Clicked
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-destructive">
                  {userScore.phishingClicked}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-success" />
                  Phishing Reported
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-success">
                  {userScore.phishingReported}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" />
                  Accuracy Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {userScore.emailsProcessed > 0
                    ? Math.round(
                        ((userScore.emailsProcessed - userScore.phishingClicked) /
                          userScore.emailsProcessed) *
                          100
                      )
                    : 100}
                  %
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Recent Activity
              </CardTitle>
              <CardDescription>Your last 5 actions</CardDescription>
            </CardHeader>
            <CardContent>
              {userScore.actionsHistory.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No activity yet. Start by checking emails in your inbox!
                </p>
              ) : (
                <div className="space-y-3">
                  {userScore.actionsHistory
                    .slice(-5)
                    .reverse()
                    .map((action, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 bg-muted rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          {action.action === 'reported' && (
                            <CheckCircle className="w-5 h-5 text-success" />
                          )}
                          {action.action === 'clicked_link' && (
                            <AlertTriangle className="w-5 h-5 text-destructive" />
                          )}
                          {action.action === 'typed_credentials' && (
                            <AlertTriangle className="w-5 h-5 text-warning" />
                          )}
                          {action.action === 'opened' && (
                            <Mail className="w-5 h-5 text-muted-foreground" />
                          )}
                          {action.action === 'deleted' && (
                            <Mail className="w-5 h-5 text-muted-foreground" />
                          )}
                          <div>
                            <p className="font-medium capitalize">
                              {action.action.replace('_', ' ')}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(action.timestamp).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant={action.scoreImpact > 0 ? 'default' : 'destructive'}
                        >
                          {action.scoreImpact > 0 ? '+' : ''}
                          {action.scoreImpact}
                        </Badge>
                      </div>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tips Card */}
          <Card className="bg-primary/5 border-primary">
            <CardHeader>
              <CardTitle>💡 Tips to Improve Your Score</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">•</span>
                  <span>
                    Always check the sender's email address for misspellings or suspicious domains
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">•</span>
                  <span>Hover over links to preview the actual URL before clicking</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">•</span>
                  <span>Be skeptical of urgent or threatening language in emails</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">•</span>
                  <span>Report suspicious emails instead of interacting with them</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">•</span>
                  <span>Never provide credentials or personal information via email links</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
