import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { DashboardSkeleton } from '@/components/LoadingSkeleton';
import { EmptyState } from '@/components/EmptyState';
import { SecurityTip } from '@/components/SecurityTip';
import {
  ArrowLeft,
  Shield,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Mail,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

interface UserScore {
  total_score: number;
  risk_level: string;
  emails_processed: number;
  phishing_clicked: number;
  phishing_reported: number;
}

interface UserAction {
  id: string;
  action: string;
  score_impact: number;
  timestamp: string;
  email_id: string;
}

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user, userRole, loading: authLoading } = useAuth();
  
  const [userScore, setUserScore] = useState<UserScore | null>(null);
  const [actions, setActions] = useState<UserAction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || userRole === 'instructor')) {
      navigate(userRole === 'instructor' ? '/instructor-dashboard' : '/auth');
      return;
    }
    
    if (user) {
      fetchData();
    }
  }, [user, userRole, authLoading, navigate]);

  const fetchData = async () => {
    if (!user) return;
    
    try {
      // Fetch user score
      const { data: scoreData } = await supabase
        .from('user_scores')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      
      // Fetch user actions
      const { data: actionsData } = await supabase
        .from('user_actions')
        .select('*')
        .eq('user_id', user.id)
        .order('timestamp', { ascending: false })
        .limit(10);
      
      // Calculate score from actions if no score exists
      if (!scoreData && actionsData) {
        const totalImpact = actionsData.reduce((sum, a) => sum + a.score_impact, 0);
        const calculatedScore = Math.max(0, Math.min(100, 50 + totalImpact));
        const clickedCount = actionsData.filter(a => a.action === 'clicked_link').length;
        const reportedCount = actionsData.filter(a => a.action === 'reported').length;
        
        setUserScore({
          total_score: calculatedScore,
          risk_level: calculatedScore < 40 ? 'high' : calculatedScore < 70 ? 'medium' : 'low',
          emails_processed: new Set(actionsData.map(a => a.email_id)).size,
          phishing_clicked: clickedCount,
          phishing_reported: reportedCount,
        });
      } else if (scoreData) {
        setUserScore(scoreData);
      } else {
        setUserScore({
          total_score: 50,
          risk_level: 'medium',
          emails_processed: 0,
          phishing_clicked: 0,
          phishing_reported: 0,
        });
      }
      
      setActions(actionsData || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low': return 'hsl(var(--success))';
      case 'medium': return 'hsl(var(--warning))';
      case 'high': return 'hsl(var(--destructive))';
      default: return 'hsl(var(--muted-foreground))';
    }
  };

  const getRiskBadgeVariant = (level: string): 'default' | 'secondary' | 'destructive' => {
    switch (level) {
      case 'low': return 'default';
      case 'medium': return 'secondary';
      case 'high': return 'destructive';
      default: return 'secondary';
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              <span className="font-semibold">PhishGuard Dashboard</span>
            </div>
          </div>
        </header>
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <DashboardSkeleton />
        </div>
      </div>
    );
  }

  if (!userScore) {
    return (
      <div className="min-h-screen bg-background">
        <EmptyState type="dashboard" onAction={() => navigate('/inbox')} />
      </div>
    );
  }

  const chartData = [
    { name: 'Clicked', value: userScore.phishing_clicked, color: 'hsl(var(--destructive))' },
    { name: 'Reported', value: userScore.phishing_reported, color: 'hsl(var(--success))' },
    { name: 'Safe Opens', value: Math.max(0, userScore.emails_processed - userScore.phishing_clicked - userScore.phishing_reported), color: 'hsl(var(--primary))' },
  ];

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
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => navigate('/history')}>
                <TrendingUp className="w-4 h-4 mr-2" />
                Score History
              </Button>
              <Shield className="w-5 h-5 text-primary" />
              <span className="font-semibold hidden sm:inline">PhishGuard Dashboard</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Page Title */}
          <div>
            <h1 className="text-3xl font-bold mb-2">My Cybersecurity Score</h1>
            <p className="text-muted-foreground">
              Track your progress in identifying phishing attempts
            </p>
          </div>

          {/* Score Overview */}
          <div className="grid md:grid-cols-3 gap-6">
            {/* Main Score Card */}
            <Card className="md:col-span-2 shadow-lg overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-primary" />
                    <span>Awareness Score</span>
                  </div>
                  <Badge variant={getRiskBadgeVariant(userScore.risk_level)} className="text-sm px-3 py-1">
                    {userScore.risk_level.toUpperCase()} RISK
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="text-center py-4">
                    <div 
                      className="text-7xl font-bold mb-2"
                      style={{ color: getRiskColor(userScore.risk_level) }}
                    >
                      {userScore.total_score}
                    </div>
                    <div className="text-xl text-muted-foreground">out of 100</div>
                  </div>
                  <Progress 
                    value={userScore.total_score} 
                    className="h-4" 
                  />
                  <p className="text-center text-sm" style={{ color: getRiskColor(userScore.risk_level) }}>
                    {userScore.total_score >= 80
                      ? 'Excellent! You demonstrate strong phishing awareness.'
                      : userScore.total_score >= 60
                      ? "Good job! You're identifying most phishing attempts."
                      : userScore.total_score >= 40
                      ? "Be careful! You're falling for some phishing attempts."
                      : 'High risk! Improve your phishing detection skills.'}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Risk Level Card */}
            <Card
              className="shadow-lg border-2 transition-colors"
              style={{ borderColor: getRiskColor(userScore.risk_level) + '40' }}
            >
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5" style={{ color: getRiskColor(userScore.risk_level) }} />
                  Risk Assessment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-4">
                  <div
                    className="text-4xl font-bold mb-4 uppercase"
                    style={{ color: getRiskColor(userScore.risk_level) }}
                  >
                    {userScore.risk_level}
                  </div>
                  <div 
                    className="w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-4"
                    style={{ backgroundColor: getRiskColor(userScore.risk_level) + '20' }}
                  >
                    <Shield 
                      className="w-12 h-12" 
                      style={{ color: getRiskColor(userScore.risk_level) }}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {userScore.risk_level === 'high'
                      ? 'Review phishing indicators and be more cautious'
                      : userScore.risk_level === 'medium'
                      ? "You're doing okay but there's room to improve"
                      : 'Great job! Keep up the vigilance'}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Statistics Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="transition-all hover:shadow-md hover:border-primary/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Mail className="w-4 h-4 text-primary" />
                  Emails Reviewed
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{userScore.emails_processed}</div>
              </CardContent>
            </Card>

            <Card className="transition-all hover:shadow-md hover:border-destructive/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-destructive" />
                  Phishing Clicked
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-destructive">
                  {userScore.phishing_clicked}
                </div>
              </CardContent>
            </Card>

            <Card className="transition-all hover:shadow-md hover:border-success/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-success" />
                  Correctly Reported
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-success">
                  {userScore.phishing_reported}
                </div>
              </CardContent>
            </Card>

            <Card className="transition-all hover:shadow-md hover:border-primary/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" />
                  Accuracy Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {userScore.emails_processed > 0
                    ? Math.round(
                        ((userScore.emails_processed - userScore.phishing_clicked) /
                          userScore.emails_processed) *
                          100
                      )
                    : 100}
                  %
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Activity Chart */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Activity Breakdown
                </CardTitle>
                <CardDescription>Your email interaction summary</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Recent Activity
                </CardTitle>
                <CardDescription>Your latest actions</CardDescription>
              </CardHeader>
              <CardContent>
                {actions.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    No activity yet. Start reviewing emails!
                  </p>
                ) : (
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {actions.slice(0, 5).map((action) => (
                      <div
                        key={action.id}
                        className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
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
                          {(action.action === 'opened' || action.action === 'deleted') && (
                            <Mail className="w-5 h-5 text-muted-foreground" />
                          )}
                          <div>
                            <p className="font-medium capitalize text-sm">
                              {action.action.replace('_', ' ')}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(action.timestamp).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant={action.score_impact > 0 ? 'default' : action.score_impact < 0 ? 'destructive' : 'secondary'}
                        >
                          {action.score_impact > 0 ? '+' : ''}
                          {action.score_impact}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Security Tip */}
          <SecurityTip />

          {/* Tips Card */}
          <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-primary" />
                Tips to Improve Your Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid sm:grid-cols-2 gap-3 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">•</span>
                  <span>Check sender email addresses for misspellings</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">•</span>
                  <span>Hover over links to preview URLs before clicking</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">•</span>
                  <span>Be skeptical of urgent or threatening language</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">•</span>
                  <span>Report suspicious emails instead of interacting</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">•</span>
                  <span>Never provide credentials via email links</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">•</span>
                  <span>Contact organizations directly when unsure</span>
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
