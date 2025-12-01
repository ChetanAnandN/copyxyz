import { UserAction, UserScore } from '@/types/email';

export const SCORE_IMPACTS = {
  opened_safe: 0,
  opened_phishing: 0,
  clicked_link: -50,
  typed_credentials: -20,
  reported_phishing: 40,
  deleted_phishing: 20,
  deleted_safe: 0,
};

export const calculateScore = (actions: UserAction[]): UserScore => {
  const totalScore = Math.max(
    0,
    Math.min(
      100,
      100 +
        actions.reduce((sum, action) => sum + action.scoreImpact, 0)
    )
  );

  const phishingClicked = actions.filter(
    (a) => a.action === 'clicked_link'
  ).length;
  const phishingReported = actions.filter(
    (a) => a.action === 'reported'
  ).length;

  let riskLevel: 'low' | 'medium' | 'high' = 'low';
  if (totalScore < 40) riskLevel = 'high';
  else if (totalScore < 70) riskLevel = 'medium';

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
      return 'hsl(var(--phishing-safe))';
    case 'medium':
      return 'hsl(var(--phishing-suspicious))';
    case 'high':
      return 'hsl(var(--phishing-danger))';
  }
};
