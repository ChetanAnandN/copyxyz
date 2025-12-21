import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { DashboardSkeleton } from '@/components/LoadingSkeleton';
import { EmptyState } from '@/components/EmptyState';
import { SecurityTip } from '@/components/SecurityTip';
import { 
  LogOut, Shield, Users, Mail, AlertTriangle, 
  TrendingUp, CheckCircle, Target, BarChart3
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface StudentData {
  user_id: string;
  full_name: string | null;
  email: string | null;
  total_score: number;
  risk_level: string;
  phishing_clicked: number;
  phishing_reported: number;
}

interface EmailStats {
  subject: string;
  click_count: number;
}

const COLORS = ['hsl(var(--destructive))', 'hsl(var(--success))', 'hsl(var(--primary))'];

const InstructorDashboard = () => {
  const navigate = useNavigate();
  const { user, userRole, signOut, loading: authLoading } = useAuth();
  
  const [students, setStudents] = useState<StudentData[]>([]);
  const [emailStats, setEmailStats] = useState<EmailStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalStudents: 0,
    emailsSent: 0,
    avgScore: 0,
    clickThroughRate: 0,
    totalClicks: 0,
    totalReports: 0,
  });

  useEffect(() => {
    if (!authLoading && (!user || userRole !== 'instructor')) {
      navigate(userRole === 'student' ? '/inbox' : '/auth');
      return;
    }
    
    if (user && userRole === 'instructor') {
      fetchData();
    }
  }, [user, userRole, authLoading, navigate]);

  const fetchData = async () => {
    try {
      // Fetch all student scores with profiles
      const { data: scoresData } = await supabase
        .from('user_scores')
        .select(`
          user_id,
          total_score,
          risk_level,
          phishing_clicked,
          phishing_reported
        `);

      // Fetch profiles
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('user_id, full_name, email');

      // Fetch all actions to calculate email click stats
      const { data: actionsData } = await supabase
        .from('user_actions')
        .select('email_id, action')
        .eq('action', 'clicked_link');

      // Fetch emails for subject names
      const { data: emailsData } = await supabase
        .from('emails')
        .select('id, subject, is_phishing')
        .eq('is_phishing', true);

      // Combine student data
      const combinedStudents: StudentData[] = (scoresData || []).map(score => {
        const profile = profilesData?.find(p => p.user_id === score.user_id);
        return {
          ...score,
          full_name: profile?.full_name || 'Unknown',
          email: profile?.email || 'N/A',
        };
      });

      // Calculate email click statistics
      const clickCounts: Record<string, number> = {};
      actionsData?.forEach(action => {
        clickCounts[action.email_id] = (clickCounts[action.email_id] || 0) + 1;
      });

      const emailClickStats: EmailStats[] = (emailsData || [])
        .map(email => ({
          subject: email.subject.length > 30 ? email.subject.slice(0, 30) + '...' : email.subject,
          click_count: clickCounts[email.id] || 0,
        }))
        .sort((a, b) => b.click_count - a.click_count)
        .slice(0, 5);

      // Calculate overall stats
      const totalStudents = combinedStudents.length;
      const avgScore = totalStudents > 0 
        ? Math.round(combinedStudents.reduce((sum, s) => sum + s.total_score, 0) / totalStudents)
        : 0;
      const totalClicks = combinedStudents.reduce((sum, s) => sum + s.phishing_clicked, 0);
      const totalReports = combinedStudents.reduce((sum, s) => sum + s.phishing_reported, 0);
      const clickThroughRate = totalStudents > 0 && (totalClicks + totalReports) > 0
        ? Math.round((totalClicks / (totalClicks + totalReports)) * 100)
        : 0;

      setStudents(combinedStudents.sort((a, b) => b.total_score - a.total_score));
      setEmailStats(emailClickStats);
      setStats({
        totalStudents,
        emailsSent: emailsData?.length || 0,
        avgScore,
        clickThroughRate,
        totalClicks,
        totalReports,
      });
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const getRiskBadgeVariant = (level: string): 'default' | 'secondary' | 'destructive' => {
    switch (level) {
      case 'low': return 'default';
      case 'medium': return 'secondary';
      case 'high': return 'destructive';
      default: return 'secondary';
    }
  };

  const pieData = [
    { name: 'Clicked (Unsafe)', value: stats.totalClicks },
    { name: 'Reported (Safe)', value: stats.totalReports },
  ];

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-3">
              <Shield className="w-6 h-6 text-primary" />
              <div>
                <h1 className="text-xl font-bold">PhishGuard Instructor</h1>
                <p className="text-sm text-muted-foreground">Analytics Dashboard</p>
              </div>
            </div>
          </div>
        </header>
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          <DashboardSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-primary shadow-md">
                <Shield className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold">PhishGuard Instructor</h1>
                <p className="text-sm text-muted-foreground">Training Analytics Dashboard</p>
              </div>
            </div>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Overview Stats */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="transition-all hover:shadow-lg hover:border-primary/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary" />
                  Total Students
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.totalStudents}</div>
                <p className="text-xs text-muted-foreground mt-1">Active participants</p>
              </CardContent>
            </Card>

            <Card className="transition-all hover:shadow-lg hover:border-primary/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Mail className="w-4 h-4 text-primary" />
                  Phishing Templates
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.emailsSent}</div>
                <p className="text-xs text-muted-foreground mt-1">Active simulations</p>
              </CardContent>
            </Card>

            <Card className="transition-all hover:shadow-lg hover:border-success/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-success" />
                  Average Score
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-success">{stats.avgScore}%</div>
                <p className="text-xs text-muted-foreground mt-1">Class average</p>
              </CardContent>
            </Card>

            <Card className="transition-all hover:shadow-lg hover:border-destructive/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-destructive" />
                  Click-Through Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-destructive">{stats.clickThroughRate}%</div>
                <p className="text-xs text-muted-foreground mt-1">Fell for phishing</p>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Safe vs Unsafe Pie Chart */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  Safe vs Unsafe Behaviors
                </CardTitle>
                <CardDescription>Student response to phishing attempts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  {stats.totalClicks + stats.totalReports > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={5}
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {pieData.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                      No data available yet
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Most Clicked Templates */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  Most Clicked Phishing Templates
                </CardTitle>
                <CardDescription>Templates with highest click-through rates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  {emailStats.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={emailStats} layout="vertical">
                        <XAxis type="number" />
                        <YAxis dataKey="subject" type="category" width={150} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="click_count" fill="hsl(var(--destructive))" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                      No click data available yet
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Student List */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                All Students
              </CardTitle>
              <CardDescription>Individual student performance sorted by risk level</CardDescription>
            </CardHeader>
            <CardContent>
              {students.length === 0 ? (
                <EmptyState type="students" />
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead className="text-center">Score</TableHead>
                        <TableHead className="text-center">Risk Level</TableHead>
                        <TableHead className="text-center">Phishing Clicked</TableHead>
                        <TableHead className="text-center">Correctly Reported</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students.map((student) => (
                        <TableRow key={student.user_id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{student.full_name}</p>
                              <p className="text-xs text-muted-foreground">{student.email}</p>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="font-bold text-lg">{student.total_score}</span>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant={getRiskBadgeVariant(student.risk_level)}>
                              {student.risk_level.toUpperCase()}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className={student.phishing_clicked > 0 ? 'text-destructive font-semibold' : ''}>
                              {student.phishing_clicked}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className={student.phishing_reported > 0 ? 'text-success font-semibold' : ''}>
                              {student.phishing_reported}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Security Tip */}
          <SecurityTip />

          {/* Platform Info */}
          <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-primary" />
                Platform Features
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid sm:grid-cols-2 gap-3 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">✓</span>
                  <span>Track individual student progress and identify those needing additional training</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">✓</span>
                  <span>Analyze which phishing templates are most effective for training</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">✓</span>
                  <span>Generate detailed reports for institutional cybersecurity compliance</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">✓</span>
                  <span>Export data for further analysis and LMS integration</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default InstructorDashboard;
