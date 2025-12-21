import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { 
  Search, Star, Trash2, Shield, LogOut, BarChart, 
  Paperclip, ExternalLink, AlertTriangle
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { EmailLabel } from '@/components/EmailLabel';
import { InboxSummaryBar } from '@/components/InboxSummaryBar';
import { SecurityTip } from '@/components/SecurityTip';
import { EmailListSkeleton } from '@/components/LoadingSkeleton';
import { EmptyState } from '@/components/EmptyState';
import { useToast } from '@/hooks/use-toast';

interface Email {
  id: string;
  sender: string;
  sender_email: string;
  subject: string;
  preview: string;
  body: string;
  is_phishing: boolean;
  phishing_indicators: string[] | null;
  phishing_link: string | null;
  suspicious_score: number;
  has_attachment: boolean | null;
  has_external_link: boolean | null;
  created_at: string;
  is_starred?: boolean;
  is_read?: boolean;
}

const Inbox = () => {
  const navigate = useNavigate();
  const { user, userRole, signOut, loading: authLoading } = useAuth();
  const { toast } = useToast();
  
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [starredEmails, setStarredEmails] = useState<Set<string>>(new Set());
  const [readEmails, setReadEmails] = useState<Set<string>>(new Set());
  const [deletedEmails, setDeletedEmails] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!authLoading && (!user || userRole === 'instructor')) {
      navigate(userRole === 'instructor' ? '/instructor-dashboard' : '/auth');
    }
  }, [user, userRole, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchEmails();
      // Load local state
      const starred = JSON.parse(localStorage.getItem(`starred_${user.id}`) || '[]');
      const read = JSON.parse(localStorage.getItem(`read_${user.id}`) || '[]');
      const deleted = JSON.parse(localStorage.getItem(`deleted_${user.id}`) || '[]');
      setStarredEmails(new Set(starred));
      setReadEmails(new Set(read));
      setDeletedEmails(new Set(deleted));
    }
  }, [user]);

  const fetchEmails = async () => {
    try {
      const { data, error } = await supabase
        .from('emails')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setEmails(data || []);
    } catch (error) {
      console.error('Error fetching emails:', error);
      toast({
        title: 'Error',
        description: 'Failed to load emails.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  const filteredEmails = emails.filter(
    (email) =>
      !deletedEmails.has(email.id) &&
      (email.sender.toLowerCase().includes(searchQuery.toLowerCase()) ||
       email.subject.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const toggleStar = (emailId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newStarred = new Set(starredEmails);
    if (newStarred.has(emailId)) {
      newStarred.delete(emailId);
    } else {
      newStarred.add(emailId);
    }
    setStarredEmails(newStarred);
    if (user) {
      localStorage.setItem(`starred_${user.id}`, JSON.stringify([...newStarred]));
    }
  };

  const deleteEmail = async (emailId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const email = emails.find(e => e.id === emailId);
    
    // Log delete action
    if (user && email) {
      try {
        await supabase.from('user_actions').insert({
          user_id: user.id,
          email_id: emailId,
          action: 'deleted',
          score_impact: email.is_phishing ? 20 : 0,
        });
      } catch (error) {
        console.error('Error logging action:', error);
      }
    }
    
    const newDeleted = new Set(deletedEmails);
    newDeleted.add(emailId);
    setDeletedEmails(newDeleted);
    if (user) {
      localStorage.setItem(`deleted_${user.id}`, JSON.stringify([...newDeleted]));
    }
    
    toast({
      title: email?.is_phishing ? '✅ Good choice!' : 'Email deleted',
      description: email?.is_phishing 
        ? 'Deleting suspicious emails is a safe practice. +20 points'
        : 'Email moved to trash.',
    });
  };

  const handleEmailClick = (email: Email) => {
    const newRead = new Set(readEmails);
    newRead.add(email.id);
    setReadEmails(newRead);
    if (user) {
      localStorage.setItem(`read_${user.id}`, JSON.stringify([...newRead]));
    }
    navigate(`/email/${email.id}`);
  };

  const getEmailLabel = (email: Email): 'safe' | 'phishing' | 'suspicious' => {
    if (email.suspicious_score >= 80) return 'phishing';
    if (email.suspicious_score >= 40) return 'suspicious';
    return 'safe';
  };

  const phishingCount = filteredEmails.filter(e => e.is_phishing).length;
  const safeCount = filteredEmails.filter(e => !e.is_phishing && e.suspicious_score < 40).length;
  const suspiciousCount = filteredEmails.filter(e => e.suspicious_score >= 40 && e.suspicious_score < 80).length;

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-card/80 backdrop-blur sticky top-0 z-10">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-2">
              <Shield className="w-6 h-6 text-primary" />
              <h1 className="text-xl font-bold">PhishGuard Training</h1>
            </div>
          </div>
        </header>
        <div className="container mx-auto px-4 py-6 max-w-4xl">
          <EmailListSkeleton />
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
                <h1 className="text-xl font-bold">PhishGuard Training</h1>
                <p className="text-xs text-muted-foreground">Student Inbox</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/student-dashboard')}
                className="hidden sm:flex"
              >
                <BarChart className="w-4 h-4 mr-2" />
                My Score
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Summary Bar */}
          <InboxSummaryBar
            totalEmails={filteredEmails.length}
            phishingCount={phishingCount}
            safeCount={safeCount}
            suspiciousCount={suspiciousCount}
          />

          {/* Security Tip */}
          <SecurityTip />

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              type="text"
              placeholder="Search emails by sender or subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-11 bg-card"
            />
          </div>

          {/* Email List */}
          {filteredEmails.length === 0 ? (
            <EmptyState type="inbox" onAction={fetchEmails} />
          ) : (
            <div className="space-y-3">
              {filteredEmails.map((email) => {
                const labelType = getEmailLabel(email);
                const isRead = readEmails.has(email.id);
                const isStarred = starredEmails.has(email.id);
                
                return (
                  <Card
                    key={email.id}
                    className={cn(
                      'p-4 cursor-pointer transition-all duration-200 hover:shadow-lg hover:border-primary/30 group',
                      !isRead && 'bg-primary/5 border-primary/20',
                      email.is_phishing && 'hover:border-destructive/30',
                      labelType === 'phishing' && 'border-l-4 border-l-destructive'
                    )}
                    onClick={() => handleEmailClick(email)}
                  >
                    <div className="flex items-start gap-3">
                      {/* Star Icon */}
                      <button
                        onClick={(e) => toggleStar(email.id, e)}
                        className="mt-1 transition-transform hover:scale-110"
                      >
                        <Star
                          className={cn(
                            'w-5 h-5 transition-colors',
                            isStarred
                              ? 'fill-warning text-warning'
                              : 'text-muted-foreground hover:text-warning'
                          )}
                        />
                      </button>

                      {/* Email Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1 flex-wrap gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3
                              className={cn(
                                'font-semibold text-sm truncate',
                                !isRead && 'font-bold'
                              )}
                            >
                              {email.sender}
                            </h3>
                            <EmailLabel type={labelType} />
                            {email.has_attachment && (
                              <Paperclip className="w-3 h-3 text-muted-foreground" />
                            )}
                            {email.has_external_link && (
                              <ExternalLink className="w-3 h-3 text-muted-foreground" />
                            )}
                          </div>
                          <span className="text-xs text-muted-foreground whitespace-nowrap">
                            {format(new Date(email.created_at), 'MMM d, h:mm a')}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mb-1 truncate">
                          {email.sender_email}
                        </p>
                        <h4
                          className={cn(
                            'text-sm mb-1 truncate',
                            !isRead && 'font-semibold'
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
                        onClick={(e) => deleteEmail(email.id, e)}
                        className="mt-1 text-muted-foreground hover:text-destructive transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Inbox;
