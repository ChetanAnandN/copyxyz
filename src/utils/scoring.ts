import { UserAction, UserScore } from '@/types/email';

export const SCORE_IMPACTS = {
  opened_safe: 0,
  opened_phishing: 0,
  clicked_link: -50,
  typed_credentials: -20,
  reported_phishing: 40,
  reported_safe: -10,
  deleted_phishing: 20,
  deleted_safe: 0,
};

export const ACTION_DESCRIPTIONS: Record<string, { label: string; description: string }> = {
  clicked_link: {
    label: 'Clicked Phishing Link',
    description: 'You clicked a malicious link that could have stolen your credentials.',
  },
  typed_credentials: {
    label: 'Entered Credentials',
    description: 'You entered login information on a fake page.',
  },
  reported: {
    label: 'Reported Phishing',
    description: 'You correctly identified and reported a phishing attempt.',
  },
  deleted: {
    label: 'Deleted Email',
    description: 'You deleted an email from your inbox.',
  },
  opened: {
    label: 'Opened Email',
    description: 'You opened an email to review its contents.',
  },
};

export const calculateScore = (actions: UserAction[]): UserScore => {
  const totalScore = Math.max(
    0,
    Math.min(
      100,
      50 + actions.reduce((sum, action) => sum + action.scoreImpact, 0)
    )
  );

  const phishingClicked = actions.filter(
    (a) => a.action === 'clicked_link'
  ).length;
  const phishingReported = actions.filter(
    (a) => a.action === 'reported'
  ).length;

  let riskLevel: 'low' | 'medium' | 'high' = 'low';
  if (totalScore <= 30) riskLevel = 'high';
  else if (totalScore <= 70) riskLevel = 'medium';

  return {
    totalScore,
    riskLevel,
    actionsHistory: actions,
    emailsProcessed: new Set(actions.map((a) => a.emailId)).size,
    phishingClicked,
    phishingReported,
  };
};

export const getRiskMessage = (score: number): string => {
  if (score >= 80)
    return 'Excellent! You demonstrate strong phishing awareness.';
  if (score >= 60)
    return 'Good job! You\'re identifying most phishing attempts, but stay vigilant.';
  if (score >= 40)
    return 'Be careful! You\'re falling for some phishing attempts. Review the indicators.';
  return 'High risk! You need to improve your phishing detection skills immediately.';
};

export const getRiskColor = (
  riskLevel: 'low' | 'medium' | 'high'
): string => {
  switch (riskLevel) {
    case 'low':
      return 'hsl(var(--success))';
    case 'medium':
      return 'hsl(var(--warning))';
    case 'high':
      return 'hsl(var(--destructive))';
  }
};

export const getRiskLabel = (score: number): { level: 'low' | 'medium' | 'high'; label: string } => {
  if (score >= 71) return { level: 'low', label: '🟢 Low Risk' };
  if (score >= 31) return { level: 'medium', label: '🟡 Medium Risk' };
  return { level: 'high', label: '🔴 High Risk' };
};

export const updateUserScore = async (
  supabase: any,
  userId: string,
  scoreImpact: number,
  actionType: 'clicked' | 'reported' | null = null
) => {
  try {
    // Get current score
    const { data: currentScore } = await supabase
      .from('user_scores')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (currentScore) {
      const newScore = Math.max(0, Math.min(100, currentScore.total_score + scoreImpact));
      const newRiskLevel = newScore <= 30 ? 'high' : newScore <= 70 ? 'medium' : 'low';
      
      const updates: any = {
        total_score: newScore,
        risk_level: newRiskLevel,
        last_updated: new Date().toISOString(),
      };

      if (actionType === 'clicked') {
        updates.phishing_clicked = (currentScore.phishing_clicked || 0) + 1;
      } else if (actionType === 'reported') {
        updates.phishing_reported = (currentScore.phishing_reported || 0) + 1;
      }

      await supabase
        .from('user_scores')
        .update(updates)
        .eq('user_id', userId);

      return { success: true, newScore };
    }
    
    return { success: false };
  } catch (error) {
    console.error('Error updating score:', error);
    return { success: false, error };
  }
};
