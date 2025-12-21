-- Create enum for user roles
CREATE TYPE public.app_role AS ENUM ('student', 'instructor');

-- Create profiles table for additional user information
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT,
  email TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user_roles table (separate from profiles for security)
CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'student',
  UNIQUE(user_id, role)
);

-- Create emails table to store phishing templates
CREATE TABLE public.emails (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sender TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  preview TEXT NOT NULL,
  body TEXT NOT NULL,
  is_phishing BOOLEAN NOT NULL DEFAULT false,
  phishing_indicators TEXT[] DEFAULT '{}',
  phishing_link TEXT,
  suspicious_score INTEGER NOT NULL DEFAULT 0,
  has_attachment BOOLEAN DEFAULT false,
  has_external_link BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user_actions table to track all user interactions
CREATE TABLE public.user_actions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  email_id UUID REFERENCES public.emails(id) ON DELETE CASCADE NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('opened', 'clicked_link', 'reported', 'deleted', 'typed_credentials')),
  score_impact INTEGER NOT NULL DEFAULT 0,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user_scores table for computed awareness scores
CREATE TABLE public.user_scores (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  total_score INTEGER NOT NULL DEFAULT 50,
  risk_level TEXT NOT NULL DEFAULT 'medium' CHECK (risk_level IN ('low', 'medium', 'high')),
  emails_processed INTEGER NOT NULL DEFAULT 0,
  phishing_clicked INTEGER NOT NULL DEFAULT 0,
  phishing_reported INTEGER NOT NULL DEFAULT 0,
  last_updated TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_scores ENABLE ROW LEVEL SECURITY;

-- Security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Profiles policies
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

-- Instructors can view all profiles
CREATE POLICY "Instructors can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.has_role(auth.uid(), 'instructor'));

-- User roles policies
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own role during signup"
  ON public.user_roles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Instructors can view all roles
CREATE POLICY "Instructors can view all roles"
  ON public.user_roles FOR SELECT
  USING (public.has_role(auth.uid(), 'instructor'));

-- Emails policies (all authenticated users can read emails for training)
CREATE POLICY "Authenticated users can view emails"
  ON public.emails FOR SELECT
  TO authenticated
  USING (true);

-- Instructors can manage emails
CREATE POLICY "Instructors can insert emails"
  ON public.emails FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'instructor'));

CREATE POLICY "Instructors can update emails"
  ON public.emails FOR UPDATE
  USING (public.has_role(auth.uid(), 'instructor'));

CREATE POLICY "Instructors can delete emails"
  ON public.emails FOR DELETE
  USING (public.has_role(auth.uid(), 'instructor'));

-- User actions policies
CREATE POLICY "Users can view their own actions"
  ON public.user_actions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own actions"
  ON public.user_actions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Instructors can view all actions
CREATE POLICY "Instructors can view all actions"
  ON public.user_actions FOR SELECT
  USING (public.has_role(auth.uid(), 'instructor'));

-- User scores policies
CREATE POLICY "Users can view their own score"
  ON public.user_scores FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own score"
  ON public.user_scores FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own score"
  ON public.user_scores FOR UPDATE
  USING (auth.uid() = user_id);

-- Instructors can view all scores
CREATE POLICY "Instructors can view all scores"
  ON public.user_scores FOR SELECT
  USING (public.has_role(auth.uid(), 'instructor'));

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for profiles timestamp
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  -- Create profile
  INSERT INTO public.profiles (user_id, full_name, email)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'full_name', NEW.email);
  
  -- Create default role (student)
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, COALESCE((NEW.raw_user_meta_data ->> 'role')::app_role, 'student'));
  
  -- Create initial score
  INSERT INTO public.user_scores (user_id, total_score, risk_level)
  VALUES (NEW.id, 50, 'medium');
  
  RETURN NEW;
END;
$$;

-- Create trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Insert sample phishing emails
INSERT INTO public.emails (id, sender, sender_email, subject, preview, body, is_phishing, phishing_indicators, phishing_link, suspicious_score, has_attachment, has_external_link) VALUES
('11111111-1111-1111-1111-111111111111', 'College Administration', 'admin@college-edu.com', 'URGENT: Verify Your Student Account Within 24 Hours', 'Your student account will be suspended unless you verify your credentials immediately...', '<div style="font-family: Arial, sans-serif; padding: 20px;"><h2 style="color: #d32f2f;">⚠️ URGENT ACTION REQUIRED</h2><p>Dear Student,</p><p>Our system has detected unusual activity on your student portal account. To prevent suspension, you must verify your identity within the next 24 hours.</p><p><strong>Failure to verify will result in:</strong></p><ul><li>Loss of access to exam results</li><li>Inability to register for next semester</li><li>Suspension of library privileges</li></ul><div style="margin: 30px 0;"><a href="#phishing-link" style="background-color: #d32f2f; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">VERIFY ACCOUNT NOW</a></div><p style="color: #666; font-size: 12px;">This link expires in 24 hours. Act now to avoid account suspension.</p></div>', true, ARRAY['🚨 Urgency tactics (24-hour deadline)', '🚨 Suspicious sender domain (college-edu.com instead of official domain)', '🚨 Threatens account suspension', '🚨 Generic greeting ("Dear Student")', '🚨 Requests credential verification via link'], '/fake-login?source=email1', 95, false, true),
('22222222-2222-2222-2222-222222222222', 'IT Department', 'it@college.edu', 'System Maintenance: Portal Downtime This Weekend', 'The student portal will be unavailable for scheduled maintenance on Saturday...', '<div style="font-family: Arial, sans-serif; padding: 20px;"><h2 style="color: #1976d2;">System Maintenance Notice</h2><p>Dear Students,</p><p>This is to inform you that the student portal will undergo scheduled maintenance this weekend:</p><ul><li><strong>Date:</strong> Saturday, December 7th, 2025</li><li><strong>Time:</strong> 2:00 AM - 6:00 AM</li><li><strong>Services Affected:</strong> Student portal, course registration</li></ul><p>During this time, you will not be able to access the portal. Please plan accordingly.</p><p>For urgent matters, contact IT support at it-support@college.edu or call ext. 1234.</p><p style="margin-top: 30px; color: #666;">Best regards,<br>IT Department<br>College Name</p></div>', false, NULL, NULL, 5, false, false),
('33333333-3333-3333-3333-333333333333', 'Scholarship Office', 'scholarships@university-grants.org', 'You''ve Been Selected for $5,000 Emergency Scholarship!', 'Congratulations! You have been randomly selected for an emergency COVID relief scholarship...', '<div style="font-family: Arial, sans-serif; padding: 20px;"><h2 style="color: #ff9800;">🎉 Congratulations, Student!</h2><p>You have been randomly selected to receive a <strong>$5,000 Emergency Scholarship Grant</strong>!</p><p>Due to recent budget allocation, we are distributing emergency funds to select students. However, spots are limited and being claimed quickly.</p><div style="background-color: #fff3cd; padding: 15px; border-left: 4px solid #ff9800; margin: 20px 0;"><strong>⏰ Time Sensitive:</strong> Only 50 spots remaining! Claim within 6 hours or forfeit your scholarship.</div><p><strong>To claim your scholarship:</strong></p><ol><li>Click the verification link below</li><li>Enter your student credentials</li><li>Provide bank details for direct deposit</li></ol><div style="margin: 30px 0;"><a href="#phishing-link" style="background-color: #ff9800; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">CLAIM MY $5,000 NOW</a></div><p style="color: #666; font-size: 11px;">If you do not claim within 6 hours, funds will be redistributed to other students.</p></div>', true, ARRAY['🚨 Too good to be true offer ($5,000)', '🚨 Extreme urgency (6-hour deadline)', '🚨 Suspicious domain (university-grants.org)', '🚨 Random selection claim', '🚨 Requests bank details', '🚨 Creates FOMO (limited spots)'], '/fake-login?source=email3', 98, false, true),
('44444444-4444-4444-4444-444444444444', 'Career Services', 'careers@college.edu', 'Upcoming Campus Placement Drive - December 2025', 'Register now for the Winter 2025 placement drive featuring 25+ companies...', '<div style="font-family: Arial, sans-serif; padding: 20px;"><h2 style="color: #388e3c;">Campus Placement Drive 2025</h2><p>Dear Students,</p><p>We are excited to announce our Winter 2025 Campus Placement Drive, featuring renowned companies across various sectors.</p><h3>Event Details:</h3><ul><li><strong>Dates:</strong> December 15-20, 2025</li><li><strong>Companies:</strong> 25+ organizations</li><li><strong>Eligibility:</strong> Final year students (all branches)</li><li><strong>Registration Deadline:</strong> December 10, 2025</li></ul><h3>How to Register:</h3><ol><li>Log into the placement portal at placement.college.edu</li><li>Update your resume and profile</li><li>Select companies you''re interested in</li></ol><p>For more information, visit the Career Services office or contact us at careers@college.edu</p><p style="margin-top: 30px; color: #666;">Best wishes,<br>Career Services Team<br>College Name</p></div>', false, NULL, NULL, 3, true, false),
('55555555-5555-5555-5555-555555555555', 'Library Services', 'library-admin@colege.edu', 'Overdue Books - Immediate Payment Required', 'You have overdue library books. Pay the fine immediately to avoid legal action...', '<div style="font-family: Arial, sans-serif; padding: 20px;"><h2 style="color: #d32f2f;">⚠️ OVERDUE NOTICE - LEGAL ACTION PENDING</h2><p>Student ID: XXXX-XXXX</p><p>Our records show you have <strong>3 overdue books</strong> with accumulated fines totaling <strong>$150</strong>.</p><div style="background-color: #ffebee; padding: 15px; border-left: 4px solid #d32f2f; margin: 20px 0;"><strong>⚖️ Legal Notice:</strong> Failure to pay within 48 hours will result in:<ul><li>Withholding of degree certificate</li><li>Legal proceedings for theft of university property</li><li>Additional penalty fees ($500)</li></ul></div><p><strong>Books Overdue:</strong></p><ul><li>Advanced Calculus - 45 days overdue</li><li>Database Systems - 32 days overdue</li><li>Computer Networks - 28 days overdue</li></ul><div style="margin: 30px 0;"><a href="#phishing-link" style="background-color: #d32f2f; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">PAY FINE NOW TO AVOID LEGAL ACTION</a></div><p style="color: #666; font-size: 11px;">This is an automated notice from Library Management System v2.3</p></div>', true, ARRAY['🚨 Typo in sender email (colege.edu instead of college.edu)', '🚨 Threatens legal action', '🚨 Creates fear and panic', '🚨 Unrealistic fine amounts', '🚨 48-hour urgent deadline', '🚨 Demands immediate payment via link'], '/fake-login?source=email5', 92, false, true),
('66666666-6666-6666-6666-666666666666', 'Exam Controller', 'examcell@college.edu', 'Mid-Semester Examination Schedule - December 2025', 'Mid-semester examinations will be held from December 12-18, 2025. Please check the schedule...', '<div style="font-family: Arial, sans-serif; padding: 20px;"><h2 style="color: #1976d2;">Mid-Semester Examination Schedule</h2><p>Dear Students,</p><p>The mid-semester examinations for Winter 2025 have been scheduled as follows:</p><h3>Important Dates:</h3><ul><li><strong>Examination Period:</strong> December 12-18, 2025</li><li><strong>Hall Tickets Available:</strong> December 8, 2025</li><li><strong>Results Declaration:</strong> December 28, 2025</li></ul><h3>Instructions:</h3><ol><li>Download your hall ticket from the student portal</li><li>Bring your student ID card to the examination hall</li><li>Arrive 30 minutes before the exam starts</li><li>Electronic devices are not permitted in the exam hall</li></ol><p>Detailed examination schedule with timings and room numbers is available on the student portal.</p><p>For any queries, contact the Exam Cell at examcell@college.edu or visit Room 204, Admin Building.</p><p style="margin-top: 30px; color: #666;">Best regards,<br>Exam Controller<br>College Name</p></div>', false, NULL, NULL, 2, true, false);