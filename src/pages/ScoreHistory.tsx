import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { DashboardSkeleton } from '@/components/LoadingSkeleton';
import {
  ArrowLeft,
  Shield,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Mail,
  Clock,
  Minus,
  History,
} from 'lucide-react';
import { format } from 'date-fns';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';

interface ActionWithEmail {
  id: string;
  action: string;
  score_impact: number;
  timestamp: string;
  email_id: string;
  email?: {
    subject: string;
    sender: string;
    is_phishing: boolean;
  };
}

const ScoreHistory = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [actions, setActions] = useState<ActionWithEmail[]>([]);
  const [loading, setLoading] = useState(true);
  const [scoreTimeline, setScoreTimeline] = useState<{ time: string; score: number }[]>([]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }

    if (user) {
      fetchHistory();
    }
  }, [user, authLoading, navigate]);

  const fetchHistory = async () => {
    if (!user) return;

    try {
      // Fetch all user actions with email details
      const { data: actionsData, error } = await supabase
        .from('user_actions')
        .select('*')
        .eq('user_id', user.id)
        .order('timestamp', { ascending: true });

      if (error) throw error;

      // Fetch email details for each action
      const actionsWithEmails: ActionWithEmail[] = [];
      for (const action of actionsData || []) {
        const { data: emailData } = await supabase
          .from('emails')
          .select('subject, sender, is_phishing')
          .eq('id', action.email_id)
          .maybeSingle();
        
        actionsWithEmails.push({
          ...action,
          email: emailData || undefined,
        });
      }

      setActions(actionsWithEmails.reverse()); // Most recent first for the list

      // Calculate score timeline
      let runningScore = 50; // Starting score
      const timeline = actionsData?.map((action, index) => {
        runningScore = Math.max(0, Math.min(100, runningScore + action.score_impact));
        return {
          time: format(new Date(action.timestamp), 'MMM d, HH:mm'),
          score: runningScore,
        };
      }) || [];

      setScoreTimeline(timeline);
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActionIcon = (action: string, impact: number) => {
    if (action === 'reported') return <CheckCircle className="w-5 h-5 text-success" />;
    if (action === 'clicked_link') return <AlertTriangle className="w-5 h-5 text-destructive" />;
    if (action === 'typed_credentials') return <AlertTriangle className="w-5 h-5 text-warning" />;
    if (action === 'deleted' && impact > 0) return <CheckCircle className="w-5 h-5 text-success" />;
    return <Mail className="w-5 h-5 text-muted-foreground" />;
  };

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'clicked_link': return 'Clicked Phishing Link';
      case 'typed_credentials': return 'Entered Credentials';
      case 'reported': return 'Reported as Phishing';
      case 'deleted': return 'Deleted Email';
      case 'opened': return 'Opened Email';
      default: return action.replace('_', ' ');
    }
  };

  const getImpactColor = (impact: number) => {
    if (impact > 0) return 'text-success';
    if (impact < 0) return 'text-destructive';
    return 'text-muted-foreground';
  };

  const getImpactIcon = (impact: number) => {
    if (impact > 0) return <TrendingUp className="w-4 h-4" />;
    if (impact < 0) return <TrendingDown className="w-4 h-4" />;
    return <Minus className="w-4 h-4" />;
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              <span className="font-semibold">Score History</span>
            </div>
          </div>
        </header>
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <DashboardSkeleton />
        </div>
      </div>
    );
  }

  const currentScore = scoreTimeline.length > 0 
    ? scoreTimeline[scoreTimeline.length - 1].score 
    : 50;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => navigate('/student-dashboard')}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-primary" />
              <span className="font-semibold">Score History</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Page Title */}
          <div>
            <h1 className="text-3xl font-bold mb-2">Score Progress</h1>
            <p className="text-muted-foreground">
              Track how your awareness score has changed over time
            </p>
          </div>

          {/* Score Timeline Chart */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Score Evolution
              </CardTitle>
            </CardHeader>
            <CardContent>
              {scoreTimeline.length > 0 ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={scoreTimeline}>
                      <XAxis 
                        dataKey="time" 
                        tick={{ fontSize: 12 }} 
                        angle={-45} 
                        textAnchor="end" 
                        height={60}
                      />
                      <YAxis domain={[0, 100]} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))', 
                          border: '1px solid hsl(var(--border))' 
                        }}
                      />
                      <ReferenceLine y={70} stroke="hsl(var(--success))" strokeDasharray="3 3" />
                      <ReferenceLine y={40} stroke="hsl(var(--destructive))" strokeDasharray="3 3" />
                      <Line 
                        type="monotone" 
                        dataKey="score" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={3}
                        dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-72 flex items-center justify-center text-muted-foreground">
                  <p>No activity yet. Start reviewing emails to see your progress!</p>
                </div>
              )}
              <div className="flex justify-center gap-6 mt-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-0.5 bg-success" />
                  <span className="text-muted-foreground">Safe Zone (70+)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-0.5 bg-destructive" />
                  <span className="text-muted-foreground">Danger Zone (40-)</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Current Score Summary */}
          <div className="grid sm:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-4xl font-bold text-primary mb-2">{currentScore}</div>
                  <p className="text-sm text-muted-foreground">Current Score</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-4xl font-bold text-success mb-2">
                    +{actions.filter(a => a.score_impact > 0).reduce((sum, a) => sum + a.score_impact, 0)}
                  </div>
                  <p className="text-sm text-muted-foreground">Points Gained</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-4xl font-bold text-destructive mb-2">
                    {actions.filter(a => a.score_impact < 0).reduce((sum, a) => sum + a.score_impact, 0)}
                  </div>
                  <p className="text-sm text-muted-foreground">Points Lost</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Activity History Table */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                Complete Activity Log
              </CardTitle>
            </CardHeader>
            <CardContent>
              {actions.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Mail className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No activity recorded yet.</p>
                  <Button 
                    variant="outline" 
                    className="mt-4"
                    onClick={() => navigate('/inbox')}
                  >
                    Start Reviewing Emails
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {actions.map((action) => (
                    <div
                      key={action.id}
                      className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
                    >
                      <div className="flex-shrink-0">
                        {getActionIcon(action.action, action.score_impact)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-medium">{getActionLabel(action.action)}</span>
                          {action.email?.is_phishing && (
                            <Badge variant="destructive" className="text-xs">Phishing</Badge>
                          )}
                        </div>
                        {action.email && (
                          <p className="text-sm text-muted-foreground truncate">
                            {action.email.sender}: {action.email.subject}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          {format(new Date(action.timestamp), 'MMM d, yyyy • h:mm a')}
                        </p>
                      </div>
                      <div className={`flex items-center gap-1 font-semibold ${getImpactColor(action.score_impact)}`}>
                        {getImpactIcon(action.score_impact)}
                        <span>
                          {action.score_impact > 0 ? '+' : ''}{action.score_impact}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ScoreHistory;
