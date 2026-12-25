import { createSlice } from '@reduxjs/toolkit';

export const DEFAULT_GENERAL_SETTINGS = {
  applicationName: 'EduVora',
  applicationTagline: 'Learn • Grow • Earn',
  applicationUrl: 'https://eduvora.co.in',
  supportEmail: 'support@eduvora.co.in',
  applicationStatus: 'Active',
  defaultLanguage: 'English',
  defaultCountry: 'India',
  defaultCurrency: 'INR (₹)',
  defaultTimezone: 'Asia/Kolkata (GMT+05:30)',
  dateFormat: 'DD/MM/YYYY',
  timeFormat: '12 Hour (HH:MM AM/PM)',
  defaultPaginationSize: '10',
  financialYearStart: 'April',
};

export const DEFAULT_BRANDING_SETTINGS = {
  companyLogoUrl: '',
  faviconUrl: '',
  emailLogoUrl: '',
  companyName: 'EduVora',
  legalCompanyName: 'EduVora Learning Private Limited',
  registrationNo: 'U72900MH2026PTC123456',
  gstin: '27ABCDE1234F1Z5',
  pan: 'ABCDE1234F',
  registeredAddress:
    'A-502, Skyline Business Park,\nKopar Khairane, Navi Mumbai – 400709,\nMaharashtra, India',
  primaryColour: '#6200EE',
  secondaryColour: '#F97316',
  accentColour: '#16A34A',
  backgroundColour: '#101C35',
  invoicePrefix: 'EV',
  invoiceFooter:
    'This is a system generated invoice from EduVora. For any queries, contact our support.',
  authorizedSignatory: 'Subham Chakrabortty',
  designation: 'Founder & Director',
  supportEmail: 'support@eduvora.co.in',
  contactNumber: '+91 98765 43210',
  linkedinUrl: 'https://www.linkedin.com/company/eduvora',
  instagramUrl: 'https://www.instagram.com/eduvora',
  facebookUrl: 'https://www.facebook.com/eduvora',
  youtubeUrl: 'https://www.youtube.com/@eduvora',
  copyrightText: '© 2026 EduVora. All Rights Reserved.',
  website: 'https://eduvora.co.in',
};

export const DEFAULT_AUTH_SETTINGS = {
  allowNewRegistration: true,
  referralCodeMandatory: true,
  emailOtpVerification: true,
  mobileNumberOptional: false,
  googleLogin: true,
  microsoftLogin: true,
  emailPasswordLogin: false,
  otpExpiryMinutes: '5',
  otpResendSeconds: '60',
  maxOtpAttempts: '5',
  maxLoginAttempts: '5',
  accountLockoutMinutes: '15',
  sessionTimeoutMinutes: '30',
  rememberMe: true,
  minPasswordLength: '8',
  requireUppercase: true,
  requireLowercase: true,
  requireNumber: true,
  requireSpecialChar: true,
  adminMfaEnabled: true,
  mfaMethod: 'Email OTP',
  mfaOtpExpiryMinutes: '5',
};

export const DEFAULT_NETWORK_SETTINGS = {
  planType: 'Fixed Level',
  networkDepth: '2',
  referralCodeMandatory: true,
  referralCodeFormat: 'Alphanumeric',
  referralCodeLength: '8',
  allowCustomReferralCode: false,
  referralLinkEncryption: true,
  enableReferralCommission: true,
  level1CommissionType: 'Percentage',
  level1CommissionValue: '10.00',
  level2CommissionType: 'Percentage',
  level2CommissionValue: '5.00',
  activationBasis: 'Package Purchase',
  activationTime: 'Immediate (After Payment Success)',
  includeOnlyActiveUsers: true,
  showGenealogyTree: true,
  maxTreeDepthUserView: '2 Levels',
  showLevelWiseCount: true,
  showTeamGrowthMetrics: true,
  preventSelfReferral: true,
  preventCircularReferral: true,
  includeInactiveInReports: false,
};

export const DEFAULT_FINANCIAL_SETTINGS = {
  defaultCurrency: 'INR (₹)',
  currencyPosition: 'Before Amount (₹1,000)',
  decimalPlaces: '2',
  fyStartMonth: 'April',
  fyEndMonth: 'March',
  applyGst: true,
  gstRate: '18.00',
  tdsApplicable: true,
  tdsRate: '5.00',
  minWithdrawalAmount: '1,000.00',
  maxWithdrawalAmount: '50,000.00',
  dailyWithdrawalLimit: '1',
  withdrawalProcessingTime: '1 – 3 Business Days',
  autoApprovalWithinLimit: false,
  platformFeePurchase: '0.00',
  withdrawalProcessingFee: '0.00',
  chargeGstOnPlatformFee: true,
  chargeGstOnWithdrawalFee: true,
  enableWalletSystem: true,
  allowPartialWithdrawal: true,
  minWalletBalance: '0.00',
  refundToWallet: true,
};

export const DEFAULT_PAYMENT_SETTINGS = {
  activeGatewayId: 'cashfree',
  gateways: [
    {
      id: 'cashfree',
      name: 'Cashfree',
      badge: 'CF',
      isPrimary: true,
      active: true,
      environment: 'Production',
      appId: 'CF_PROD_APP_894210',
      secretKey: '',
      apiVersion: 'v2023-08-01',
      webhookSecret: '',
      webhookUrl: 'https://api.eduvora.co.in/api/payment/cashfree/webhook',
      returnSuccessUrl: 'https://eduvora.co.in/payment/success',
      returnFailureUrl: 'https://eduvora.co.in/payment/failure',
    },
  ],
  enableOnlinePayments: true,
  allowPendingPayments: true,
  allowReattemptSameLink: true,
  autoActivatePackage: true,
  autoCreateOrder: true,
  defaultPaymentMode: 'Online (Gateway)',
  paymentValidityHours: '24',
  paymentRetryLimit: '3',
  capturePayment: 'Auto (Webhook)',
};

export const DEFAULT_EMAIL_NOTIFICATION_SETTINGS = {
  emailProvider: 'AWS SES',
  region: 'Asia Pacific (Mumbai) – ap-south-1',
  smtpHost: 'email-smtp.ap-south-1.amazonaws.com',
  port: '587',
  security: 'STARTTLS',
  smtpUsername: 'ses-smtp-demo-user',
  smtpPassword: '',
  senderEmail: 'no-reply@eduvora.co.in',
  senderName: 'EduVora',
  domain: 'eduvora.co.in',
  mailFromDomain: 'no-reply@eduvora.co.in',
  userAccountNotifs: true,
  referralNetworkNotifs: true,
  kycNotifs: true,
  packageOrderNotifs: true,
  paymentTxNotifs: true,
  commissionWalletNotifs: true,
  retryAttempts: '3 Attempts',
  retryInterval: '5 Minutes',
  bounceHandling: 'Mark as Invalid',
  unsubscribeLink: true,
  templates: [
    {
      id: 1,
      eventName: 'User Registration (Welcome)',
      subject: 'Welcome to EduVora!',
      status: 'Active',
      lastUpdated: '12 Dec 2026, 10:24 AM',
      body: 'Hi {{name}}, welcome to EduVora! Your learning & earning journey starts now.',
    },
    {
      id: 2,
      eventName: 'Email OTP',
      subject: 'Your EduVora Verification Code',
      status: 'Active',
      lastUpdated: '12 Dec 2026, 10:25 AM',
      body: 'Use OTP {{otp}} to verify your EduVora account. Valid for 5 minutes.',
    },
    {
      id: 3,
      eventName: 'Forgot Password OTP',
      subject: 'Reset Your EduVora Password',
      status: 'Active',
      lastUpdated: '11 Dec 2026, 06:40 PM',
      body: 'Your password reset OTP is {{otp}}. Do not share it with anyone.',
    },
    {
      id: 4,
      eventName: 'Password Reset Success',
      subject: 'Your Password Has Been Reset',
      status: 'Active',
      lastUpdated: '11 Dec 2026, 06:42 PM',
      body: 'Your EduVora account password was successfully updated.',
    },
    {
      id: 5,
      eventName: 'KYC Submission',
      subject: 'Your KYC Has Been Submitted',
      status: 'Active',
      lastUpdated: '10 Dec 2026, 04:10 PM',
      body: 'We have received your KYC documents and will verify them within 1–2 business days.',
    },
    {
      id: 6,
      eventName: 'Package Purchase Confirmation',
      subject: 'Your EduVora Package Is Active',
      status: 'Active',
      lastUpdated: '09 Dec 2026, 03:15 PM',
      body: 'Thank you for purchasing {{packageName}}. Your course library is now unlocked.',
    },
  ],
  emailStats: {
    sent: 12450,
    delivered: 12320,
    bounced: 92,
    failed: 38,
  },
};

export const DEFAULT_SECURITY_SETTINGS = {
  roles: [
    { id: 'role-1', role: 'Super Admin', users: 1, accessLevel: 'Full System Access', status: 'Active' },
    { id: 'role-2', role: 'Support', users: 4, accessLevel: 'Limited (User Support)', status: 'Active' },
    { id: 'role-3', role: 'User', users: 12560, accessLevel: 'End User Access', status: 'Active' },
  ],
  mfaEnabled: true,
  accountLockout: true,
  maxFailedLoginAttempts: '5',
  accountLockoutDuration: '15 Minutes',
  passwordChangeByAdmin: true,
  loginMethods: {
    emailPassword: true,
    google: false,
    microsoft: false,
  },
  minPasswordLength: '8 Characters',
  requireUppercase: true,
  requireLowercase: true,
  requireNumber: true,
  requireSpecial: true,
  passwordExpiry: '90 Days',
  preventPasswordReuse: '5 Passwords',
  passwordResetTokenExpiry: '15 Minutes',
  userSessionTimeout: '30 Minutes',
  adminSessionTimeout: '15 Minutes',
  maxConcurrentSessions: '3',
  allowMultiDeviceLogin: true,
  forceLogoutOnPasswordChange: true,
  ipRestriction: true,
  accessMode: 'Allow Only Listed IPs',
  allowedIps: ['103.21.58.0/24', '14.139.180.25'],
  loginAuditLogging: true,
  criticalActionLogging: true,
  suspiciousLoginAlerts: true,
  emailAlertToAdmin: true,
  enforceHttps: true,
  secureCookies: true,
  cookieSameSite: 'Strict',
  dataEncryptionAtRest: true,
  stepUpWithdrawal: true,
  stepUpBankChanges: true,
  stepUpProfileUpdates: true,
};

export const DEFAULT_MASTER_DATA_SETTINGS = {
  activeCategory: 'packages',
  masters: {
    packages: [
      {
        id: 'PKG001',
        code: 'PKG001',
        name: 'Starter',
        value: '₹ 999',
        numericValue: '999',
        status: 'Active',
        sortOrder: 1,
        validity: 'Lifetime',
        features: [
          'Access to selected E-Books',
          'Audio version of E-Books',
          'Level 1 & Level 2 referral commission',
          'Eligible for ranks and achievements',
          'Wallet earnings and withdrawal',
        ],
      },
      {
        id: 'PKG002',
        code: 'PKG002',
        name: 'Learner',
        value: '₹ 2,999',
        numericValue: '2,999',
        status: 'Active',
        sortOrder: 2,
        validity: 'Lifetime',
        features: [
          'Expanded E-Book & Audio Library',
          'Level 1 & Level 2 referral commission',
          'Eligible for ranks and achievements',
          'Priority learner support',
        ],
      },
      {
        id: 'PKG003',
        code: 'PKG003',
        name: 'Pro',
        value: '₹ 5,999',
        numericValue: '5,999',
        status: 'Active',
        sortOrder: 3,
        validity: 'Lifetime',
        features: [
          'Full Pro E-Book & Audiobook Access',
          'Enhanced commission tier eligibility',
          'Fast-track rank qualification support',
          'Wallet earnings and withdrawal',
        ],
      },
      {
        id: 'PKG004',
        code: 'PKG004',
        name: 'Elite',
        value: '₹ 9,999',
        numericValue: '9,999',
        status: 'Active',
        sortOrder: 4,
        validity: 'Lifetime',
        features: [
          'All EduVora Premium E-Books & Audio',
          'Maximum commission & rank eligibility',
          'Dedicated mentorship & VIP recognition',
          'Instant wallet payouts access',
        ],
      },
    ],
    ranks: [
      { id: 'RNK001', code: 'RNK001', name: 'Bronze', value: '5 Referrals', numericValue: '5', status: 'Active', sortOrder: 1, validity: 'Permanent', features: ['Bronze badge & certificate', 'Rank achievement bonus ₹500'] },
      { id: 'RNK002', code: 'RNK002', name: 'Silver', value: '15 Referrals', numericValue: '15', status: 'Active', sortOrder: 2, validity: 'Permanent', features: ['Silver badge & leaderboard visibility', 'Rank achievement bonus ₹2,000'] },
      { id: 'RNK003', code: 'RNK003', name: 'Gold', value: '35 Referrals', numericValue: '35', status: 'Active', sortOrder: 3, validity: 'Permanent', features: ['Gold leadership recognition', 'Rank achievement bonus ₹5,000'] },
      { id: 'RNK004', code: 'RNK004', name: 'Platinum', value: '75 Referrals', numericValue: '75', status: 'Active', sortOrder: 4, validity: 'Permanent', features: ['Platinum Summit invite', 'Rank achievement bonus ₹15,000'] },
    ],
    achievements: [
      { id: 'ACH001', code: 'ACH001', name: 'First Sale', value: '₹ 250 Bonus', numericValue: '250', status: 'Active', sortOrder: 1, validity: 'One-Time', features: ['Awarded on first verified referral', 'Auto-credited to wallet'] },
      { id: 'ACH002', code: 'ACH002', name: 'Fast Starter', value: '₹ 1,000 Bonus', numericValue: '1,000', status: 'Active', sortOrder: 2, validity: '30 Days', features: ['5 direct active referrals in 30 days', 'Unlocked automatically'] },
      { id: 'ACH003', code: 'ACH003', name: 'Team Builder', value: '₹ 3,500 Bonus', numericValue: '3,500', status: 'Active', sortOrder: 3, validity: 'Ongoing', features: ['25 active network members across L1 + L2'] },
    ],
    commissions: [
      { id: 'COM001', code: 'COM001', name: 'Level 1 Direct Commission', value: '10.00%', numericValue: '10%', status: 'Active', sortOrder: 1, validity: 'Active Plan', features: ['Triggered immediately on package purchase', 'Applies to Level 1 sponsor'] },
      { id: 'COM002', code: 'COM002', name: 'Level 2 Indirect Commission', value: '5.00%', numericValue: '5%', status: 'Active', sortOrder: 2, validity: 'Active Plan', features: ['Triggered on Level 2 referral purchase', 'Supports GST/TDS deduction rules'] },
    ],
    kycDocs: [
      { id: 'KYC001', code: 'KYC001', name: 'PAN Card', value: 'Mandatory', numericValue: 'Mandatory', status: 'Active', sortOrder: 1, validity: 'Lifetime', features: ['10-character PAN verification', 'Required for TDS compliance'] },
      { id: 'KYC002', code: 'KYC002', name: 'Aadhaar Card', value: 'Mandatory', numericValue: 'Mandatory', status: 'Active', sortOrder: 2, validity: 'Lifetime', features: ['Identity and address verification', 'Front & back upload supported'] },
      { id: 'KYC003', code: 'KYC003', name: 'Cancelled Cheque / Passbook', value: 'Optional', numericValue: 'Optional', status: 'Active', sortOrder: 3, validity: 'Lifetime', features: ['Supports bank account ownership verification'] },
    ],
    banks: [
      { id: 'BNK001', code: 'BNK001', name: 'HDFC Bank', value: 'HDFC', numericValue: 'HDFC', status: 'Active', sortOrder: 1, validity: 'IMPS / NEFT', features: ['Instant IMPS payout settlement supported', 'IFSC prefix HDFC0'] },
      { id: 'BNK002', code: 'BNK002', name: 'State Bank of India', value: 'SBIN', numericValue: 'SBIN', status: 'Active', sortOrder: 2, validity: 'IMPS / NEFT', features: ['Pan-India NEFT/IMPS supported', 'IFSC prefix SBIN0'] },
      { id: 'BNK003', code: 'BNK003', name: 'ICICI Bank', value: 'ICIC', numericValue: 'ICIC', status: 'Active', sortOrder: 3, validity: 'IMPS / NEFT', features: ['Auto-verified penny drop compatible', 'IFSC prefix ICIC0'] },
    ],
    countries: [
      { id: 'LOC001', code: 'IN-MH', name: 'Maharashtra (India)', value: 'GST State Code 27', numericValue: '27', status: 'Active', sortOrder: 1, validity: 'Active', features: ['CGST + SGST applicability for intra-state invoices'] },
      { id: 'LOC002', code: 'IN-DL', name: 'Delhi (India)', value: 'GST State Code 07', numericValue: '07', status: 'Active', sortOrder: 2, validity: 'Active', features: ['IGST applicability for inter-state invoices'] },
      { id: 'LOC003', code: 'IN-KA', name: 'Karnataka (India)', value: 'GST State Code 29', numericValue: '29', status: 'Active', sortOrder: 3, validity: 'Active', features: ['Full regional delivery and payout support'] },
    ],
    cities: [
      { id: 'CTY001', code: 'MUM', name: 'Mumbai / Navi Mumbai', value: 'Maharashtra', numericValue: 'Maharashtra', status: 'Active', sortOrder: 1, validity: 'Tier 1', features: ['Primary operational hub'] },
      { id: 'CTY002', code: 'BLR', name: 'Bengaluru', value: 'Karnataka', numericValue: 'Karnataka', status: 'Active', sortOrder: 2, validity: 'Tier 1', features: ['High-growth learner cluster'] },
      { id: 'CTY003', code: 'DEL', name: 'New Delhi', value: 'Delhi NCR', numericValue: 'Delhi NCR', status: 'Active', sortOrder: 3, validity: 'Tier 1', features: ['NCR regional hub'] },
    ],
    others: [
      { id: 'OTH001', code: 'OTH001', name: 'INR Currency Unit', value: '₹ (INR)', numericValue: 'INR', status: 'Active', sortOrder: 1, validity: 'System', features: ['Base accounting currency across ledgers and payouts'] },
      { id: 'OTH002', code: 'OTH002', name: 'Support Ticket SLA', value: '24 Hours', numericValue: '24h', status: 'Active', sortOrder: 2, validity: 'Standard', features: ['Default response SLA for verification queries'] },
    ],
  },
};

export const DEFAULT_MAINTENANCE_SETTINGS = {
  maintenanceMode: false,
  maintenanceMessage:
    "EduVora is temporarily under maintenance. We'll be back shortly. Thank you for your patience.",
  announcements: [
    {
      id: 1,
      title: 'Scheduled Maintenance',
      type: 'Maintenance',
      status: 'Active',
      from: '14 Dec 2026',
      to: '14 Dec 2026',
      message: 'Database indexing and system maintenance between 02:00 AM and 04:00 AM IST.',
    },
    {
      id: 2,
      title: 'New Package Launched',
      type: 'Information',
      status: 'Active',
      from: '10 Dec 2026',
      to: '20 Dec 2026',
      message: 'Explore our updated E-Book and Audiobook bundles in the Learning Catalog.',
    },
  ],
  features: [
    { id: 1, key: 'userRegistration', name: 'User Registration', description: 'Allow new user registration on the platform.', enabled: true },
    { id: 2, key: 'packagePurchase', name: 'Package Purchase', description: 'Enable package selection and online payment.', enabled: true },
    { id: 3, key: 'referralNetwork', name: 'Referral & Network', description: 'Allow referral, network view and genealogy.', enabled: true },
    { id: 4, key: 'commissionEarning', name: 'Commission Earning', description: 'Enable commission calculation and credit.', enabled: true },
    { id: 5, key: 'walletWithdrawal', name: 'Wallet & Withdrawal', description: 'Allow wallet usage and withdrawal requests.', enabled: true },
    { id: 6, key: 'payoutRequests', name: 'Payout Requests', description: 'Enable users to raise payout requests.', enabled: true },
    { id: 7, key: 'ranksAchievements', name: 'Ranks & Achievements', description: 'Show ranks, achievements and progress.', enabled: true },
    { id: 8, key: 'kycVerification', name: 'KYC Verification', description: 'Enable KYC submission and verification.', enabled: true },
    { id: 9, key: 'emailNotifications', name: 'Notifications (Email)', description: 'Send system and transactional emails.', enabled: true },
  ],
  scheduledMaintenance: {
    title: 'Database Optimization',
    startDateTime: '14 Dec 2026, 02:00 AM',
    endDateTime: '14 Dec 2026, 04:00 AM',
    status: 'Scheduled',
  },
  autoPackageActivation: true,
  autoCommissionCalculation: true,
  autoRankUpdate: true,
  allowWithdrawalRequests: true,
  enableLeadCapture: false,
  enableSubscription: false,
  enableSupportModule: false,
  enableApiAccess: false,
  recentChanges: [
    {
      id: 1,
      details: 'Maintenance mode disabled',
      category: 'Maintenance',
      updatedBy: 'Admin User',
      dateTime: '12 Dec 2026, 10:24 AM',
    },
    {
      id: 2,
      details: 'Package Purchase feature enabled',
      category: 'Feature Control',
      updatedBy: 'Admin User',
      dateTime: '10 Dec 2026, 04:15 PM',
    },
    {
      id: 3,
      details: 'Scheduled maintenance added – Database Optimization',
      category: 'Scheduled Maintenance',
      updatedBy: 'Admin User',
      dateTime: '08 Dec 2026, 11:30 AM',
    },
  ],
};

const DEFAULT_CONFIG_HISTORY = [
  {
    id: 'CFG-20261212-0001',
    changedOn: '12 Dec 2026, 10:24 AM',
    module: 'Maintenance',
    configuration: 'Maintenance Mode',
    summary: 'Maintenance mode enabled',
    changeType: 'Update',
    changedBy: 'Admin User',
    previousValue: 'Off',
    newValue: 'On',
    details: 'Platform maintenance mode was enabled with a custom message.',
    ipAddress: '103.82.12.45',
  },
  {
    id: 'CFG-20261212-0002',
    changedOn: '12 Dec 2026, 09:50 AM',
    module: 'System Announcement',
    configuration: 'Scheduled Maintenance Banner',
    summary: 'Added: Scheduled Maintenance',
    changeType: 'Add',
    changedBy: 'Admin User',
    previousValue: '—',
    newValue: 'Active (14 Dec 2026)',
    details: 'Added system-wide announcement banner for scheduled maintenance window.',
    ipAddress: '103.82.12.45',
  },
  {
    id: 'CFG-20261211-0003',
    changedOn: '11 Dec 2026, 06:15 PM',
    module: 'Feature Control',
    configuration: 'Lead Capture (Future)',
    summary: 'Disabled: Lead Capture (Future)',
    changeType: 'Deactivate',
    changedBy: 'Admin User',
    previousValue: 'Enabled',
    newValue: 'Disabled',
    details: 'Disabled pre-release Lead Capture flag in production environment.',
    ipAddress: '103.82.12.45',
  },
  {
    id: 'CFG-20261211-0004',
    changedOn: '11 Dec 2026, 04:32 PM',
    module: 'Email & Notification',
    configuration: 'SMTP Service (AWS SES)',
    summary: 'Updated: SMTP configuration (AWS SES)',
    changeType: 'Update',
    changedBy: 'Admin User',
    previousValue: 'Port 465 / TLS',
    newValue: 'Port 587 / STARTTLS',
    details: 'Updated AWS SES Mumbai endpoint and STARTTLS delivery configuration.',
    ipAddress: '103.82.12.45',
  },
  {
    id: 'CFG-20261210-0005',
    changedOn: '10 Dec 2026, 02:10 PM',
    module: 'Security & Access',
    configuration: 'Max Failed Login Attempts',
    summary: 'Updated: Login attempt limit (5)',
    changeType: 'Update',
    changedBy: 'Admin User',
    previousValue: '10 Attempts',
    newValue: '5 Attempts',
    details: 'Tightened brute-force account lockout threshold to 5 failed attempts.',
    ipAddress: '14.139.180.25',
  },
  {
    id: 'CFG-20261210-0006',
    changedOn: '10 Dec 2026, 11:05 AM',
    module: 'Master Data',
    configuration: 'Bank Master Entry',
    summary: 'Added: Bank - HDFC Bank',
    changeType: 'Add',
    changedBy: 'Admin User',
    previousValue: '—',
    newValue: 'HDFC Bank (Active)',
    details: 'Added HDFC Bank to approved IMPS/NEFT settlement banks.',
    ipAddress: '14.139.180.25',
  },
  {
    id: 'CFG-20261209-0007',
    changedOn: '09 Dec 2026, 05:48 PM',
    module: 'Payment Gateway',
    configuration: 'Cashfree Webhook Endpoint',
    summary: 'Updated: Cashfree webhook URL',
    changeType: 'Update',
    changedBy: 'Admin User',
    previousValue: 'Staging Webhook URL',
    newValue: 'https://api.eduvora.co.in/api/payment/cashfree/webhook',
    details: 'Switched Cashfree payment webhook URL to verified production HTTPS endpoint.',
    ipAddress: '103.82.12.45',
  },
  {
    id: 'CFG-20261209-0008',
    changedOn: '09 Dec 2026, 03:20 PM',
    module: 'System Configuration',
    configuration: 'Auto Commission Calculation',
    summary: 'Enabled: Auto Commission Calculation',
    changeType: 'Update',
    changedBy: 'Admin User',
    previousValue: 'Off',
    newValue: 'On',
    details: 'Enabled automatic Level 1 and Level 2 commission calculation upon payment webhook.',
    ipAddress: '103.82.12.45',
  },
  {
    id: 'CFG-20261208-0009',
    changedOn: '08 Dec 2026, 04:11 PM',
    module: 'KYC Settings',
    configuration: 'PAN Verification Rule',
    summary: 'Updated: PAN as mandatory',
    changeType: 'Update',
    changedBy: 'Admin User',
    previousValue: 'Optional',
    newValue: 'Mandatory',
    details: 'Required PAN document verification before payout requests.',
    ipAddress: '14.139.180.25',
  },
  {
    id: 'CFG-20261208-0010',
    changedOn: '08 Dec 2026, 11:30 AM',
    module: 'Feature Control',
    configuration: 'Audio Playback Module',
    summary: 'Enabled: Audio Playback',
    changeType: 'Update',
    changedBy: 'Admin User',
    previousValue: 'Disabled',
    newValue: 'Enabled',
    details: 'Activated audiobook playback access for active package holders.',
    ipAddress: '103.82.12.45',
  },
];

const initialState = {
  general: {
    ...DEFAULT_GENERAL_SETTINGS,
    lastUpdated: '12 Dec 2026, 10:24 AM',
    updatedBy: 'Admin User',
  },
  branding: {
    ...DEFAULT_BRANDING_SETTINGS,
    lastUpdated: '12 Dec 2026, 10:24 AM',
    updatedBy: 'Admin User',
  },
  auth: {
    ...DEFAULT_AUTH_SETTINGS,
    lastUpdated: '12 Dec 2026, 10:24 AM',
    updatedBy: 'Admin User',
  },
  network: {
    ...DEFAULT_NETWORK_SETTINGS,
    lastUpdated: '12 Dec 2026, 10:24 AM',
    updatedBy: 'Admin User',
  },
  financial: {
    ...DEFAULT_FINANCIAL_SETTINGS,
    lastUpdated: '12 Dec 2026, 10:24 AM',
    updatedBy: 'Admin User',
  },
  payments: {
    ...DEFAULT_PAYMENT_SETTINGS,
    lastUpdated: '12 Dec 2026, 10:24 AM',
    updatedBy: 'Admin User',
  },
  notifications: {
    ...DEFAULT_EMAIL_NOTIFICATION_SETTINGS,
    lastUpdated: '12 Dec 2026, 10:24 AM',
    updatedBy: 'Admin User',
  },
  security: {
    ...DEFAULT_SECURITY_SETTINGS,
    lastUpdated: '12 Dec 2026, 10:24 AM',
    updatedBy: 'Admin User',
  },
  masterData: {
    ...DEFAULT_MASTER_DATA_SETTINGS,
    lastUpdated: '12 Dec 2026, 10:24 AM',
    updatedBy: 'Admin User',
  },
  maintenance: {
    ...DEFAULT_MAINTENANCE_SETTINGS,
    lastUpdated: '12 Dec 2026, 10:24 AM',
    updatedBy: 'Admin User',
  },
  history: DEFAULT_CONFIG_HISTORY,
};

const formatNowLabel = () => {
  const d = new Date();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = String(d.getDate()).padStart(2, '0');
  const mon = months[d.getMonth()];
  const yr = d.getFullYear();
  let hr = d.getHours();
  const min = String(d.getMinutes()).padStart(2, '0');
  const ampm = hr >= 12 ? 'PM' : 'AM';
  hr = hr % 12 || 12;
  return `${day} ${mon} ${yr}, ${String(hr).padStart(2, '0')}:${min} ${ampm}`;
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    saveGeneralSettings(state, action) {
      const updatedOn = formatNowLabel();
      state.general = {
        ...state.general,
        ...action.payload,
        lastUpdated: updatedOn,
        updatedBy: 'Admin User',
      };
      state.history.unshift({
        id: `CFG-${102 + state.history.length}`,
        section: 'General Settings',
        summary: 'Saved General Settings configuration updates',
        changedBy: 'Admin User',
        changedOn: updatedOn,
      });
    },
    saveBrandingSettings(state, action) {
      const updatedOn = formatNowLabel();
      state.branding = {
        ...state.branding,
        ...action.payload,
        lastUpdated: updatedOn,
        updatedBy: 'Admin User',
      };
      state.history.unshift({
        id: `CFG-${102 + state.history.length}`,
        section: 'Company & Branding Settings',
        summary: 'Updated Company & Branding assets, palette, and invoice configuration',
        changedBy: 'Admin User',
        changedOn: updatedOn,
      });
    },
    saveAuthSettings(state, action) {
      const updatedOn = formatNowLabel();
      state.auth = {
        ...state.auth,
        ...action.payload,
        lastUpdated: updatedOn,
        updatedBy: 'Admin User',
      };
      state.history.unshift({
        id: `CFG-${102 + state.history.length}`,
        section: 'Registration & Authentication Settings',
        summary: 'Updated registration rules, OTP limits, password policy, and MFA configuration',
        changedBy: 'Admin User',
        changedOn: updatedOn,
      });
    },
    saveNetworkSettings(state, action) {
      const updatedOn = formatNowLabel();
      state.network = {
        ...state.network,
        ...action.payload,
        lastUpdated: updatedOn,
        updatedBy: 'Admin User',
      };
      state.history.unshift({
        id: `CFG-${102 + state.history.length}`,
        section: 'Referral & Network Settings',
        summary: 'Updated referral network depth, code format, commissions, and display rules',
        changedBy: 'Admin User',
        changedOn: updatedOn,
      });
    },
    saveFinancialSettings(state, action) {
      const updatedOn = formatNowLabel();
      state.financial = {
        ...state.financial,
        ...action.payload,
        lastUpdated: updatedOn,
        updatedBy: 'Admin User',
      };
      state.history.unshift({
        id: `CFG-${102 + state.history.length}`,
        section: 'Financial Settings',
        summary: 'Updated GST/TDS rates, withdrawal limits, platform fees, and wallet rules',
        changedBy: 'Admin User',
        changedOn: updatedOn,
      });
    },
    savePaymentSettings(state, action) {
      const updatedOn = formatNowLabel();
      state.payments = {
        ...state.payments,
        ...action.payload,
        lastUpdated: updatedOn,
        updatedBy: 'Admin User',
      };
      state.history.unshift({
        id: `CFG-${102 + state.history.length}`,
        section: 'Payment Gateway Settings',
        summary: 'Updated gateway credentials, payment options, webhooks, and retry policy',
        changedBy: 'Admin User',
        changedOn: updatedOn,
      });
    },
    saveNotificationSettings(state, action) {
      const updatedOn = formatNowLabel();
      state.notifications = {
        ...state.notifications,
        ...action.payload,
        lastUpdated: updatedOn,
        updatedBy: 'Admin User',
      };
      state.history.unshift({
        id: `CFG-20261225-${String(state.history.length + 1).padStart(4, '0')}`,
        module: 'Email & Notification',
        configuration: 'SMTP & Notification Preferences',
        summary: 'Updated SMTP service, templates, notification toggles, and retry rules',
        changeType: 'Update',
        changedBy: 'Admin User',
        changedOn: updatedOn,
        previousValue: 'Previous Config',
        newValue: 'Saved Config',
        details: 'Updated SMTP settings, email templates, or notification toggle rules.',
        ipAddress: '103.82.12.45',
      });
    },
    saveSecuritySettings(state, action) {
      const updatedOn = formatNowLabel();
      state.security = {
        ...state.security,
        ...action.payload,
        lastUpdated: updatedOn,
        updatedBy: 'Admin User',
      };
      state.history.unshift({
        id: `CFG-20261225-${String(state.history.length + 1).padStart(4, '0')}`,
        module: 'Security & Access',
        configuration: 'Access Control, Password & IP Policy',
        summary: 'Updated authentication, session limits, IP restrictions, and monitoring',
        changeType: 'Update',
        changedBy: 'Admin User',
        changedOn: updatedOn,
        previousValue: 'Previous Security Policy',
        newValue: 'Updated Security Policy',
        details: 'Saved MFA, password complexity, session timeout, and IP restriction policies.',
        ipAddress: '103.82.12.45',
      });
    },
    saveMasterDataSettings(state, action) {
      const updatedOn = formatNowLabel();
      state.masterData = {
        ...state.masterData,
        ...action.payload,
        lastUpdated: updatedOn,
        updatedBy: 'Admin User',
      };
      state.history.unshift({
        id: `CFG-20261225-${String(state.history.length + 1).padStart(4, '0')}`,
        module: 'Master Data',
        configuration: 'Platform Master Tables',
        summary: 'Updated platform master records and reference values',
        changeType: 'Update',
        changedBy: 'Admin User',
        changedOn: updatedOn,
        previousValue: 'Previous Records',
        newValue: 'Updated Records',
        details: 'Saved updates to platform master data entries and statuses.',
        ipAddress: '103.82.12.45',
      });
    },
    saveMaintenanceSettings(state, action) {
      const updatedOn = formatNowLabel();
      state.maintenance = {
        ...state.maintenance,
        ...action.payload,
        lastUpdated: updatedOn,
        updatedBy: 'Admin User',
      };
      state.history.unshift({
        id: `CFG-20261225-${String(state.history.length + 1).padStart(4, '0')}`,
        module: 'Maintenance',
        configuration: 'Maintenance Mode & Feature Flags',
        summary: `Saved maintenance mode (${action.payload?.maintenanceMode ? 'On' : 'Off'}) & feature flags`,
        changeType: 'Update',
        changedBy: 'Admin User',
        changedOn: updatedOn,
        previousValue: 'Previous State',
        newValue: action.payload?.maintenanceMode ? 'Maintenance On' : 'Normal Mode',
        details: 'Updated maintenance mode banner, scheduled window, announcements, and feature switches.',
        ipAddress: '103.82.12.45',
      });
    },
  },
});

export const {
  saveGeneralSettings,
  saveBrandingSettings,
  saveAuthSettings,
  saveNetworkSettings,
  saveFinancialSettings,
  savePaymentSettings,
  saveNotificationSettings,
  saveSecuritySettings,
  saveMasterDataSettings,
  saveMaintenanceSettings,
} = settingsSlice.actions;
export default settingsSlice.reducer;
