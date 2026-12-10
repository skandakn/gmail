export const DEMO_ACCOUNTS = [
  {
    id: 'personal',
    name: 'Skanda K N',
    email: 'skandakn13@gmail.com',
    initials: 'SK',
    avatarBg: '#1A73E8',
    storageUsedGb: 4.2,
    storageTotalGb: 15,
  },
  {
    id: 'work',
    name: 'Skanda K N (Work)',
    email: 'skanda@campus-lab.dev',
    initials: 'SW',
    avatarBg: '#188038',
    storageUsedGb: 11.8,
    storageTotalGb: 30,
  },
];

export const INITIAL_LABELS = [
  { id: 'work', name: 'Work', color: '#1A73E8', bg: '#E8F0FE', text: '#174EA6' },
  { id: 'school', name: 'School', color: '#188038', bg: '#E6F4EA', text: '#137333' },
  { id: 'finance', name: 'Finance', color: '#E37400', bg: '#FEF7E0', text: '#B06000' },
  { id: 'projects', name: 'Projects', color: '#9334E6', bg: '#F3E8FD', text: '#7627BB' },
  { id: 'travel', name: 'Travel', color: '#007B83', bg: '#E4F7FB', text: '#007B83' },
];

export const LABEL_COLOR_PRESETS = [
  { color: '#1A73E8', bg: '#E8F0FE', text: '#174EA6', label: 'Blue' },
  { color: '#188038', bg: '#E6F4EA', text: '#137333', label: 'Green' },
  { color: '#E37400', bg: '#FEF7E0', text: '#B06000', label: 'Amber' },
  { color: '#D93025', bg: '#FCE8E6', text: '#A50E0E', label: 'Red' },
  { color: '#9334E6', bg: '#F3E8FD', text: '#7627BB', label: 'Purple' },
  { color: '#007B83', bg: '#E4F7FB', text: '#007B83', label: 'Teal' },
  { color: '#5F6368', bg: '#F1F3F4', text: '#3C4043', label: 'Slate' },
];

export const CONTACTS = [
  { name: 'Infosys Springboard', email: 'noreplyinfyspringboard@infosys.com', avatarBg: '#5BB974' },
  { name: 'Team Unstop', email: 'noreply@unstop.com', avatarBg: '#5BB974' },
  { name: 'Dr. Elena Vance', email: 'e.vance@university.edu', avatarBg: '#0F766E' },
  { name: 'Marcus Chen', email: 'marcus.chen@gmail.com', avatarBg: '#1A73E8' },
  { name: 'Priya Patel', email: 'priya.patel@designlab.io', avatarBg: '#9334E6' },
  { name: 'Skanda K N', email: 'skandakn13@gmail.com', avatarBg: '#1A73E8' },
];

function buildInfosysSpringboardHtml(certTitle) {
  return `
    <div style="background:#050507;border:1px solid #2A2C30;border-radius:4px;overflow:hidden;max-width:560px;margin:2px auto;font-family:Roboto,Arial,sans-serif;">
      <div style="background:#00003B;padding:18px 20px 16px;">
        <div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
          <span style="color:#1976D2;font-size:26px;font-weight:700;letter-spacing:-0.5px;">Infosys</span>
          <span style="font-size:24px;font-weight:700;letter-spacing:-0.4px;background:linear-gradient(180deg,#1976D2 48%,#FF5722 52%);-webkit-background-clip:text;background-clip:text;color:transparent;">Springboard</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="display:inline-block;width:3px;height:15px;background:#1976D2;"></span>
          <span style="color:#FFFFFF;font-size:13.5px;font-weight:700;letter-spacing:0.6px;">INFOSYS SPRINGBOARD</span>
        </div>
      </div>

      <div style="background:#0A0A0C;padding:24px 20px 26px;color:#E8EAED;font-size:14.5px;line-height:1.62;">
        <p style="margin:0 0 18px;">Hi Skanda K N,</p>
        <p style="margin:0 0 18px;">
          Your certificate &quot;${certTitle}&quot; is <strong>ready to be downloaded</strong>. You can download it from
          <a href="#download-certificate" data-cert="${certTitle}" style="color:#14B8A6;text-decoration:none;font-weight:500;">here</a>.
        </p>
        <p style="margin:0 0 18px;">Have a great day!</p>
        <p style="margin:0 0 22px;">Thanks,<br/>Your Wingspan Team</p>
        <p style="margin:0;color:#D2D6DC;">
          Too many notifications? Click <a href="#unsubscribe" style="color:#14B8A6;text-decoration:none;">here</a> to unsubscribe.
        </p>
      </div>

      <div style="background:#00003B;padding:16px 12px;display:grid;grid-template-columns:1fr 1fr 1fr;align-items:center;text-align:center;color:#FFFFFF;font-size:13px;gap:8px;">
        <span>FAQ</span>
        <span style="line-height:1.25;">Manage<br/>Notifications</span>
        <span>Download App</span>
      </div>
    </div>
  `;
}

export const CATEGORY_BASELINE_BADGES = {
  social: 80,
  promotions: 11,
  updates: 7,
};

export const INITIAL_EMAILS = [
  // PRIMARY INBOX (Exact order matching reference screenshots)
  {
    id: 'msg-infy-1',
    accountId: 'personal',
    folder: 'inbox',
    category: 'primary',
    unread: false,
    starred: false,
    important: false,
    labels: [],
    subject: 'Your Certificate "Git & GitHub: Working with Git Repositories" is ready for download',
    snippet: 'INFOSYS SPRINGBOARD Hi Skanda K N, Your certificate "Git & GitHub: Working with Git Repositories" is ready to be downloaded.',
    smartReplies: [
      'Thank you, Wingspan Team!',
      'Downloaded, thanks!',
    ],
    messages: [
      {
        id: 'm-infy-1',
        fromName: 'noreplyinfyspringboard',
        fromEmail: 'noreplyinfyspringboard@infosys.com',
        to: 'Skanda K N <skandakn13@gmail.com>',
        timestamp: 'Dec 9, 2026, 4:15 PM',
        relativeTime: 'Yesterday',
        shortDate: '9 Dec',
        avatarColor: '#5BB974',
        avatarTextColor: '#0A2E14',
        bodyHtml: buildInfosysSpringboardHtml('Git & GitHub: Working with Git Repositories'),
        attachments: [],
      },
    ],
  },
  {
    id: 'msg-infy-2',
    accountId: 'personal',
    folder: 'inbox',
    category: 'primary',
    unread: true,
    starred: false,
    important: false,
    labels: [],
    subject: 'Your Certificate "Hands-On Version Control with Git" is ready for download',
    snippet: 'INFOSYS SPRINGBOARD Hi Skanda K N, Your certificate "Hands-On Version Control with Git" is ready to be downloaded.',
    smartReplies: [
      'Thank you!',
      'Certificate downloaded.',
    ],
    messages: [
      {
        id: 'm-infy-2',
        fromName: 'noreplyinfyspringboard',
        fromEmail: 'noreplyinfyspringboard@infosys.com',
        to: 'Skanda K N <skandakn13@gmail.com>',
        timestamp: 'Dec 9, 2026, 4:12 PM',
        relativeTime: 'Yesterday',
        shortDate: '9 Dec',
        avatarColor: '#5BB974',
        avatarTextColor: '#0A2E14',
        bodyHtml: buildInfosysSpringboardHtml('Hands-On Version Control with Git'),
        attachments: [],
      },
    ],
  },
  {
    id: 'msg-infy-3',
    accountId: 'personal',
    folder: 'inbox',
    category: 'primary',
    unread: false,
    starred: false,
    important: false,
    labels: [],
    subject: 'Your Certificate "Version control with GIT" is ready for download',
    snippet: 'INFOSYS SPRINGBOARD Hi Skanda K N, Your certificate "Version control with GIT" is ready to be downloaded.',
    smartReplies: [
      'Thank you, Wingspan Team!',
    ],
    messages: [
      {
        id: 'm-infy-3',
        fromName: 'noreplyinfyspringboard',
        fromEmail: 'noreplyinfyspringboard@infosys.com',
        to: 'Skanda K N <skandakn13@gmail.com>',
        timestamp: 'Dec 9, 2026, 4:08 PM',
        relativeTime: 'Yesterday',
        shortDate: '9 Dec',
        avatarType: 'silhouette',
        avatarColor: '#80848A',
        bodyHtml: buildInfosysSpringboardHtml('Version control with GIT'),
        attachments: [],
      },
    ],
  },
  {
    id: 'msg-unstop-1',
    accountId: 'personal',
    folder: 'inbox',
    category: 'primary',
    unread: true,
    starred: false,
    important: true,
    labels: ['school'],
    subject: 'Indian Army is hiring Engineers! Apply before Dec 20',
    snippet: 'Earn INR 75k per month · Technical Graduate Course & SSC Tech applications open for Engineering graduates.',
    smartReplies: [
      'Thanks for the alert!',
      'Checking eligibility details.',
    ],
    messages: [
      {
        id: 'm-unstop-1',
        fromName: 'Team Unstop',
        fromEmail: 'noreply@unstop.com',
        to: 'Skanda K N <skandakn13@gmail.com>',
        timestamp: 'Dec 8, 2026, 6:30 PM',
        relativeTime: '2 days ago',
        shortDate: '8 Dec',
        avatarColor: '#5BB974',
        avatarTextColor: '#0A2E14',
        bodyHtml: `<p>Hi Skanda K N,</p><p><strong>Indian Army is hiring!</strong></p><p>Earn INR 75k per month with Technical Graduate Course &amp; Short Service Commission Tech entry. Engineering final-year students and graduates can submit applications through Unstop.</p><ul><li>Stipend / Pay Scale: Level 10 (INR 75,000+ monthly benefits)</li><li>Deadline: Dec 20, 2026</li></ul>`,
        attachments: [],
      },
    ],
  },
  {
    id: 'msg-101',
    accountId: 'personal',
    folder: 'inbox',
    category: 'primary',
    unread: false,
    starred: true,
    important: true,
    labels: ['school'],
    subject: 'Final Project Milestone & Demo Schedule — Web Engineering',
    snippet: 'Great work on the Gmail mobile PWA replication! Your demo slot is confirmed for Room 312.',
    smartReplies: [
      'Thank you, Dr. Vance! Ready for the demo.',
      'Uploaded the final repository link.',
    ],
    messages: [
      {
        id: 'm-101-1',
        fromName: 'Skanda K N',
        fromEmail: 'skandakn13@gmail.com',
        to: 'Dr. Elena Vance <e.vance@university.edu>',
        timestamp: 'Dec 7, 2026, 4:15 PM',
        relativeTime: '3 days ago',
        shortDate: '7 Dec',
        avatarColor: '#1A73E8',
        bodyHtml: `<p>Hi Dr. Vance,</p><p>I have completed the dark-mode mobile PWA Gmail replica and pushed all code to GitHub. Ready for the walkthrough!</p><p>Best,<br/>Skanda K N</p>`,
        attachments: [],
      },
      {
        id: 'm-101-2',
        fromName: 'Dr. Elena Vance',
        fromEmail: 'e.vance@university.edu',
        to: 'Skanda K N <skandakn13@gmail.com>',
        timestamp: 'Dec 8, 2026, 11:40 AM',
        relativeTime: '2 days ago',
        shortDate: '8 Dec',
        avatarColor: '#0F766E',
        bodyHtml: `<p>Hi Skanda K N,</p><p>Excellent work! Your walkthrough is scheduled in <strong>Room 312</strong>. I've attached the evaluation rubric below.</p><p>Best regards,<br/>Dr. Elena Vance</p>`,
        attachments: [
          {
            id: 'att-1',
            name: 'Demo_Rubric_2026.pdf',
            size: '428 KB',
            type: 'pdf',
            previewText: 'Evaluation Rubric: Visual Fidelity (30%), Mobile PWA Experience (30%), Interactive State & Persistence (20%), Code Quality (20%).',
          },
        ],
      },
    ],
  },
  {
    id: 'msg-102',
    accountId: 'personal',
    folder: 'inbox',
    category: 'primary',
    unread: false,
    starred: true,
    important: false,
    labels: ['projects'],
    subject: '[skandakn/gmail] Main branch build & PWA checks passed',
    snippet: 'Production Vite build compiled cleanly with manifest.webmanifest, PNG icons, and offline service worker.',
    smartReplies: ['Awesome!'],
    messages: [
      {
        id: 'm-102-1',
        fromName: 'GitHub',
        fromEmail: 'notifications@github.com',
        to: 'Skanda K N <skandakn13@gmail.com>',
        timestamp: 'Dec 7, 2026, 9:20 AM',
        relativeTime: '3 days ago',
        shortDate: '7 Dec',
        avatarColor: '#4B5563',
        bodyHtml: `<p><strong>skandakn</strong> pushed to <code>main</code> in <code>skandakn/gmail</code>:</p><ul><li><code>vite build</code> — Passed</li><li><code>oxlint</code> — 0 warnings, 0 errors</li></ul>`,
        attachments: [],
      },
    ],
  },

  // SOCIAL (82 new baseline -> 80 + 2 unread = 82 new!)
  {
    id: 'msg-soc-1',
    accountId: 'personal',
    folder: 'inbox',
    category: 'social',
    unread: true,
    starred: false,
    important: false,
    labels: [],
    subject: 'Moiz.Yusuf Erinpuriwala on LinkedIn: Excited to share my Git & GitHub milestone!',
    snippet: 'Moiz.Yusuf Erinpuriwala and 14 connections commented on your post about open-source contributions.',
    smartReplies: [],
    messages: [
      {
        id: 'm-soc-1',
        fromName: 'Moiz.Yusuf Erinpuriwala',
        fromEmail: 'notifications@linkedin.example',
        to: 'Skanda K N <skandakn13@gmail.com>',
        timestamp: 'Dec 10, 2026, 1:05 PM',
        relativeTime: '9 hours ago',
        shortDate: '10 Dec',
        avatarColor: '#0A66C2',
        bodyHtml: `<p><strong>Moiz.Yusuf Erinpuriwala</strong> mentioned you on LinkedIn:</p><p>&quot;Congrats Skanda K N on completing the Infosys Springboard Git &amp; GitHub certifications!&quot;</p>`,
        attachments: [],
      },
    ],
  },
  {
    id: 'msg-soc-2',
    accountId: 'personal',
    folder: 'inbox',
    category: 'social',
    unread: true,
    starred: false,
    important: false,
    labels: [],
    subject: 'New replies in #frontend-builders from @kairo',
    snippet: 'Check out the Material You dark-mode tokens shared in your web engineering study channel.',
    smartReplies: [],
    messages: [
      {
        id: 'm-soc-2',
        fromName: 'Discord Community',
        fromEmail: 'noreply@discord.example',
        to: 'Skanda K N <skandakn13@gmail.com>',
        timestamp: 'Dec 9, 2026, 8:40 PM',
        relativeTime: '1 day ago',
        shortDate: '9 Dec',
        avatarColor: '#5865F2',
        bodyHtml: `<p><strong>@kairo</strong> replied in <code>#frontend-builders</code>: &quot;That dark mode Gmail PWA looks identical!&quot;</p>`,
        attachments: [],
      },
    ],
  },

  // PROMOTIONS (13 new baseline -> 11 + 2 unread = 13 new!)
  {
    id: 'msg-promo-1',
    accountId: 'personal',
    folder: 'inbox',
    category: 'promotions',
    unread: true,
    starred: false,
    important: false,
    labels: [],
    subject: 'myIQ — IQ Certificate and Official Cognitive Report Ready',
    snippet: 'Skanda K N, unlock your verified percentile score card and personalized reasoning insights.',
    smartReplies: [],
    messages: [
      {
        id: 'm-promo-1',
        fromName: 'myIQ',
        fromEmail: 'results@myiq.example',
        to: 'Skanda K N <skandakn13@gmail.com>',
        timestamp: 'Dec 10, 2026, 11:30 AM',
        relativeTime: '10 hours ago',
        shortDate: '10 Dec',
        avatarColor: '#188038',
        bodyHtml: `<p>Hi Skanda K N,</p><p>Your <strong>myIQ Certificate</strong> and cognitive breakdown report are ready to view.</p>`,
        attachments: [],
      },
    ],
  },
  {
    id: 'msg-promo-2',
    accountId: 'personal',
    folder: 'inbox',
    category: 'promotions',
    unread: true,
    starred: false,
    important: false,
    labels: [],
    subject: 'Figma Config Highlights: Variables 2.0 & Mobile UI Kits',
    snippet: 'Explore Material 3 dark mode tokens and responsive layout grids.',
    smartReplies: [],
    messages: [
      {
        id: 'm-promo-2',
        fromName: 'Figma',
        fromEmail: 'hello@figma.example',
        to: 'Skanda K N <skandakn13@gmail.com>',
        timestamp: 'Dec 9, 2026, 5:15 PM',
        relativeTime: '1 day ago',
        shortDate: '9 Dec',
        avatarColor: '#A259FF',
        bodyHtml: `<p>Build faster with multi-mode color variables for mobile and desktop interfaces.</p>`,
        attachments: [],
      },
    ],
  },

  // UPDATES (9 new baseline -> 7 + 2 unread = 9 new!)
  {
    id: 'msg-upd-1',
    accountId: 'personal',
    folder: 'inbox',
    category: 'updates',
    unread: true,
    starred: false,
    important: false,
    labels: ['finance'],
    subject: 'Skanda, happy savings on your fresh grocery basket!',
    snippet: 'Your bigbasket order #BB-44910 is scheduled for morning delivery between 7:00 AM and 8:00 AM.',
    smartReplies: [],
    messages: [
      {
        id: 'm-upd-1',
        fromName: 'bigbasket',
        fromEmail: 'orders@bigbasket.example',
        to: 'Skanda K N <skandakn13@gmail.com>',
        timestamp: 'Dec 9, 2026, 1:50 PM',
        relativeTime: '1 day ago',
        shortDate: '9 Dec',
        avatarColor: '#689F38',
        bodyHtml: `<p>Hi Skanda K N,</p><p><strong>Skanda, happy savings!</strong> You saved ₹240 on order <strong>#BB-44910</strong>. Delivery is scheduled for tomorrow morning 7:00 AM – 8:00 AM.</p>`,
        attachments: [],
      },
    ],
  },
  {
    id: 'msg-upd-2',
    accountId: 'personal',
    folder: 'inbox',
    category: 'updates',
    unread: true,
    starred: false,
    important: false,
    labels: ['projects'],
    subject: 'Infosys Springboard Progress Summary — 3 Certificates Issued',
    snippet: 'Congratulations Skanda K N! All 3 Git & Version Control courses completed this week.',
    smartReplies: [],
    messages: [
      {
        id: 'm-upd-2',
        fromName: 'Infosys Springboard Updates',
        fromEmail: 'updates@infosys.example',
        to: 'Skanda K N <skandakn13@gmail.com>',
        timestamp: 'Dec 8, 2026, 7:15 PM',
        relativeTime: '2 days ago',
        shortDate: '8 Dec',
        avatarColor: '#1976D2',
        bodyHtml: `<p>Hi Skanda K N,</p><p>Your weekly learning summary shows 3 completed courses and verified certificates ready for download.</p>`,
        attachments: [],
      },
    ],
  },

  // SENT
  {
    id: 'msg-201',
    accountId: 'personal',
    folder: 'sent',
    category: 'primary',
    unread: false,
    starred: false,
    important: false,
    labels: ['school'],
    subject: 'Assignment Submission — Gmail Dark Mode Mobile PWA',
    snippet: 'Submitted repository link https://github.com/skandakn/gmail for evaluation.',
    smartReplies: [],
    messages: [
      {
        id: 'm-201-1',
        fromName: 'Skanda K N',
        fromEmail: 'skandakn13@gmail.com',
        to: 'Dr. Elena Vance <e.vance@university.edu>',
        timestamp: 'Dec 9, 2026, 9:45 PM',
        relativeTime: '1 day ago',
        shortDate: '9 Dec',
        avatarColor: '#1A73E8',
        bodyHtml: `<p>Hi Dr. Vance,</p><p>Please find my Gmail Dark Mode Progressive Web App submission.</p><p>Regards,<br/>Skanda K N</p>`,
        attachments: [],
      },
    ],
  },

  // DRAFTS
  {
    id: 'msg-301',
    accountId: 'personal',
    folder: 'drafts',
    category: 'primary',
    unread: false,
    starred: false,
    important: false,
    labels: [],
    draftTo: 'marcus.chen@gmail.com',
    subject: 'Git & GitHub Study Notes + Certificate Links',
    snippet: 'Hey Marcus, sharing my summary notes from the Infosys Springboard Git modules...',
    smartReplies: [],
    messages: [
      {
        id: 'm-301-1',
        fromName: 'Skanda K N',
        fromEmail: 'skandakn13@gmail.com',
        to: 'marcus.chen@gmail.com',
        timestamp: 'Dec 10, 2026, 1:10 PM',
        relativeTime: '9 hours ago',
        shortDate: '10 Dec',
        avatarColor: '#1A73E8',
        bodyHtml: `<p>Hey Marcus,</p><p>Sharing my summary notes from the Infosys Springboard Git &amp; Version Control modules.</p><p>— Skanda K N</p>`,
        attachments: [],
      },
    ],
  },

  // SNOOZED
  {
    id: 'msg-401',
    accountId: 'personal',
    folder: 'snoozed',
    category: 'primary',
    unread: false,
    starred: false,
    important: false,
    snoozeUntil: 'Tomorrow, 8:00 AM',
    labels: ['school'],
    subject: 'Reminder: Upload Unstop Indian Army application documents',
    snippet: 'Remember to verify degree transcript PDF before Dec 20 deadline.',
    smartReplies: [],
    messages: [
      {
        id: 'm-401-1',
        fromName: 'Skanda K N',
        fromEmail: 'skandakn13@gmail.com',
        to: 'skandakn13@gmail.com',
        timestamp: 'Dec 8, 2026, 9:00 AM',
        relativeTime: '2 days ago',
        shortDate: 'Snoozed: Tomorrow',
        avatarColor: '#1A73E8',
        bodyHtml: `<p>Reminder to review documents before submitting application on Unstop.</p>`,
        attachments: [],
      },
    ],
  },

  // SPAM
  {
    id: 'msg-501',
    accountId: 'personal',
    folder: 'spam',
    category: 'primary',
    unread: true,
    starred: false,
    important: false,
    labels: [],
    subject: 'URGENT!! You Won a Gold-Plated Espresso Bot — Claim Now',
    snippet: 'Congratulations lucky winner! Reply within 2 hours to claim your prize.',
    smartReplies: [],
    messages: [
      {
        id: 'm-501-1',
        fromName: 'PrizeBot Promotions',
        fromEmail: 'promo@suspicious-giveaway.invalid',
        to: 'Skanda K N <skandakn13@gmail.com>',
        timestamp: 'Dec 9, 2026, 3:12 AM',
        relativeTime: '1 day ago',
        shortDate: '9 Dec',
        avatarColor: '#B06000',
        bodyHtml: `<p>CONGRATULATIONS!! You have been randomly selected in our global giveaway.</p>`,
        attachments: [],
      },
    ],
  },

  // TRASH
  {
    id: 'msg-601',
    accountId: 'personal',
    folder: 'trash',
    category: 'primary',
    unread: false,
    starred: false,
    important: false,
    labels: [],
    subject: 'Old Newsletter: November Campus Events Archive',
    snippet: 'Archive summary of November workshops and coding nights.',
    smartReplies: [],
    messages: [
      {
        id: 'm-601-1',
        fromName: 'Student Union',
        fromEmail: 'events@university.edu',
        to: 'Skanda K N <skandakn13@gmail.com>',
        timestamp: 'Nov 28, 2026, 12:00 PM',
        relativeTime: '12 days ago',
        shortDate: '28 Nov',
        avatarColor: '#5F6368',
        bodyHtml: `<p>Archive summary of November campus workshops.</p>`,
        attachments: [],
      },
    ],
  },

  // WORK ACCOUNT SAMPLE EMAILS
  {
    id: 'msg-w1',
    accountId: 'work',
    folder: 'inbox',
    category: 'primary',
    unread: true,
    starred: true,
    important: true,
    labels: ['work', 'projects'],
    subject: 'Q1 Design System Roadmap & Dark Mode Audit',
    snippet: 'Hi Skanda K N, let us review contrast ratios across dark mode PWA components.',
    smartReplies: ['Reviewing contrast matrix today!'],
    messages: [
      {
        id: 'm-w1-1',
        fromName: 'Priya Patel',
        fromEmail: 'priya.patel@designlab.io',
        to: 'Skanda K N <skanda@campus-lab.dev>',
        timestamp: 'Dec 10, 2026, 1:15 PM',
        relativeTime: '9 hours ago',
        shortDate: '10 Dec',
        avatarColor: '#9334E6',
        bodyHtml: `<p>Hi Skanda K N,</p><p>Let's review the Material You dark-mode tokens and PWA responsiveness before Friday's freeze.</p><p>— Priya</p>`,
        attachments: [],
      },
    ],
  },
];

export const INITIAL_COMPANION_DATA = {
  events: [
    { id: 'ev-1', time: '2:30 PM', title: 'Web Engineering Gmail PWA Demo', location: 'Room 312', color: '#1A73E8' },
    { id: 'ev-2', time: '5:00 PM', title: 'Git & GitHub Lab Review', location: 'Google Meet', color: '#188038' },
  ],
  notes: [
    { id: 'note-1', title: 'Infosys Springboard Certs', text: '1. Git & GitHub\n2. Hands-On Version Control with Git\n3. Version control with GIT', color: '#FEF7E0' },
  ],
  tasks: [
    { id: 'task-1', title: 'Download Git & GitHub certificate PDF', done: false },
    { id: 'task-2', title: 'Push Gmail Dark Mode PWA to GitHub', done: true },
  ],
};
