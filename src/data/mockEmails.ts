import { Email } from '@/types/email';

export const mockEmails: Email[] = [
  {
    id: '1',
    sender: 'College Administration',
    senderEmail: 'admin@college-edu.com',
    subject: 'URGENT: Verify Your Student Account Within 24 Hours',
    preview: 'Your student account will be suspended unless you verify your credentials immediately...',
    body: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2 style="color: #d32f2f;">⚠️ URGENT ACTION REQUIRED</h2>
        <p>Dear Student,</p>
        <p>Our system has detected unusual activity on your student portal account. To prevent suspension, you must verify your identity within the next 24 hours.</p>
        <p><strong>Failure to verify will result in:</strong></p>
        <ul>
          <li>Loss of access to exam results</li>
          <li>Inability to register for next semester</li>
          <li>Suspension of library privileges</li>
        </ul>
        <div style="margin: 30px 0;">
          <a href="#phishing-link" style="background-color: #d32f2f; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
            VERIFY ACCOUNT NOW
          </a>
        </div>
        <p style="color: #666; font-size: 12px;">This link expires in 24 hours. Act now to avoid account suspension.</p>
      </div>
    `,
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    isPhishing: true,
    isRead: false,
    isStarred: false,
    phishingIndicators: [
      '🚨 Urgency tactics (24-hour deadline)',
      '🚨 Suspicious sender domain (college-edu.com instead of official domain)',
      '🚨 Threatens account suspension',
      '🚨 Generic greeting ("Dear Student")',
      '🚨 Requests credential verification via link'
    ],
    phishingLink: '/fake-login?source=email1',
    suspiciousScore: 95
  },
  {
    id: '2',
    sender: 'IT Department',
    senderEmail: 'it@college.edu',
    subject: 'System Maintenance: Portal Downtime This Weekend',
    preview: 'The student portal will be unavailable for scheduled maintenance on Saturday...',
    body: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2 style="color: #1976d2;">System Maintenance Notice</h2>
        <p>Dear Students,</p>
        <p>This is to inform you that the student portal will undergo scheduled maintenance this weekend:</p>
        <ul>
          <li><strong>Date:</strong> Saturday, December 7th, 2025</li>
          <li><strong>Time:</strong> 2:00 AM - 6:00 AM</li>
          <li><strong>Services Affected:</strong> Student portal, course registration</li>
        </ul>
        <p>During this time, you will not be able to access the portal. Please plan accordingly.</p>
        <p>For urgent matters, contact IT support at it-support@college.edu or call ext. 1234.</p>
        <p style="margin-top: 30px; color: #666;">
          Best regards,<br>
          IT Department<br>
          College Name
        </p>
      </div>
    `,
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
    isPhishing: false,
    isRead: false,
    isStarred: false,
    suspiciousScore: 5
  },
  {
    id: '3',
    sender: 'Scholarship Office',
    senderEmail: 'scholarships@university-grants.org',
    subject: 'You\'ve Been Selected for $5,000 Emergency Scholarship!',
    preview: 'Congratulations! You have been randomly selected for an emergency COVID relief scholarship...',
    body: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2 style="color: #ff9800;">🎉 Congratulations, Student!</h2>
        <p>You have been randomly selected to receive a <strong>$5,000 Emergency Scholarship Grant</strong>!</p>
        <p>Due to recent budget allocation, we are distributing emergency funds to select students. However, spots are limited and being claimed quickly.</p>
        <div style="background-color: #fff3cd; padding: 15px; border-left: 4px solid #ff9800; margin: 20px 0;">
          <strong>⏰ Time Sensitive:</strong> Only 50 spots remaining! Claim within 6 hours or forfeit your scholarship.
        </div>
        <p><strong>To claim your scholarship:</strong></p>
        <ol>
          <li>Click the verification link below</li>
          <li>Enter your student credentials</li>
          <li>Provide bank details for direct deposit</li>
        </ol>
        <div style="margin: 30px 0;">
          <a href="#phishing-link" style="background-color: #ff9800; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
            CLAIM MY $5,000 NOW
          </a>
        </div>
        <p style="color: #666; font-size: 11px;">If you do not claim within 6 hours, funds will be redistributed to other students.</p>
      </div>
    `,
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
    isPhishing: true,
    isRead: false,
    isStarred: false,
    phishingIndicators: [
      '🚨 Too good to be true offer ($5,000)',
      '🚨 Extreme urgency (6-hour deadline)',
      '🚨 Suspicious domain (university-grants.org)',
      '🚨 Random selection claim',
      '🚨 Requests bank details',
      '🚨 Creates FOMO (limited spots)'
    ],
    phishingLink: '/fake-login?source=email3',
    suspiciousScore: 98
  },
  {
    id: '4',
    sender: 'Career Services',
    senderEmail: 'careers@college.edu',
    subject: 'Upcoming Campus Placement Drive - December 2025',
    preview: 'Register now for the Winter 2025 placement drive featuring 25+ companies...',
    body: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2 style="color: #388e3c;">Campus Placement Drive 2025</h2>
        <p>Dear Students,</p>
        <p>We are excited to announce our Winter 2025 Campus Placement Drive, featuring renowned companies across various sectors.</p>
        <h3>Event Details:</h3>
        <ul>
          <li><strong>Dates:</strong> December 15-20, 2025</li>
          <li><strong>Companies:</strong> 25+ organizations</li>
          <li><strong>Eligibility:</strong> Final year students (all branches)</li>
          <li><strong>Registration Deadline:</strong> December 10, 2025</li>
        </ul>
        <h3>How to Register:</h3>
        <ol>
          <li>Log into the placement portal at placement.college.edu</li>
          <li>Update your resume and profile</li>
          <li>Select companies you're interested in</li>
        </ol>
        <p>For more information, visit the Career Services office or contact us at careers@college.edu</p>
        <p style="margin-top: 30px; color: #666;">
          Best wishes,<br>
          Career Services Team<br>
          College Name
        </p>
      </div>
    `,
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
    isPhishing: false,
    isRead: true,
    isStarred: true,
    suspiciousScore: 3
  },
  {
    id: '5',
    sender: 'Library Services',
    senderEmail: 'library-admin@colege.edu',
    subject: 'Overdue Books - Immediate Payment Required',
    preview: 'You have overdue library books. Pay the fine immediately to avoid legal action...',
    body: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2 style="color: #d32f2f;">⚠️ OVERDUE NOTICE - LEGAL ACTION PENDING</h2>
        <p>Student ID: XXXX-XXXX</p>
        <p>Our records show you have <strong>3 overdue books</strong> with accumulated fines totaling <strong>$150</strong>.</p>
        <div style="background-color: #ffebee; padding: 15px; border-left: 4px solid #d32f2f; margin: 20px 0;">
          <strong>⚖️ Legal Notice:</strong> Failure to pay within 48 hours will result in:
          <ul>
            <li>Withholding of degree certificate</li>
            <li>Legal proceedings for theft of university property</li>
            <li>Additional penalty fees ($500)</li>
          </ul>
        </div>
        <p><strong>Books Overdue:</strong></p>
        <ul>
          <li>Advanced Calculus - 45 days overdue</li>
          <li>Database Systems - 32 days overdue</li>
          <li>Computer Networks - 28 days overdue</li>
        </ul>
        <div style="margin: 30px 0;">
          <a href="#phishing-link" style="background-color: #d32f2f; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
            PAY FINE NOW TO AVOID LEGAL ACTION
          </a>
        </div>
        <p style="color: #666; font-size: 11px;">This is an automated notice from Library Management System v2.3</p>
      </div>
    `,
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    isPhishing: true,
    isRead: false,
    isStarred: false,
    phishingIndicators: [
      '🚨 Typo in sender email (colege.edu instead of college.edu)',
      '🚨 Threatens legal action',
      '🚨 Creates fear and panic',
      '🚨 Unrealistic fine amounts',
      '🚨 48-hour urgent deadline',
      '🚨 Demands immediate payment via link'
    ],
    phishingLink: '/fake-login?source=email5',
    suspiciousScore: 92
  },
  {
    id: '6',
    sender: 'Exam Controller',
    senderEmail: 'examcell@college.edu',
    subject: 'Mid-Semester Examination Schedule - December 2025',
    preview: 'Mid-semester examinations will be held from December 12-18, 2025. Please check the schedule...',
    body: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2 style="color: #1976d2;">Mid-Semester Examination Schedule</h2>
        <p>Dear Students,</p>
        <p>The mid-semester examinations for Winter 2025 have been scheduled as follows:</p>
        <h3>Important Dates:</h3>
        <ul>
          <li><strong>Examination Period:</strong> December 12-18, 2025</li>
          <li><strong>Hall Tickets Available:</strong> December 8, 2025</li>
          <li><strong>Results Declaration:</strong> December 28, 2025</li>
        </ul>
        <h3>Instructions:</h3>
        <ol>
          <li>Download your hall ticket from the student portal</li>
          <li>Bring your student ID card to the examination hall</li>
          <li>Arrive 30 minutes before the exam starts</li>
          <li>Electronic devices are not permitted in the exam hall</li>
        </ol>
        <p>Detailed examination schedule with timings and room numbers is available on the student portal.</p>
        <p>For any queries, contact the Exam Cell at examcell@college.edu or visit Room 204, Admin Building.</p>
        <p style="margin-top: 30px; color: #666;">
          Best regards,<br>
          Exam Controller<br>
          College Name
        </p>
      </div>
    `,
    timestamp: new Date(Date.now() - 48 * 60 * 60 * 1000),
    isPhishing: false,
    isRead: true,
    isStarred: false,
    suspiciousScore: 2
  }
];
