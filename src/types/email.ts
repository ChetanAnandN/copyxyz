export interface Email {
  id: string;
  sender: string;
  senderEmail: string;
  subject: string;
  preview: string;
  body: string;
  timestamp: Date;
  isPhishing: boolean;
  isRead: boolean;
  isStarred: boolean;
  phishingIndicators?: string[];
  phishingLink?: string;
  suspiciousScore: number;
}

export interface UserAction {
  emailId: string;
  action: 'opened' | 'clicked_link' | 'reported' | 'deleted' | 'typed_credentials';
  timestamp: Date;
  scoreImpact: number;
}

export interface UserScore {
  totalScore: number;
  riskLevel: 'low' | 'medium' | 'high';
  actionsHistory: UserAction[];
  emailsProcessed: number;
  phishingClicked: number;
  phishingReported: number;
}
