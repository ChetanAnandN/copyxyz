import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LogOut, Shield, Users, Mail, AlertTriangle, TrendingUp } from 'lucide-react';

const InstructorDashboard = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const userType = localStorage.getItem('userType');
    if (userType !== 'instructor') {
      navigate('/');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('userType');
    localStorage.removeItem('userEmail');
    navigate('/');
  };

  // Mock data for demo
  const stats = {
    totalStudents: 45,
    emailsSent: 270,
    avgScore: 68,
    clickThroughRate: 32,
    topPerformers: [
      { name: 'Student A', score: 95, risk: 'low' },
      { name: 'Student B', score: 88, risk: 'low' },
      { name: 'Student C', score: 82, risk: 'medium' },
    ],
    mostClickedTemplates: [
      { name: 'Urgent Account Verification', clicks: 18 },
      { name: 'Scholarship Award', clicks: 15 },
      { name: 'Library Fine Notice', clicks: 12 },
    ],
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-6 h-6 text-primary" />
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
            <Card>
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

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Mail className="w-4 h-4 text-primary" />
                  Emails Sent
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{stats.emailsSent}</div>
                <p className="text-xs text-muted-foreground mt-1">Total simulations</p>
              </CardContent>
            </Card>

            <Card>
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

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-destructive" />
                  Click Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-destructive">
                  {stats.clickThroughRate}%
                </div>
                <p className="text-xs text-muted-foreground mt-1">Fell for phishing</p>
              </CardContent>
            </Card>
          </div>

          {/* Two Column Layout */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Top Performers */}
            <Card>
              <CardHeader>
                <CardTitle>🏆 Top Performers</CardTitle>
                <CardDescription>Students with highest awareness scores</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stats.topPerformers.map((student, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3 bg-muted rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-bold">
                          {idx + 1}
                        </div>
                        <span className="font-medium">{student.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold">{student.score}</span>
                        <Badge
                          variant={student.risk === 'low' ? 'default' : 'secondary'}
                        >
                          {student.risk}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Most Clicked Templates */}
            <Card>
              <CardHeader>
                <CardTitle>📊 Most Clicked Phishing Templates</CardTitle>
                <CardDescription>Templates with highest click-through rates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stats.mostClickedTemplates.map((template, idx) => (
                    <div key={idx} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{template.name}</span>
                        <Badge variant="destructive">{template.clicks} clicks</Badge>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-destructive rounded-full transition-all"
                          style={{
                            width: `${(template.clicks / stats.totalStudents) * 100}%`,
                          }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {Math.round((template.clicks / stats.totalStudents) * 100)}% of
                        students clicked
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Student List */}
          <Card>
            <CardHeader>
              <CardTitle>👥 All Students</CardTitle>
              <CardDescription>Individual student performance overview</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="mb-2">Detailed student data coming soon</p>
                <p className="text-sm">
                  This section will show individual student scores, actions, and progress
                  tracking
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Info Card */}
          <Card className="bg-primary/5 border-primary">
            <CardHeader>
              <CardTitle>📈 Platform Features</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">✓</span>
                  <span>
                    Track individual student progress and identify students who need additional
                    training
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">✓</span>
                  <span>
                    Analyze which phishing templates are most effective for training purposes
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">✓</span>
                  <span>
                    Generate detailed reports for institutional cybersecurity compliance
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary font-bold">✓</span>
                  <span>
                    Export data for further analysis and integration with LMS systems
                  </span>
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
