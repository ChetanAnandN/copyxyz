import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Shield, Loader2, GraduationCap, Users, Mail, KeyRound, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { z } from 'zod';

const emailSchema = z.string().email('Please enter a valid email address');

type AuthStep = 'email' | 'otp' | 'details';

const Auth = () => {
  const navigate = useNavigate();
  const { user, userRole, loading: authLoading } = useAuth();
  const { toast } = useToast();
  
  const [step, setStep] = useState<AuthStep>('email');
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'student' | 'instructor'>('student');
  const [isNewUser, setIsNewUser] = useState(false);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (user && userRole && !authLoading) {
      if (userRole === 'instructor') {
        navigate('/instructor-dashboard');
      } else {
        navigate('/inbox');
      }
    }
  }, [user, userRole, authLoading, navigate]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      emailSchema.parse(email);

      const { data, error } = await supabase.functions.invoke('send-otp', {
        body: { action: 'send', email },
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.error || 'Failed to send code');

      toast({
        title: 'Verification Code Sent',
        description: `We've sent a 6-digit code to ${email}`,
      });
      
      setStep('otp');
      setCountdown(300); // 5 minutes
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.message || 'Failed to send verification code',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (otp.length !== 6) {
        throw new Error('Please enter a valid 6-digit code');
      }

      const { data, error } = await supabase.functions.invoke('send-otp', {
        body: { 
          action: 'verify', 
          email, 
          otp,
          fullName: fullName || undefined,
          role: role,
        },
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.error || 'Verification failed');

      // Check if new user needs to provide details
      if (data.needsDetails) {
        setIsNewUser(true);
        setStep('details');
        return;
      }

      // Handle authentication with action link
      if (data.actionLink) {
        // Extract the token from the action link and verify
        const url = new URL(data.actionLink);
        const token = url.searchParams.get('token');
        
        if (token) {
          const { error: verifyError } = await supabase.auth.verifyOtp({
            token_hash: token,
            type: 'magiclink',
          });

          if (verifyError) {
            console.error('Verify error:', verifyError);
            // If verification fails, try direct sign in approach
          }
        }
      }

      // Store user info for redirect
      const userRole = data.user?.role || 'student';
      
      toast({
        title: data.isNewUser ? 'Account Created!' : 'Welcome Back!',
        description: data.isNewUser ? 'Welcome to PhishGuard!' : 'You have been successfully logged in.',
      });

      // Give time for session to propagate, then redirect
      setTimeout(() => {
        if (userRole === 'instructor') {
          navigate('/instructor-dashboard');
        } else {
          navigate('/inbox');
        }
      }, 500);

    } catch (err: any) {
      toast({
        title: 'Verification Failed',
        description: err.message || 'Invalid verification code',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (!fullName.trim()) {
        throw new Error('Please enter your full name');
      }

      // Send OTP again to create the user with details
      const { data: sendData } = await supabase.functions.invoke('send-otp', {
        body: { action: 'send', email },
      });

      // Small delay to ensure OTP is stored
      await new Promise(resolve => setTimeout(resolve, 500));

      // Now verify with the same OTP (which creates the user)
      const { data, error } = await supabase.functions.invoke('send-otp', {
        body: { 
          action: 'verify', 
          email, 
          otp,
          fullName,
          role,
        },
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.error || 'Failed to create account');

      // Handle authentication with action link
      if (data.actionLink) {
        const url = new URL(data.actionLink);
        const token = url.searchParams.get('token');
        
        if (token) {
          await supabase.auth.verifyOtp({
            token_hash: token,
            type: 'magiclink',
          });
        }
      }

      const userRole = data.user?.role || role;

      toast({
        title: 'Account Created!',
        description: 'Welcome to PhishGuard!',
      });

      // Redirect based on role
      setTimeout(() => {
        if (userRole === 'instructor') {
          navigate('/instructor-dashboard');
        } else {
          navigate('/inbox');
        }
      }, 500);

    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.message || 'Failed to complete signup',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (countdown > 0) return;
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('send-otp', {
        body: { action: 'send', email },
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.error || 'Failed to send code');

      toast({
        title: 'Code Resent',
        description: `A new verification code has been sent to ${email}`,
      });
      
      setCountdown(300);
      setOtp('');
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.message || 'Failed to resend code',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-primary/10">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-primary/10 p-4">
      <Card className="w-full max-w-md shadow-xl border-border/50 backdrop-blur">
        <CardHeader className="text-center space-y-4 pb-2">
          <div className="mx-auto w-16 h-16 bg-gradient-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/25 transform transition-transform hover:scale-105">
            <Shield className="w-8 h-8 text-primary-foreground" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              PhishGuard
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Cybersecurity Awareness Training Platform
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent className="pt-4">
          {/* Step: Email Input */}
          {step === 'email' && (
            <form onSubmit={handleSendOTP} className="space-y-6">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-3">
                  <Mail className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg">Enter your email</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  We'll send you a verification code
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@college.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12 text-base"
                  autoComplete="email"
                />
              </div>
              
              <Button type="submit" className="w-full h-12 text-base" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sending Code...
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4 mr-2" />
                    Send Verification Code
                  </>
                )}
              </Button>
            </form>
          )}

          {/* Step: OTP Verification */}
          {step === 'otp' && (
            <form onSubmit={handleVerifyOTP} className="space-y-6">
              <button
                type="button"
                onClick={() => setStep('email')}
                className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Change email
              </button>
              
              <div className="text-center mb-4">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/10 mb-3">
                  <KeyRound className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-lg">Enter verification code</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  We sent a 6-digit code to <span className="font-medium text-foreground">{email}</span>
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="otp">Verification Code</Label>
                <Input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                  className="h-14 text-center text-2xl tracking-[0.5em] font-mono"
                  autoComplete="one-time-code"
                />
                {countdown > 0 && (
                  <p className="text-xs text-muted-foreground text-center">
                    Code expires in {formatCountdown(countdown)}
                  </p>
                )}
              </div>
              
              <Button type="submit" className="w-full h-12 text-base" disabled={isLoading || otp.length !== 6}>
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Verify & Continue
                  </>
                )}
              </Button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={handleResendOTP}
                  disabled={countdown > 0 || isLoading}
                  className={`text-sm ${
                    countdown > 0 
                      ? 'text-muted-foreground cursor-not-allowed' 
                      : 'text-primary hover:underline cursor-pointer'
                  }`}
                >
                  {countdown > 0 ? `Resend code in ${formatCountdown(countdown)}` : 'Resend code'}
                </button>
              </div>
            </form>
          )}

          {/* Step: New User Details */}
          {step === 'details' && (
            <form onSubmit={handleCompleteSignup} className="space-y-6">
              <div className="text-center mb-4">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-success/10 mb-3">
                  <CheckCircle2 className="w-6 h-6 text-success" />
                </div>
                <h3 className="font-semibold text-lg">Email Verified!</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Complete your profile to continue
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  type="text"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="h-12"
                />
              </div>
              
              <div className="space-y-3">
                <Label>I am a...</Label>
                <RadioGroup
                  value={role}
                  onValueChange={(v) => setRole(v as 'student' | 'instructor')}
                  className="grid grid-cols-2 gap-3"
                >
                  <Label
                    htmlFor="role-student"
                    className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      role === 'student'
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <RadioGroupItem value="student" id="role-student" />
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-primary" />
                      <span className="font-medium">Student</span>
                    </div>
                  </Label>
                  <Label
                    htmlFor="role-instructor"
                    className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      role === 'instructor'
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <RadioGroupItem value="instructor" id="role-instructor" />
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-primary" />
                      <span className="font-medium">Instructor</span>
                    </div>
                  </Label>
                </RadioGroup>
              </div>
              
              <Button type="submit" className="w-full h-12 text-base" disabled={isLoading || !fullName}>
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  'Complete Setup'
                )}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
