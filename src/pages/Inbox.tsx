import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { mockEmails } from '@/data/mockEmails';
import { Email } from '@/types/email';
import { Search, Star, Trash2, AlertTriangle, Shield, LogOut, BarChart } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const Inbox = () => {
  const navigate = useNavigate();
  const [emails, setEmails] = useState<Email[]>(mockEmails);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);

  useEffect(() => {
    const userType = localStorage.getItem('userType');
    if (userType !== 'student') {
      navigate('/');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('userType');
    localStorage.removeItem('userEmail');
    navigate('/');
  };

  const filteredEmails = emails.filter(
    (email) =>
      email.sender.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleStar = (emailId: string) => {
    setEmails(
      emails.map((email) =>
        email.id === emailId ? { ...email, isStarred: !email.isStarred } : email
      )
    );
  };

  const deleteEmail = (emailId: string) => {
    setEmails(emails.filter((email) => email.id !== emailId));
  };

  const getSuspiciousBadge = (score: number) => {
    if (score >= 80) {
      return (
        <Badge variant="destructive" className="ml-2">
          <AlertTriangle className="w-3 h-3 mr-1" />
          High Risk
        </Badge>
      );
    }
    if (score >= 40) {
      return (
        <Badge variant="secondary" className="ml-2 bg-warning text-warning-foreground">
          <AlertTriangle className="w-3 h-3 mr-1" />
          Suspicious
        </Badge>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-primary" />
              <h1 className="text-xl font-bold">PhishGuard Training</h1>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/student-dashboard')}
              >
                <BarChart className="w-4 h-4 mr-2" />
                My Score
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Search Bar */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              type="text"
              placeholder="Search emails..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </div>

      {/* Email List */}
      <div className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto space-y-2">
          {filteredEmails.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>No emails found</p>
            </div>
          ) : (
            filteredEmails.map((email) => (
              <div
                key={email.id}
                className={cn(
                  'bg-card border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md',
                  selectedEmail === email.id && 'ring-2 ring-primary',
                  !email.isRead && 'bg-primary/5'
                )}
                onClick={() => {
                  setEmails(
                    emails.map((e) =>
                      e.id === email.id ? { ...e, isRead: true } : e
                    )
                  );
                  navigate(`/email/${email.id}`);
                }}
              >
                <div className="flex items-start gap-3">
                  {/* Star Icon */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStar(email.id);
                    }}
                    className="mt-1"
                  >
                    <Star
                      className={cn(
                        'w-5 h-5',
                        email.isStarred
                          ? 'fill-warning text-warning'
                          : 'text-muted-foreground hover:text-warning'
                      )}
                    />
                  </button>

                  {/* Email Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <h3
                          className={cn(
                            'font-semibold text-sm truncate',
                            !email.isRead && 'font-bold'
                          )}
                        >
                          {email.sender}
                        </h3>
                        {getSuspiciousBadge(email.suspiciousScore)}
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                        {format(email.timestamp, 'MMM d, h:mm a')}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">
                      {email.senderEmail}
                    </p>
                    <h4
                      className={cn(
                        'text-sm mb-1 truncate',
                        !email.isRead && 'font-semibold'
                      )}
                    >
                      {email.subject}
                    </h4>
                    <p className="text-sm text-muted-foreground truncate">
                      {email.preview}
                    </p>
                  </div>

                  {/* Delete Icon */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteEmail(email.id);
                    }}
                    className="mt-1 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Inbox;
