// import { createSlice } from '@reduxjs/toolkit';

// const formatNowTimestamp = () => {
//   const now = new Date();
//   const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
//   const day = String(now.getDate()).padStart(2, '0');
//   const month = months[now.getMonth()];
//   const year = now.getFullYear();
//   let hours = now.getHours();
//   const minutes = String(now.getMinutes()).padStart(2, '0');
//   const ampm = hours >= 12 ? 'PM' : 'AM';
//   hours = hours % 12 || 12;
//   return `${day} ${month} ${year}, ${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
// };

// const initialState = {
//   overview: {
//     kpis: {
//       totalContents: 8,
//       legalDocuments: 4,
//       faqs: 26,
//       publishedItems: 36,
//     },
//     statusDistribution: {
//       totalItems: 36,
//       published: 27,
//       draft: 5,
//       pendingApproval: 2,
//       archived: 2,
//     },
//     recentUpdates: [
//       {
//         id: 'UPD-101',
//         itemId: 'CNT-1001',
//         title: 'Privacy Policy updated',
//         category: 'Website Content',
//         actor: 'Admin User',
//         timestamp: '19 Nov 2026, 04:20 PM',
//         status: 'Published',
//         version: 'v3.0',
//         iconType: 'document',
//         history: [
//           { label: 'Published', timestamp: '19 Nov 2026, 04:20 PM', actor: 'Admin User', active: true },
//           { label: 'Draft Updated', timestamp: '19 Nov 2026, 03:55 PM', actor: 'Admin User' },
//           { label: 'Draft Created', timestamp: '18 Nov 2026, 11:10 AM', actor: 'Admin User' },
//         ],
//       },
//       {
//         id: 'UPD-102',
//         itemId: 'CNT-1004',
//         title: 'New FAQ added – "How do I withdraw earnings?"',
//         category: 'FAQ',
//         actor: 'Admin User',
//         timestamp: '19 Nov 2026, 11:10 AM',
//         status: 'Published',
//         iconType: 'faq',
//       },
//       {
//         id: 'UPD-103',
//         itemId: 'CNT-1003',
//         title: 'Terms & Conditions (v2.1) published',
//         category: 'Legal Document',
//         actor: 'Admin User',
//         timestamp: '18 Nov 2026, 06:45 PM',
//         status: 'Published',
//         iconType: 'document',
//       },
//       {
//         id: 'UPD-104',
//         itemId: 'CNT-1006',
//         title: 'About EduVora content updated',
//         category: 'Website Content',
//         actor: 'Admin User',
//         timestamp: '17 Nov 2026, 02:30 PM',
//         status: 'Published',
//         iconType: 'document',
//       },
//       {
//         id: 'UPD-105',
//         itemId: 'CNT-1002',
//         title: 'Refund Policy updated',
//         category: 'Website Content',
//         actor: 'Admin User',
//         timestamp: '16 Nov 2026, 10:15 AM',
//         status: 'Published',
//         iconType: 'document',
//       },
//       {
//         id: 'UPD-106',
//         itemId: 'CNT-1005',
//         title: 'What is EduVora?',
//         category: 'FAQ',
//         actor: 'Admin User',
//         timestamp: '17 Nov 2026, 09:40 AM',
//         status: 'Draft',
//         iconType: 'faq',
//       },
//       {
//         id: 'UPD-107',
//         itemId: 'CNT-1003',
//         title: 'Version update – Terms & Conditions (v2.0)',
//         category: 'Legal Document',
//         actor: 'Admin User',
//         timestamp: '15 Nov 2026, 05:20 PM',
//         status: 'Archived',
//         iconType: 'document',
//       },
//       {
//         id: 'UPD-108',
//         itemId: 'CNT-1004',
//         title: 'How to purchase a package?',
//         category: 'FAQ',
//         actor: 'Admin User',
//         timestamp: '14 Nov 2026, 11:05 AM',
//         status: 'Published',
//         iconType: 'faq',
//       },
//       {
//         id: 'UPD-109',
//         itemId: 'CNT-1002',
//         title: 'Refund eligibility details updated',
//         category: 'Website Content',
//         actor: 'Admin User',
//         timestamp: '13 Nov 2026, 04:15 PM',
//         status: 'Published',
//         iconType: 'document',
//       },
//       {
//         id: 'UPD-110',
//         itemId: 'CNT-1004',
//         title: 'KYC related FAQ added',
//         category: 'FAQ',
//         actor: 'Admin User',
//         timestamp: '12 Nov 2026, 03:30 PM',
//         status: 'Published',
//         iconType: 'faq',
//       },
//       {
//         id: 'UPD-111',
//         itemId: 'CNT-1007',
//         title: 'Affiliate Compliance Policy submitted for review',
//         category: 'Legal Document',
//         actor: 'Admin User',
//         timestamp: '11 Nov 2026, 05:10 PM',
//         status: 'Pending Approval',
//         iconType: 'document',
//       },
//       {
//         id: 'UPD-112',
//         itemId: 'CNT-1008',
//         title: 'Q4 Payout Schedule Maintenance Notice archived',
//         category: 'Announcement',
//         actor: 'Admin User',
//         timestamp: '10 Nov 2026, 11:00 AM',
//         status: 'Archived',
//         iconType: 'announcement',
//       },
//       {
//         id: 'UPD-113',
//         itemId: 'CNT-1001',
//         title: 'Cookie Consent section added to Privacy Policy',
//         category: 'Website Content',
//         actor: 'Admin User',
//         timestamp: '09 Nov 2026, 04:05 PM',
//         status: 'Published',
//         iconType: 'document',
//       },
//       {
//         id: 'UPD-114',
//         itemId: 'CNT-1004',
//         title: 'Commission payout timeline FAQ published',
//         category: 'FAQ',
//         actor: 'Admin User',
//         timestamp: '08 Nov 2026, 01:45 PM',
//         status: 'Published',
//         iconType: 'faq',
//       },
//       {
//         id: 'UPD-115',
//         itemId: 'CNT-1003',
//         title: 'Member Code of Conduct updated in Terms',
//         category: 'Legal Document',
//         actor: 'Admin User',
//         timestamp: '07 Nov 2026, 06:15 PM',
//         status: 'Published',
//         iconType: 'document',
//       },
//       {
//         id: 'UPD-116',
//         itemId: 'CNT-1006',
//         title: 'Mission & Vision banner copy updated',
//         category: 'Website Content',
//         actor: 'Admin User',
//         timestamp: '06 Nov 2026, 12:30 PM',
//         status: 'Published',
//         iconType: 'document',
//       },
//       {
//         id: 'UPD-117',
//         itemId: 'CNT-1005',
//         title: 'Referral bonus calculation FAQ drafted',
//         category: 'FAQ',
//         actor: 'Admin User',
//         timestamp: '05 Nov 2026, 03:20 PM',
//         status: 'Draft',
//         iconType: 'faq',
//       },
//       {
//         id: 'UPD-118',
//         itemId: 'CNT-1002',
//         title: 'Course cancellation window clarified',
//         category: 'Website Content',
//         actor: 'Admin User',
//         timestamp: '04 Nov 2026, 10:50 AM',
//         status: 'Published',
//         iconType: 'document',
//       },
//       {
//         id: 'UPD-119',
//         itemId: 'CNT-1007',
//         title: 'Partner NDA template uploaded',
//         category: 'Legal Document',
//         actor: 'Admin User',
//         timestamp: '03 Nov 2026, 04:40 PM',
//         status: 'Pending Approval',
//         iconType: 'document',
//       },
//       {
//         id: 'UPD-120',
//         itemId: 'CNT-1004',
//         title: 'Bank verification retry steps FAQ published',
//         category: 'FAQ',
//         actor: 'Admin User',
//         timestamp: '02 Nov 2026, 02:10 PM',
//         status: 'Published',
//         iconType: 'faq',
//       },
//       {
//         id: 'UPD-121',
//         itemId: 'CNT-1001',
//         title: 'Data retention annex published',
//         category: 'Website Content',
//         actor: 'Admin User',
//         timestamp: '01 Nov 2026, 05:00 PM',
//         status: 'Published',
//         iconType: 'document',
//       },
//       {
//         id: 'UPD-122',
//         itemId: 'CNT-1004',
//         title: 'GST invoice download FAQ added',
//         category: 'FAQ',
//         actor: 'Admin User',
//         timestamp: '30 Oct 2026, 11:25 AM',
//         status: 'Published',
//         iconType: 'faq',
//       },
//       {
//         id: 'UPD-123',
//         itemId: 'CNT-1003',
//         title: 'Disclaimer & Risk Disclosure v1.8 published',
//         category: 'Legal Document',
//         actor: 'Admin User',
//         timestamp: '29 Oct 2026, 03:55 PM',
//         status: 'Published',
//         iconType: 'document',
//       },
//       {
//         id: 'UPD-124',
//         itemId: 'CNT-1006',
//         title: 'Support hours footer note updated',
//         category: 'Website Content',
//         actor: 'Admin User',
//         timestamp: '28 Oct 2026, 09:30 AM',
//         status: 'Published',
//         iconType: 'document',
//       },
//     ],
//   },
//   items: [
//     {
//       id: 'CNT-1001',
//       iconType: 'globe',
//       title: 'Privacy Policy',
//       category: 'Website Content',
//       lastUpdated: '19 Nov 2026, 04:20 PM',
//       createdOn: '05 Oct 2026, 11:15 AM',
//       status: 'Published',
//       author: 'Admin User',
//       version: 'v3.0',
//       slug: '/privacy-policy',
//       summary: 'Explains how EduVora collects, encrypts, processes, and safeguards member personal and KYC data.',
//       body: 'At EduVora, we value your privacy and are committed to protecting your personal information.\n\n1. Information We Collect\nWe collect information that you provide to us, such as your name, email address, mobile number, and KYC details for identity verification, commission payouts, and compliance.\n\n2. Data Security & Retention\nAll sensitive profile, wallet, and payment ledger data is encrypted at rest and never shared with unauthorized third parties.',
//       versionHistory: [
//         {
//           version: 'v3.0 (Current)',
//           status: 'Published',
//           timestamp: '19 Nov 2026, 04:20 PM',
//           actor: 'Admin User',
//           active: true,
//         },
//         {
//           version: 'v2.1',
//           status: 'Published',
//           timestamp: '16 Oct 2026, 10:15 AM',
//           actor: 'Admin User',
//         },
//         {
//           version: 'v2.0',
//           status: 'Archived',
//           timestamp: '28 Sep 2026, 03:40 PM',
//           actor: 'Admin User',
//         },
//       ],
//     },
//     {
//       id: 'CNT-1002',
//       iconType: 'document',
//       title: 'Refund Policy',
//       category: 'Website Content',
//       lastUpdated: '16 Nov 2026, 10:15 AM',
//       createdOn: '02 Oct 2026, 02:10 PM',
//       status: 'Published',
//       author: 'Admin User',
//       version: 'v1.2',
//       slug: '/refund-policy',
//       summary: 'Defines package cancellation rules, eligibility windows, and wallet/payment refund processing timelines.',
//       body: 'Eligible package refund requests submitted within the policy window are verified by the finance team and credited back to the original payment source within 5–7 business days.',
//     },
//     {
//       id: 'CNT-1003',
//       iconType: 'document',
//       title: 'Terms & Conditions (v2.1)',
//       category: 'Legal Document',
//       lastUpdated: '18 Nov 2026, 06:45 PM',
//       createdOn: '18 Sep 2026, 09:30 AM',
//       status: 'Published',
//       author: 'Admin User',
//       version: 'v2.1',
//       slug: '/terms-and-conditions',
//       summary: 'Platform terms governing EduVora memberships, digital course access, referral compliance, and payouts.',
//       body: 'By registering on EduVora, members agree to abide by the fair referral guidelines, accurate KYC verification requirements, and applicable platform payout compliance policies.',
//     },
//     {
//       id: 'CNT-1004',
//       iconType: 'faq',
//       title: 'How do I withdraw earnings?',
//       category: 'FAQ',
//       lastUpdated: '19 Nov 2026, 11:10 AM',
//       createdOn: '12 Oct 2026, 04:00 PM',
//       status: 'Published',
//       author: 'Admin User',
//       version: 'v1.0',
//       slug: '/faq/withdraw-earnings',
//       summary: 'Step-by-step instructions for withdrawing verified wallet balance to a KYC-approved bank account.',
//       body: 'Navigate to Wallet -> Withdrawals, ensure your KYC is approved and your available balance meets the minimum threshold, choose your verified bank account, and confirm via OTP.',
//     },
//     {
//       id: 'CNT-1005',
//       iconType: 'faq',
//       title: 'What is EduVora?',
//       category: 'FAQ',
//       lastUpdated: '17 Nov 2026, 09:40 AM',
//       createdOn: '14 Oct 2026, 11:20 AM',
//       status: 'Draft',
//       author: 'Admin User',
//       version: 'v1.1',
//       slug: '/faq/what-is-eduvora',
//       summary: 'Overview FAQ introducing EduVora’s digital learning packages, eBooks, audiobooks, and referral rewards.',
//       body: 'EduVora is an integrated digital learning and affiliate growth platform offering curated eBooks, audiobooks, structured skill packages, and transparent commission payouts.',
//     },
//     {
//       id: 'CNT-1006',
//       iconType: 'globe',
//       title: 'About EduVora',
//       category: 'Website Content',
//       lastUpdated: '17 Nov 2026, 02:30 PM',
//       createdOn: '01 Oct 2026, 10:00 AM',
//       status: 'Published',
//       author: 'Admin User',
//       version: 'v1.3',
//       slug: '/about',
//       summary: 'Company mission, leadership overview, and platform milestones featured on the public About Us page.',
//       body: 'Learn, Grow, Earn — EduVora empowers learners across India with accessible digital education resources and community-driven rewards.',
//     },
//     {
//       id: 'CNT-1007',
//       iconType: 'document',
//       title: 'Affiliate Compliance Policy',
//       category: 'Legal Document',
//       lastUpdated: '15 Nov 2026, 05:10 PM',
//       createdOn: '08 Nov 2026, 01:45 PM',
//       status: 'Pending Approval',
//       author: 'Admin User',
//       version: 'v1.0',
//       slug: '/legal/affiliate-compliance',
//       summary: 'Guidelines prohibiting misleading income claims and regulating promotional material usage.',
//       body: 'All affiliates must present EduVora products accurately and follow brand communication standards across social media and referral campaigns.',
//     },
//     {
//       id: 'CNT-1008',
//       iconType: 'announcement',
//       title: 'Q4 Payout Schedule Maintenance Notice',
//       category: 'Announcement',
//       lastUpdated: '12 Nov 2026, 11:00 AM',
//       createdOn: '01 Nov 2026, 09:00 AM',
//       status: 'Archived',
//       author: 'Admin User',
//       version: 'v1.0',
//       slug: '/announcements/q4-payout-notice',
//       summary: 'Scheduled banking gateway maintenance notification previously displayed on member dashboards.',
//       body: 'Routine settlement maintenance completed without disruption to scheduled member payouts.',
//     },
//   ],
//   faqs: [
//     // Account (6)
//     {
//       id: 'FAQ-101',
//       question: 'How do I create an account on EduVora?',
//       category: 'Account',
//       status: 'Published',
//       lastUpdated: '19 Nov 2026, 04:20 PM',
//       createdOn: '05 Oct 2026, 10:00 AM',
//       author: 'Admin User',
//       answer: 'Click on Register from the EduVora homepage, enter your full name, valid email address, mobile number, and optional sponsor referral code, then verify your email via the OTP sent to your inbox.',
//     },
//     // Packages (5)
//     {
//       id: 'FAQ-102',
//       question: 'What are the available packages?',
//       category: 'Packages',
//       status: 'Published',
//       lastUpdated: '19 Nov 2026, 11:10 AM',
//       createdOn: '05 Oct 2026, 10:30 AM',
//       author: 'Admin User',
//       answer: 'EduVora offers Starter, Growth, Pro, and Premium learning packages with curated eBooks, audiobooks, skill modules, and affiliate commission eligibility.',
//     },
//     {
//       id: 'FAQ-103',
//       question: 'How can I purchase a package?',
//       category: 'Packages',
//       status: 'Published',
//       lastUpdated: '18 Nov 2026, 06:45 PM',
//       createdOn: '06 Oct 2026, 11:00 AM',
//       author: 'Admin User',
//       answer: 'Sign in to your EduVora account, open the Packages section, compare included resources, select your preferred package, and complete checkout via UPI, Card, or Net Banking.',
//     },
//     // Payments (4)
//     {
//       id: 'FAQ-104',
//       question: 'Which payment methods are supported?',
//       category: 'Payments',
//       status: 'Published',
//       lastUpdated: '18 Nov 2026, 03:30 PM',
//       createdOn: '07 Oct 2026, 02:15 PM',
//       author: 'Admin User',
//       answer: 'We support instant UPI (GPay, PhonePe, Paytm), Debit/Credit Cards (Visa, Mastercard, RuPay), and major Indian Net Banking options powered by Razorpay.',
//     },
//     // Referrals (4)
//     {
//       id: 'FAQ-105',
//       question: 'How do referrals work on EduVora?',
//       category: 'Referrals',
//       status: 'Published',
//       lastUpdated: '17 Nov 2026, 02:30 PM',
//       createdOn: '08 Oct 2026, 09:45 AM',
//       author: 'Admin User',
//       answer: 'Once your package is active, share your unique referral link from the Dashboard. When someone registers and purchases a qualifying package using your link, you earn level-based commission.',
//     },
//     {
//       id: 'FAQ-106',
//       question: 'What is a Level 1 and Level 2 referral?',
//       category: 'Referrals',
//       status: 'Published',
//       lastUpdated: '17 Nov 2026, 11:45 AM',
//       createdOn: '08 Oct 2026, 10:15 AM',
//       author: 'Admin User',
//       answer: 'A Level 1 referral is a member who joins directly through your referral link. A Level 2 referral is a member invited by one of your direct Level 1 referrals.',
//     },
//     // Wallet (3)
//     {
//       id: 'FAQ-107',
//       question: 'When will I receive my commission?',
//       category: 'Wallet',
//       status: 'Draft',
//       lastUpdated: '16 Nov 2026, 05:20 PM',
//       createdOn: '09 Oct 2026, 01:00 PM',
//       author: 'Admin User',
//       answer: 'Eligible commissions appear in On Hold balance during the verification cooling window and automatically move to Available Wallet Balance once verified.',
//     },
//     {
//       id: 'FAQ-108',
//       question: 'How can I withdraw my earnings?',
//       category: 'Wallet',
//       status: 'Draft',
//       lastUpdated: '16 Nov 2026, 11:10 AM',
//       createdOn: '09 Oct 2026, 02:30 PM',
//       author: 'Admin User',
//       answer: 'Ensure your KYC is approved and bank details are verified. Go to Wallet -> Withdrawals, enter an amount above the minimum payout threshold, and confirm via OTP.',
//     },
//     // Others (4)
//     {
//       id: 'FAQ-109',
//       question: 'Is KYC mandatory?',
//       category: 'Others',
//       status: 'Published',
//       lastUpdated: '15 Nov 2026, 04:00 PM',
//       createdOn: '10 Oct 2026, 12:00 PM',
//       author: 'Admin User',
//       answer: 'Yes. Completed KYC verification (Aadhaar/PAN and verified bank account) is required before initiating any commission payout or wallet withdrawal.',
//     },
//     {
//       id: 'FAQ-110',
//       question: 'How long does KYC verification take?',
//       category: 'Others',
//       status: 'Published',
//       lastUpdated: '15 Nov 2026, 10:30 AM',
//       createdOn: '10 Oct 2026, 01:15 PM',
//       author: 'Admin User',
//       answer: 'Most clear KYC submissions are verified by our compliance team within 24–48 business hours. You will receive an email notification once approved.',
//     },
//     // Remaining 16 FAQs to match exact breakdown: Account(6), Packages(5), Payments(4), Referrals(4), Wallet(3), Others(4) | Published(20), Draft(4), Archived(2)
//     {
//       id: 'FAQ-111',
//       question: 'How do I reset my forgotten password?',
//       category: 'Account',
//       status: 'Published',
//       lastUpdated: '14 Nov 2026, 06:00 PM',
//       createdOn: '11 Oct 2026, 09:30 AM',
//       author: 'Admin User',
//       answer: 'On the Login screen, click Forgot Password, enter your registered email address, verify the OTP, and set a new strong password.',
//     },
//     {
//       id: 'FAQ-112',
//       question: 'Can I update my registered email or phone number?',
//       category: 'Account',
//       status: 'Published',
//       lastUpdated: '14 Nov 2026, 01:20 PM',
//       createdOn: '11 Oct 2026, 11:00 AM',
//       author: 'Admin User',
//       answer: 'You can request a mobile or email update from Profile Settings or by raising a verified support ticket.',
//     },
//     {
//       id: 'FAQ-113',
//       question: 'Why is my account temporarily restricted?',
//       category: 'Account',
//       status: 'Draft',
//       lastUpdated: '13 Nov 2026, 04:45 PM',
//       createdOn: '12 Oct 2026, 03:20 PM',
//       author: 'Admin User',
//       answer: 'Accounts may be temporarily restricted during compliance reviews, suspicious login attempts, or incomplete KYC checks. Contact Support for rapid resolution.',
//     },
//     {
//       id: 'FAQ-114',
//       question: 'Can I log in using Google Sign-In?',
//       category: 'Account',
//       status: 'Published',
//       lastUpdated: '12 Nov 2026, 05:10 PM',
//       createdOn: '13 Oct 2026, 10:10 AM',
//       author: 'Admin User',
//       answer: 'Yes, you can sign in using Continue with Google if your Gmail matches your registered EduVora email address.',
//     },
//     {
//       id: 'FAQ-115',
//       question: 'How do I enable two-factor OTP alerts?',
//       category: 'Account',
//       status: 'Archived',
//       lastUpdated: '11 Nov 2026, 11:00 AM',
//       createdOn: '14 Oct 2026, 04:00 PM',
//       author: 'Admin User',
//       answer: 'Legacy email OTP toggle notice archived after automatic login OTP security became enabled by default for all members.',
//     },
//     {
//       id: 'FAQ-116',
//       question: 'Can I upgrade my package later?',
//       category: 'Packages',
//       status: 'Published',
//       lastUpdated: '11 Nov 2026, 09:40 AM',
//       createdOn: '15 Oct 2026, 10:00 AM',
//       author: 'Admin User',
//       answer: 'Yes! Visit Packages -> Upgrade Plan inside your dashboard to unlock higher-tier eBooks, audiobooks, and commission tiers.',
//     },
//     {
//       id: 'FAQ-117',
//       question: 'How long do I retain access to eBooks and audiobooks?',
//       category: 'Packages',
//       status: 'Published',
//       lastUpdated: '10 Nov 2026, 03:15 PM',
//       createdOn: '16 Oct 2026, 01:30 PM',
//       author: 'Admin User',
//       answer: 'Once purchased, your package learning library remains accessible as long as your EduVora account remains active and in good standing.',
//     },
//     {
//       id: 'FAQ-118',
//       question: 'Can I download eBooks for offline reading?',
//       category: 'Packages',
//       status: 'Published',
//       lastUpdated: '09 Nov 2026, 02:00 PM',
//       createdOn: '17 Oct 2026, 05:10 PM',
//       author: 'Admin User',
//       answer: 'Authorized eBooks can be read directly inside the EduVora reader with seamless bookmark sync across your devices.',
//     },
//     {
//       id: 'FAQ-119',
//       question: 'What if my payment was debited but order stayed Pending?',
//       category: 'Payments',
//       status: 'Published',
//       lastUpdated: '08 Nov 2026, 05:40 PM',
//       createdOn: '18 Oct 2026, 11:45 AM',
//       author: 'Admin User',
//       answer: 'Pending gateway transactions auto-reconcile within 15–30 minutes. If unresolved, submit your Transaction ID to Support for verification.',
//     },
//     {
//       id: 'FAQ-120',
//       question: 'Where can I download my GST invoice?',
//       category: 'Payments',
//       status: 'Published',
//       lastUpdated: '07 Nov 2026, 04:10 PM',
//       createdOn: '19 Oct 2026, 02:00 PM',
//       author: 'Admin User',
//       answer: 'Open Orders & Purchases in your dashboard and click Download Invoice beside any completed order.',
//     },
//     {
//       id: 'FAQ-121',
//       question: 'How are order refunds credited?',
//       category: 'Payments',
//       status: 'Draft',
//       lastUpdated: '06 Nov 2026, 12:30 PM',
//       createdOn: '20 Oct 2026, 09:50 AM',
//       author: 'Admin User',
//       answer: 'Approved refunds are initiated to your original payment method and typically reflect within 5–7 business days depending on your bank.',
//     },
//     {
//       id: 'FAQ-122',
//       question: 'Where can I find my referral link and code?',
//       category: 'Referrals',
//       status: 'Published',
//       lastUpdated: '05 Nov 2026, 06:20 PM',
//       createdOn: '21 Oct 2026, 03:30 PM',
//       author: 'Admin User',
//       answer: 'Your unique referral link and invite code are displayed at the top of the Referrals section on your dashboard with one-click copy.',
//     },
//     {
//       id: 'FAQ-123',
//       question: 'Why did a referral commission get reversed?',
//       category: 'Referrals',
//       status: 'Published',
//       lastUpdated: '04 Nov 2026, 10:45 AM',
//       createdOn: '22 Oct 2026, 11:15 AM',
//       author: 'Admin User',
//       answer: 'Commissions are reversed automatically if the underlying referral order is refunded, cancelled, or flagged for policy violation.',
//     },
//     {
//       id: 'FAQ-124',
//       question: 'What is the minimum wallet withdrawal limit?',
//       category: 'Wallet',
//       status: 'Published',
//       lastUpdated: '03 Nov 2026, 03:00 PM',
//       createdOn: '23 Oct 2026, 04:05 PM',
//       author: 'Admin User',
//       answer: 'You can initiate a bank withdrawal once your Available Wallet Balance reaches or exceeds the platform minimum threshold shown in Wallet Settings.',
//     },
//     {
//       id: 'FAQ-125',
//       question: 'How can I contact EduVora Support?',
//       category: 'Others',
//       status: 'Published',
//       lastUpdated: '02 Nov 2026, 01:15 PM',
//       createdOn: '24 Oct 2026, 10:30 AM',
//       author: 'Admin User',
//       answer: 'Visit Help & Support in your portal to browse FAQs or raise a support ticket. Our team responds Mon – Sat, 9:30 AM – 7:00 PM IST.',
//     },
//     {
//       id: 'FAQ-126',
//       question: 'Legacy promotional voucher redemption terms',
//       category: 'Others',
//       status: 'Archived',
//       lastUpdated: '01 Nov 2026, 09:30 AM',
//       createdOn: '25 Oct 2026, 12:00 PM',
//       author: 'Admin User',
//       answer: 'Archived FAQ covering earlier promotional coupon redemption rules replaced by current package offers.',
//     },
//   ],
//   legalDocuments: [
//     {
//       id: 'LEG-101',
//       title: 'Terms & Conditions',
//       documentType: 'Terms',
//       category: 'Legal Document',
//       version: 'v2.1',
//       publishedOn: '18 Nov 2026, 06:45 PM',
//       lastUpdated: '18 Nov 2026, 06:45 PM',
//       createdOn: '01 Jul 2026, 11:30 AM',
//       status: 'Published',
//       author: 'Admin User',
//       slug: '/terms-and-conditions',
//       summary: 'Terms and conditions for using the EduVora platform.',
//       body: `1. Introduction
// Welcome to EduVora. These Terms & Conditions ("Terms") govern your access to and use of the EduVora website, mobile application and services (collectively, the "Platform"). By accessing or using EduVora, you agree to be bound by these Terms.

// 2. Eligibility
// You must be at least 18 years old, or the age of majority in your jurisdiction, to use our Platform. By registering, you confirm that you meet this eligibility requirement.

// 3. User Account
// - You must provide accurate, complete and up-to-date information during registration.
// - You are responsible for maintaining the confidentiality of your login credentials.
// - You agree to notify us immediately of any unauthorized use of your account.

// 4. Use of the Platform
// You agree to use EduVora only for lawful purposes and in accordance with these Terms. You shall not:
// - Misuse, copy or distribute the content without authorization.
// - Engage in any activity that violates applicable laws or regulations.
// - Attempt to gain unauthorized access to our systems or other user accounts.`,
//       versionHistory: [
//         {
//           version: 'v2.1',
//           status: 'Published',
//           publishedOn: '18 Nov 2026, 06:45 PM',
//           updatedBy: 'Admin User',
//           notes: 'Updated Section 3 User Account & Section 4 Platform Usage clauses.',
//         },
//         {
//           version: 'v2.0',
//           status: 'Superseded',
//           publishedOn: '12 Sep 2026, 10:20 AM',
//           updatedBy: 'Admin User',
//           notes: 'Added digital product licensing and KYC payout eligibility requirements.',
//         },
//         {
//           version: 'v1.0',
//           status: 'Superseded',
//           publishedOn: '01 Jul 2026, 11:30 AM',
//           updatedBy: 'Admin User',
//           notes: 'Initial Terms & Conditions release.',
//         },
//       ],
//       auditLogs: [
//         {
//           id: 'LAU-204',
//           action: 'Published v2.1',
//           actor: 'Admin User',
//           timestamp: '18 Nov 2026, 06:45 PM',
//           remarks: 'Approved updated eligibility and platform usage clauses for production.',
//         },
//         {
//           id: 'LAU-203',
//           action: 'Edited Draft v2.1',
//           actor: 'Admin User',
//           timestamp: '18 Nov 2026, 05:10 PM',
//           remarks: 'Added bullet points under User Account security obligations.',
//         },
//         {
//           id: 'LAU-202',
//           action: 'Superseded v2.0',
//           actor: 'Admin User',
//           timestamp: '12 Sep 2026, 10:20 AM',
//           remarks: 'Replaced earlier v2.0 release with compliance update.',
//         },
//         {
//           id: 'LAU-201',
//           action: 'Created v1.0',
//           actor: 'Admin User',
//           timestamp: '01 Jul 2026, 11:30 AM',
//           remarks: 'Initial legal document published on EduVora.',
//         },
//       ],
//     },
//     {
//       id: 'LEG-102',
//       title: 'User Agreement',
//       documentType: 'Agreement',
//       category: 'Legal Document',
//       version: 'v1.3',
//       lastUpdated: '12 Nov 2026, 02:10 PM',
//       createdOn: '22 Sep 2026, 11:00 AM',
//       status: 'Published',
//       author: 'Admin User',
//       slug: '/user-agreement',
//       summary: 'Defines mutual rights, commission payout obligations, and dispute resolution terms between EduVora and members.',
//       body: 'This User Agreement outlines the relationship between EduVora Technologies Pvt. Ltd. and registered members.\n\n1. Member Responsibilities\nMembers agree not to engage in automated spam, duplicate account creation, or misleading promotional representations.\n\n2. Payout & Settlement Terms\nVerified wallet balances are eligible for bank payout upon completion of KYC and minimum withdrawal criteria.',
//       versionHistory: [
//         {
//           version: 'v1.3 (Current)',
//           status: 'Published',
//           timestamp: '12 Nov 2026, 02:10 PM',
//           actor: 'Admin User',
//           active: true,
//         },
//         {
//           version: 'v1.0',
//           status: 'Archived',
//           timestamp: '22 Sep 2026, 11:00 AM',
//           actor: 'Admin User',
//         },
//       ],
//     },
//     {
//       id: 'LEG-103',
//       title: 'Disclaimer',
//       documentType: 'Disclaimer',
//       category: 'Legal Document',
//       version: 'v1.0',
//       lastUpdated: '05 Nov 2026, 04:00 PM',
//       createdOn: '05 Nov 2026, 04:00 PM',
//       status: 'Published',
//       author: 'Admin User',
//       slug: '/disclaimer',
//       summary: 'Clarifies educational content scope, earnings disclaimers, and third-party gateway limitation of liability.',
//       body: 'The educational packages, eBooks, and audiobooks provided on EduVora are intended strictly for skill development and informational learning.\n\n1. Earnings & Referral Disclaimer\nCommission earnings depend solely on legitimate customer referrals and qualifying package purchases; no guaranteed income is implied.\n\n2. Third-Party Services\nPayment gateway processing and external banking settlements are subject to partner bank uptime and regulatory checks.',
//     },
//     {
//       id: 'LEG-104',
//       title: 'Cookie Policy',
//       documentType: 'Policy',
//       category: 'Legal Document',
//       version: 'v1.0',
//       lastUpdated: '05 Nov 2026, 03:45 PM',
//       createdOn: '05 Nov 2026, 03:45 PM',
//       status: 'Published',
//       author: 'Admin User',
//       slug: '/cookie-policy',
//       summary: 'Explains essential session cookies, security tokens, and analytics preferences used across EduVora portals.',
//       body: 'EduVora uses strictly necessary session tokens and lightweight preference storage to keep your account authenticated and secure.\n\n1. Essential Cookies\nRequired for login state preservation, CSRF protection, and payment checkout continuity.\n\n2. Managing Preferences\nYou may adjust browser cookie permissions at any time, though disabling essential cookies may restrict portal sign-in.',
//     },
//   ],
// };

// const adjustStatusCounter = (dist, status, delta) => {
//   if (status === 'Published') dist.published = Math.max(0, dist.published + delta);
//   else if (status === 'Draft') dist.draft = Math.max(0, dist.draft + delta);
//   else if (status === 'Pending Approval') dist.pendingApproval = Math.max(0, dist.pendingApproval + delta);
//   else if (status === 'Archived') dist.archived = Math.max(0, dist.archived + delta);
// };

// const adjustCategoryKpi = (kpis, category, delta) => {
//   if (category === 'Legal Document') kpis.legalDocuments = Math.max(0, kpis.legalDocuments + delta);
//   else if (category === 'FAQ') kpis.faqs = Math.max(0, kpis.faqs + delta);
//   else kpis.totalContents = Math.max(0, kpis.totalContents + delta);
// };

// const contentSlice = createSlice({
//   name: 'content',
//   initialState,
//   reducers: {
//     addContentItem: (state, action) => {
//       const payload = action.payload;
//       const timestamp = payload.lastUpdated || formatNowTimestamp();
//       const newItem = {
//         ...payload,
//         id: payload.id || `CNT-${Math.floor(1000 + Math.random() * 8999)}`,
//         lastUpdated: timestamp,
//         createdOn: payload.createdOn || timestamp,
//         author: payload.author || 'Admin User',
//       };

//       state.items.unshift(newItem);
//       adjustCategoryKpi(state.overview.kpis, newItem.category, 1);
//       if (newItem.status === 'Published') {
//         state.overview.kpis.publishedItems += 1;
//       }
//       state.overview.statusDistribution.totalItems += 1;
//       adjustStatusCounter(state.overview.statusDistribution, newItem.status, 1);

//       const actionVerb = newItem.status === 'Published' ? 'published' : 'added';
//       const recentTitle =
//         newItem.category === 'FAQ'
//           ? `New FAQ ${actionVerb} – "${newItem.title}"`
//           : `${newItem.title} ${actionVerb}`;

//       state.overview.recentUpdates.unshift({
//         id: `UPD-${Date.now()}`,
//         itemId: newItem.id,
//         title: recentTitle,
//         category: newItem.category,
//         actor: newItem.author,
//         timestamp,
//         status: newItem.status,
//         iconType: newItem.category === 'FAQ' ? 'faq' : 'document',
//       });
//       if (state.overview.recentUpdates.length > 30) {
//         state.overview.recentUpdates.pop();
//       }
//     },

//     updateContentItem: (state, action) => {
//       const payload = action.payload;
//       const idx = state.items.findIndex((item) => item.id === payload.id);
//       if (idx === -1) return;

//       const prev = state.items[idx];
//       const timestamp = formatNowTimestamp();

//       if (prev.category !== payload.category) {
//         adjustCategoryKpi(state.overview.kpis, prev.category, -1);
//         adjustCategoryKpi(state.overview.kpis, payload.category, 1);
//       }

//       if (prev.status !== payload.status) {
//         adjustStatusCounter(state.overview.statusDistribution, prev.status, -1);
//         adjustStatusCounter(state.overview.statusDistribution, payload.status, 1);
//         if (prev.status === 'Published') state.overview.kpis.publishedItems = Math.max(0, state.overview.kpis.publishedItems - 1);
//         if (payload.status === 'Published') state.overview.kpis.publishedItems += 1;
//       }

//       const updated = {
//         ...prev,
//         ...payload,
//         lastUpdated: timestamp,
//       };
//       state.items[idx] = updated;

//       state.overview.recentUpdates.unshift({
//         id: `UPD-${Date.now()}`,
//         itemId: updated.id,
//         title: `${updated.title} updated`,
//         category: updated.category,
//         actor: updated.author || 'Admin User',
//         timestamp,
//         status: updated.status,
//         iconType: updated.category === 'FAQ' ? 'faq' : 'document',
//       });
//       if (state.overview.recentUpdates.length > 30) {
//         state.overview.recentUpdates.pop();
//       }
//     },

//     duplicateContentItem: (state, action) => {
//       const source = state.items.find((item) => item.id === action.payload);
//       if (!source) return;

//       const timestamp = formatNowTimestamp();
//       const copyItem = {
//         ...source,
//         id: `CNT-${Math.floor(1000 + Math.random() * 8999)}`,
//         title: `${source.title} (Copy)`,
//         status: 'Draft',
//         lastUpdated: timestamp,
//         slug: source.slug ? `${source.slug}-copy` : '',
//       };

//       state.items.unshift(copyItem);
//       adjustCategoryKpi(state.overview.kpis, copyItem.category, 1);
//       state.overview.statusDistribution.totalItems += 1;
//       adjustStatusCounter(state.overview.statusDistribution, 'Draft', 1);

//       state.overview.recentUpdates.unshift({
//         id: `UPD-${Date.now()}`,
//         itemId: copyItem.id,
//         title: `${source.title} duplicated as Draft`,
//         category: copyItem.category,
//         actor: 'Admin User',
//         timestamp,
//         status: 'Draft',
//         version: copyItem.version || 'v1.0',
//         iconType: copyItem.category === 'FAQ' ? 'faq' : 'document',
//       });
//       if (state.overview.recentUpdates.length > 30) {
//         state.overview.recentUpdates.pop();
//       }
//     },

//     createContentVersion: (state, action) => {
//       const source = state.items.find((item) => item.id === action.payload);
//       if (!source) return;

//       const timestamp = formatNowTimestamp();
//       const rawVer = String(source.version || 'v1.0').replace(/^v/i, '');
//       const parts = rawVer.split('.');
//       const major = Number(parts[0]) || 1;
//       const minor = Number(parts[1] ?? 0) + 1;
//       const nextVersion = `v${major}.${minor}`;

//       const newVersionItem = {
//         ...source,
//         id: `CNT-${Math.floor(1000 + Math.random() * 8999)}`,
//         version: nextVersion,
//         status: 'Draft',
//         lastUpdated: timestamp,
//         createdOn: source.createdOn || timestamp,
//         author: 'Admin User',
//         versionHistory: [
//           {
//             version: `${nextVersion} (Current)`,
//             status: 'Draft',
//             timestamp,
//             actor: 'Admin User',
//             active: true,
//           },
//           {
//             version: source.version || 'v1.0',
//             status: source.status || 'Published',
//             timestamp: source.lastUpdated || timestamp,
//             actor: source.author || 'Admin User',
//           },
//         ],
//       };

//       state.items.unshift(newVersionItem);
//       adjustCategoryKpi(state.overview.kpis, newVersionItem.category, 1);
//       state.overview.statusDistribution.totalItems += 1;
//       adjustStatusCounter(state.overview.statusDistribution, 'Draft', 1);

//       state.overview.recentUpdates.unshift({
//         id: `UPD-${Date.now()}`,
//         itemId: newVersionItem.id,
//         title: `New version ${nextVersion} created – ${source.title}`,
//         category: newVersionItem.category,
//         actor: 'Admin User',
//         timestamp,
//         status: 'Draft',
//         version: nextVersion,
//         iconType: newVersionItem.category === 'FAQ' ? 'faq' : 'document',
//       });
//       if (state.overview.recentUpdates.length > 30) {
//         state.overview.recentUpdates.pop();
//       }
//     },

//     deleteContentItem: (state, action) => {
//       const idx = state.items.findIndex((item) => item.id === action.payload);
//       if (idx === -1) return;

//       const target = state.items[idx];
//       state.items.splice(idx, 1);
//       adjustCategoryKpi(state.overview.kpis, target.category, -1);
//       if (target.status === 'Published') {
//         state.overview.kpis.publishedItems = Math.max(0, state.overview.kpis.publishedItems - 1);
//       }
//       state.overview.statusDistribution.totalItems = Math.max(
//         0,
//         state.overview.statusDistribution.totalItems - 1
//       );
//       adjustStatusCounter(state.overview.statusDistribution, target.status, -1);
//     },

//     addLegalDocument: (state, action) => {
//       const payload = action.payload;
//       const timestamp = formatNowTimestamp();
//       const newDoc = {
//         id: `LEG-${Math.floor(100 + Math.random() * 899)}`,
//         title: payload.title,
//         documentType: payload.documentType || 'Terms',
//         category: 'Legal Document',
//         version: payload.version || 'v1.0',
//         status: payload.status || 'Published',
//         slug: payload.slug || '',
//         summary: payload.summary || '',
//         body: payload.body || '',
//         author: payload.author || 'Admin User',
//         createdOn: timestamp,
//         lastUpdated: timestamp,
//         versionHistory: [
//           {
//             version: `${payload.version || 'v1.0'} (Current)`,
//             status: payload.status || 'Published',
//             timestamp,
//             actor: payload.author || 'Admin User',
//             active: true,
//           },
//         ],
//       };
//       state.legalDocuments.unshift(newDoc);
//       state.overview.kpis.legalDocuments += 1;
//       if (newDoc.status === 'Published') {
//         state.overview.kpis.publishedItems += 1;
//       }
//       state.overview.statusDistribution.totalItems += 1;
//       adjustStatusCounter(state.overview.statusDistribution, newDoc.status, 1);

//       state.overview.recentUpdates.unshift({
//         id: `UPD-${Date.now()}`,
//         itemId: newDoc.id,
//         title: `${newDoc.title} (${newDoc.version}) added`,
//         category: 'Legal Document',
//         actor: newDoc.author,
//         timestamp,
//         status: newDoc.status,
//         version: newDoc.version,
//         iconType: 'document',
//       });
//     },

//     updateLegalDocument: (state, action) => {
//       const payload = action.payload;
//       const idx = state.legalDocuments.findIndex((d) => d.id === payload.id);
//       if (idx === -1) return;

//       const prev = state.legalDocuments[idx];
//       const timestamp = formatNowTimestamp();

//       if (prev.status !== payload.status) {
//         adjustStatusCounter(state.overview.statusDistribution, prev.status, -1);
//         adjustStatusCounter(state.overview.statusDistribution, payload.status, 1);
//         if (prev.status === 'Published') {
//           state.overview.kpis.publishedItems = Math.max(0, state.overview.kpis.publishedItems - 1);
//         }
//         if (payload.status === 'Published') {
//           state.overview.kpis.publishedItems += 1;
//         }
//       }

//       state.legalDocuments[idx] = {
//         ...prev,
//         ...payload,
//         lastUpdated: timestamp,
//       };

//       state.overview.recentUpdates.unshift({
//         id: `UPD-${Date.now()}`,
//         itemId: payload.id,
//         title: `${payload.title} (${payload.version || prev.version}) updated`,
//         category: 'Legal Document',
//         actor: payload.author || prev.author || 'Admin User',
//         timestamp,
//         status: payload.status,
//         version: payload.version || prev.version,
//         iconType: 'document',
//       });
//     },

//     duplicateLegalDocument: (state, action) => {
//       const source = state.legalDocuments.find((d) => d.id === action.payload);
//       if (!source) return;

//       const timestamp = formatNowTimestamp();
//       const copyDoc = {
//         ...source,
//         id: `LEG-${Math.floor(100 + Math.random() * 899)}`,
//         title: `${source.title} (Copy)`,
//         status: 'Draft',
//         createdOn: timestamp,
//         lastUpdated: timestamp,
//       };
//       state.legalDocuments.unshift(copyDoc);
//       state.overview.kpis.legalDocuments += 1;
//       state.overview.statusDistribution.totalItems += 1;
//       adjustStatusCounter(state.overview.statusDistribution, 'Draft', 1);
//     },

//     createLegalDocumentVersion: (state, action) => {
//       const source = state.legalDocuments.find((d) => d.id === action.payload);
//       if (!source) return;

//       const timestamp = formatNowTimestamp();
//       const rawVer = String(source.version || 'v1.0').replace(/^v/i, '');
//       const parts = rawVer.split('.');
//       const major = Number(parts[0]) || 1;
//       const minor = Number(parts[1] ?? 0) + 1;
//       const nextVersion = `v${major}.${minor}`;

//       const newVerDoc = {
//         ...source,
//         id: `LEG-${Math.floor(100 + Math.random() * 899)}`,
//         version: nextVersion,
//         status: 'Draft',
//         createdOn: timestamp,
//         lastUpdated: timestamp,
//         versionHistory: [
//           {
//             version: `${nextVersion} (Current)`,
//             status: 'Draft',
//             timestamp,
//             actor: 'Admin User',
//             active: true,
//           },
//           {
//             version: source.version || 'v1.0',
//             status: source.status || 'Published',
//             timestamp: source.lastUpdated || timestamp,
//             actor: source.author || 'Admin User',
//           },
//         ],
//       };
//       state.legalDocuments.unshift(newVerDoc);
//       state.overview.kpis.legalDocuments += 1;
//       state.overview.statusDistribution.totalItems += 1;
//       adjustStatusCounter(state.overview.statusDistribution, 'Draft', 1);
//     },

//     deleteLegalDocument: (state, action) => {
//       const idx = state.legalDocuments.findIndex((d) => d.id === action.payload);
//       if (idx === -1) return;

//       const target = state.legalDocuments[idx];
//       state.legalDocuments.splice(idx, 1);
//       state.overview.kpis.legalDocuments = Math.max(0, state.overview.kpis.legalDocuments - 1);
//       if (target.status === 'Published') {
//         state.overview.kpis.publishedItems = Math.max(0, state.overview.kpis.publishedItems - 1);
//       }
//       state.overview.statusDistribution.totalItems = Math.max(
//         0,
//         state.overview.statusDistribution.totalItems - 1
//       );
//       adjustStatusCounter(state.overview.statusDistribution, target.status, -1);
//     },

//     addFaqItem: (state, action) => {
//       const payload = action.payload;
//       const timestamp = formatNowTimestamp();
//       const newFaq = {
//         id: `FAQ-${Math.floor(100 + Math.random() * 899)}`,
//         question: payload.question,
//         category: payload.category || 'Others',
//         status: payload.status || 'Published',
//         answer: payload.answer || '',
//         author: payload.author || 'Admin User',
//         createdOn: timestamp,
//         lastUpdated: timestamp,
//       };
//       state.faqs.unshift(newFaq);
//       state.overview.kpis.faqs += 1;
//       if (newFaq.status === 'Published') {
//         state.overview.kpis.publishedItems += 1;
//       }
//       state.overview.statusDistribution.totalItems += 1;
//       adjustStatusCounter(state.overview.statusDistribution, newFaq.status, 1);

//       state.overview.recentUpdates.unshift({
//         id: `UPD-${Date.now()}`,
//         itemId: newFaq.id,
//         title: `New FAQ added – "${newFaq.question}"`,
//         category: 'FAQ',
//         actor: newFaq.author,
//         timestamp,
//         status: newFaq.status,
//         iconType: 'faq',
//       });
//     },

//     updateFaqItem: (state, action) => {
//       const payload = action.payload;
//       const idx = state.faqs.findIndex((f) => f.id === payload.id);
//       if (idx === -1) return;

//       const prev = state.faqs[idx];
//       const timestamp = formatNowTimestamp();

//       if (prev.status !== payload.status) {
//         adjustStatusCounter(state.overview.statusDistribution, prev.status, -1);
//         adjustStatusCounter(state.overview.statusDistribution, payload.status, 1);
//         if (prev.status === 'Published') {
//           state.overview.kpis.publishedItems = Math.max(0, state.overview.kpis.publishedItems - 1);
//         }
//         if (payload.status === 'Published') {
//           state.overview.kpis.publishedItems += 1;
//         }
//       }

//       state.faqs[idx] = {
//         ...prev,
//         ...payload,
//         lastUpdated: timestamp,
//       };

//       state.overview.recentUpdates.unshift({
//         id: `UPD-${Date.now()}`,
//         itemId: payload.id,
//         title: `FAQ updated – "${payload.question}"`,
//         category: 'FAQ',
//         actor: payload.author || prev.author || 'Admin User',
//         timestamp,
//         status: payload.status,
//         iconType: 'faq',
//       });
//     },

//     duplicateFaqItem: (state, action) => {
//       const source = state.faqs.find((f) => f.id === action.payload);
//       if (!source) return;

//       const timestamp = formatNowTimestamp();
//       const copyFaq = {
//         ...source,
//         id: `FAQ-${Math.floor(100 + Math.random() * 899)}`,
//         question: `${source.question} (Copy)`,
//         status: 'Draft',
//         createdOn: timestamp,
//         lastUpdated: timestamp,
//       };
//       state.faqs.unshift(copyFaq);
//       state.overview.kpis.faqs += 1;
//       state.overview.statusDistribution.totalItems += 1;
//       adjustStatusCounter(state.overview.statusDistribution, 'Draft', 1);
//     },

//     deleteFaqItem: (state, action) => {
//       const idx = state.faqs.findIndex((f) => f.id === action.payload);
//       if (idx === -1) return;

//       const target = state.faqs[idx];
//       state.faqs.splice(idx, 1);
//       state.overview.kpis.faqs = Math.max(0, state.overview.kpis.faqs - 1);
//       if (target.status === 'Published') {
//         state.overview.kpis.publishedItems = Math.max(0, state.overview.kpis.publishedItems - 1);
//       }
//       state.overview.statusDistribution.totalItems = Math.max(
//         0,
//         state.overview.statusDistribution.totalItems - 1
//       );
//       adjustStatusCounter(state.overview.statusDistribution, target.status, -1);
//     },

//     addLegalDocument: (state, action) => {
//       const payload = action.payload;
//       const timestamp = formatNowTimestamp();
//       const newDoc = {
//         id: `LEG-${Math.floor(100 + Math.random() * 899)}`,
//         title: payload.title,
//         documentType: payload.documentType || 'Terms',
//         category: 'Legal Document',
//         version: payload.version || 'v1.0',
//         status: payload.status || 'Published',
//         slug: payload.slug || '',
//         summary: payload.summary || '',
//         body: payload.body || '',
//         author: payload.author || 'Admin User',
//         createdOn: timestamp,
//         lastUpdated: timestamp,
//         versionHistory: [
//           {
//             version: `${payload.version || 'v1.0'} (Current)`,
//             status: payload.status || 'Published',
//             timestamp,
//             actor: payload.author || 'Admin User',
//             active: true,
//           },
//         ],
//       };
//       state.legalDocuments.unshift(newDoc);
//       state.overview.kpis.legalDocuments += 1;
//       if (newDoc.status === 'Published') {
//         state.overview.kpis.publishedItems += 1;
//       }
//       state.overview.statusDistribution.totalItems += 1;
//       adjustStatusCounter(state.overview.statusDistribution, newDoc.status, 1);

//       state.overview.recentUpdates.unshift({
//         id: `UPD-${Date.now()}`,
//         itemId: newDoc.id,
//         title: `${newDoc.title} (${newDoc.version}) added`,
//         category: 'Legal Document',
//         actor: newDoc.author,
//         timestamp,
//         status: newDoc.status,
//         version: newDoc.version,
//         iconType: 'document',
//       });
//     },

//     updateLegalDocument: (state, action) => {
//       const payload = action.payload;
//       const idx = state.legalDocuments.findIndex((d) => d.id === payload.id);
//       if (idx === -1) return;

//       const prev = state.legalDocuments[idx];
//       const timestamp = formatNowTimestamp();

//       if (prev.status !== payload.status) {
//         adjustStatusCounter(state.overview.statusDistribution, prev.status, -1);
//         adjustStatusCounter(state.overview.statusDistribution, payload.status, 1);
//         if (prev.status === 'Published') {
//           state.overview.kpis.publishedItems = Math.max(0, state.overview.kpis.publishedItems - 1);
//         }
//         if (payload.status === 'Published') {
//           state.overview.kpis.publishedItems += 1;
//         }
//       }

//       state.legalDocuments[idx] = {
//         ...prev,
//         ...payload,
//         lastUpdated: timestamp,
//       };

//       state.overview.recentUpdates.unshift({
//         id: `UPD-${Date.now()}`,
//         itemId: payload.id,
//         title: `${payload.title} (${payload.version || prev.version}) updated`,
//         category: 'Legal Document',
//         actor: payload.author || prev.author || 'Admin User',
//         timestamp,
//         status: payload.status,
//         version: payload.version || prev.version,
//         iconType: 'document',
//       });
//     },

//     duplicateLegalDocument: (state, action) => {
//       const source = state.legalDocuments.find((d) => d.id === action.payload);
//       if (!source) return;

//       const timestamp = formatNowTimestamp();
//       const copyDoc = {
//         ...source,
//         id: `LEG-${Math.floor(100 + Math.random() * 899)}`,
//         title: `${source.title} (Copy)`,
//         status: 'Draft',
//         createdOn: timestamp,
//         lastUpdated: timestamp,
//       };
//       state.legalDocuments.unshift(copyDoc);
//       state.overview.kpis.legalDocuments += 1;
//       state.overview.statusDistribution.totalItems += 1;
//       adjustStatusCounter(state.overview.statusDistribution, 'Draft', 1);
//     },

//     createLegalDocumentVersion: (state, action) => {
//       const source = state.legalDocuments.find((d) => d.id === action.payload);
//       if (!source) return;

//       const timestamp = formatNowTimestamp();
//       const rawVer = String(source.version || 'v1.0').replace(/^v/i, '');
//       const parts = rawVer.split('.');
//       const major = Number(parts[0]) || 1;
//       const minor = Number(parts[1] ?? 0) + 1;
//       const nextVersion = `v${major}.${minor}`;

//       const newVerDoc = {
//         ...source,
//         id: `LEG-${Math.floor(100 + Math.random() * 899)}`,
//         version: nextVersion,
//         status: 'Draft',
//         createdOn: timestamp,
//         lastUpdated: timestamp,
//         versionHistory: [
//           {
//             version: `${nextVersion} (Current)`,
//             status: 'Draft',
//             timestamp,
//             actor: 'Admin User',
//             active: true,
//           },
//           {
//             version: source.version || 'v1.0',
//             status: source.status || 'Published',
//             timestamp: source.lastUpdated || timestamp,
//             actor: source.author || 'Admin User',
//           },
//         ],
//       };
//       state.legalDocuments.unshift(newVerDoc);
//       state.overview.kpis.legalDocuments += 1;
//       state.overview.statusDistribution.totalItems += 1;
//       adjustStatusCounter(state.overview.statusDistribution, 'Draft', 1);
//     },

//     deleteLegalDocument: (state, action) => {
//       const idx = state.legalDocuments.findIndex((d) => d.id === action.payload);
//       if (idx === -1) return;

//       const target = state.legalDocuments[idx];
//       state.legalDocuments.splice(idx, 1);
//       state.overview.kpis.legalDocuments = Math.max(0, state.overview.kpis.legalDocuments - 1);
//       if (target.status === 'Published') {
//         state.overview.kpis.publishedItems = Math.max(0, state.overview.kpis.publishedItems - 1);
//       }
//       state.overview.statusDistribution.totalItems = Math.max(
//         0,
//         state.overview.statusDistribution.totalItems - 1
//       );
//       adjustStatusCounter(state.overview.statusDistribution, target.status, -1);
//     },
//   },
// });

// export const {
//   addContentItem,
//   updateContentItem,
//   duplicateContentItem,
//   createContentVersion,
//   deleteContentItem,
//   addFaqItem,
//   updateFaqItem,
//   duplicateFaqItem,
//   deleteFaqItem,
//   addLegalDocument,
//   updateLegalDocument,
//   duplicateLegalDocument,
//   createLegalDocumentVersion,
//   deleteLegalDocument,
// } = contentSlice.actions;

// export default contentSlice.reducer;

import { createSlice } from '@reduxjs/toolkit';

const formatNowTimestamp = () => {
  const now = new Date();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = String(now.getDate()).padStart(2, '0');
  const month = months[now.getMonth()];
  const year = now.getFullYear();
  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${day} ${month} ${year}, ${String(hours).padStart(2, '0')}:${minutes} ${ampm}`;
};

export const normalizeSlug = (value = '') =>
  String(value)
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const resolveRedirect = (redirects = {}, slug = '', depth = 0) => {
  let current = normalizeSlug(slug);
  const visited = new Set();
  while (redirects[current] && !visited.has(current) && depth < 10) {
    visited.add(current);
    current = normalizeSlug(redirects[current]);
    depth += 1;
  }
  return current;
};

const initialState = {
  overview: {
    kpis: {
      totalContents: 8,
      legalDocuments: 4,
      faqs: 26,
      publishedItems: 36,
    },
    statusDistribution: {
      totalItems: 36,
      published: 27,
      draft: 5,
      pendingApproval: 2,
      archived: 2,
    },
    recentUpdates: [
      {
        id: 'UPD-101',
        itemId: 'CNT-1001',
        title: 'Privacy Policy updated',
        category: 'Website Content',
        actor: 'Admin User',
        timestamp: '19 Nov 2026, 04:20 PM',
        status: 'Published',
        version: 'v3.0',
        iconType: 'document',
        history: [
          { label: 'Published', timestamp: '19 Nov 2026, 04:20 PM', actor: 'Admin User', active: true },
          { label: 'Draft Updated', timestamp: '19 Nov 2026, 03:55 PM', actor: 'Admin User' },
          { label: 'Draft Created', timestamp: '18 Nov 2026, 11:10 AM', actor: 'Admin User' },
        ],
      },
      {
        id: 'UPD-102',
        itemId: 'CNT-1004',
        title: 'New FAQ added – "How do I withdraw earnings?"',
        category: 'FAQ',
        actor: 'Admin User',
        timestamp: '19 Nov 2026, 11:10 AM',
        status: 'Published',
        iconType: 'faq',
      },
      {
        id: 'UPD-103',
        itemId: 'CNT-1003',
        title: 'Terms & Conditions (v2.1) published',
        category: 'Legal Document',
        actor: 'Admin User',
        timestamp: '18 Nov 2026, 06:45 PM',
        status: 'Published',
        iconType: 'document',
      },
      {
        id: 'UPD-104',
        itemId: 'CNT-1006',
        title: 'About EduVora content updated',
        category: 'Website Content',
        actor: 'Admin User',
        timestamp: '17 Nov 2026, 02:30 PM',
        status: 'Published',
        iconType: 'document',
      },
      {
        id: 'UPD-105',
        itemId: 'CNT-1002',
        title: 'Refund Policy updated',
        category: 'Website Content',
        actor: 'Admin User',
        timestamp: '16 Nov 2026, 10:15 AM',
        status: 'Published',
        iconType: 'document',
      },
      {
        id: 'UPD-106',
        itemId: 'CNT-1005',
        title: 'What is EduVora?',
        category: 'FAQ',
        actor: 'Admin User',
        timestamp: '17 Nov 2026, 09:40 AM',
        status: 'Draft',
        iconType: 'faq',
      },
      {
        id: 'UPD-107',
        itemId: 'CNT-1003',
        title: 'Version update – Terms & Conditions (v2.0)',
        category: 'Legal Document',
        actor: 'Admin User',
        timestamp: '15 Nov 2026, 05:20 PM',
        status: 'Archived',
        iconType: 'document',
      },
      {
        id: 'UPD-108',
        itemId: 'CNT-1004',
        title: 'How to purchase a package?',
        category: 'FAQ',
        actor: 'Admin User',
        timestamp: '14 Nov 2026, 11:05 AM',
        status: 'Published',
        iconType: 'faq',
      },
      {
        id: 'UPD-109',
        itemId: 'CNT-1002',
        title: 'Refund eligibility details updated',
        category: 'Website Content',
        actor: 'Admin User',
        timestamp: '13 Nov 2026, 04:15 PM',
        status: 'Published',
        iconType: 'document',
      },
      {
        id: 'UPD-110',
        itemId: 'CNT-1004',
        title: 'KYC related FAQ added',
        category: 'FAQ',
        actor: 'Admin User',
        timestamp: '12 Nov 2026, 03:30 PM',
        status: 'Published',
        iconType: 'faq',
      },
      {
        id: 'UPD-111',
        itemId: 'CNT-1007',
        title: 'Affiliate Compliance Policy submitted for review',
        category: 'Legal Document',
        actor: 'Admin User',
        timestamp: '11 Nov 2026, 05:10 PM',
        status: 'Pending Approval',
        iconType: 'document',
      },
      {
        id: 'UPD-112',
        itemId: 'CNT-1008',
        title: 'Q4 Payout Schedule Maintenance Notice archived',
        category: 'Announcement',
        actor: 'Admin User',
        timestamp: '10 Nov 2026, 11:00 AM',
        status: 'Archived',
        iconType: 'announcement',
      },
      {
        id: 'UPD-113',
        itemId: 'CNT-1001',
        title: 'Cookie Consent section added to Privacy Policy',
        category: 'Website Content',
        actor: 'Admin User',
        timestamp: '09 Nov 2026, 04:05 PM',
        status: 'Published',
        iconType: 'document',
      },
      {
        id: 'UPD-114',
        itemId: 'CNT-1004',
        title: 'Commission payout timeline FAQ published',
        category: 'FAQ',
        actor: 'Admin User',
        timestamp: '08 Nov 2026, 01:45 PM',
        status: 'Published',
        iconType: 'faq',
      },
      {
        id: 'UPD-115',
        itemId: 'CNT-1003',
        title: 'Member Code of Conduct updated in Terms',
        category: 'Legal Document',
        actor: 'Admin User',
        timestamp: '07 Nov 2026, 06:15 PM',
        status: 'Published',
        iconType: 'document',
      },
      {
        id: 'UPD-116',
        itemId: 'CNT-1006',
        title: 'Mission & Vision banner copy updated',
        category: 'Website Content',
        actor: 'Admin User',
        timestamp: '06 Nov 2026, 12:30 PM',
        status: 'Published',
        iconType: 'document',
      },
      {
        id: 'UPD-117',
        itemId: 'CNT-1005',
        title: 'Referral bonus calculation FAQ drafted',
        category: 'FAQ',
        actor: 'Admin User',
        timestamp: '05 Nov 2026, 03:20 PM',
        status: 'Draft',
        iconType: 'faq',
      },
      {
        id: 'UPD-118',
        itemId: 'CNT-1002',
        title: 'Course cancellation window clarified',
        category: 'Website Content',
        actor: 'Admin User',
        timestamp: '04 Nov 2026, 10:50 AM',
        status: 'Published',
        iconType: 'document',
      },
      {
        id: 'UPD-119',
        itemId: 'CNT-1007',
        title: 'Partner NDA template uploaded',
        category: 'Legal Document',
        actor: 'Admin User',
        timestamp: '03 Nov 2026, 04:40 PM',
        status: 'Pending Approval',
        iconType: 'document',
      },
      {
        id: 'UPD-120',
        itemId: 'CNT-1004',
        title: 'Bank verification retry steps FAQ published',
        category: 'FAQ',
        actor: 'Admin User',
        timestamp: '02 Nov 2026, 02:10 PM',
        status: 'Published',
        iconType: 'faq',
      },
      {
        id: 'UPD-121',
        itemId: 'CNT-1001',
        title: 'Data retention annex published',
        category: 'Website Content',
        actor: 'Admin User',
        timestamp: '01 Nov 2026, 05:00 PM',
        status: 'Published',
        iconType: 'document',
      },
      {
        id: 'UPD-122',
        itemId: 'CNT-1004',
        title: 'GST invoice download FAQ added',
        category: 'FAQ',
        actor: 'Admin User',
        timestamp: '30 Oct 2026, 11:25 AM',
        status: 'Published',
        iconType: 'faq',
      },
      {
        id: 'UPD-123',
        itemId: 'CNT-1003',
        title: 'Disclaimer & Risk Disclosure v1.8 published',
        category: 'Legal Document',
        actor: 'Admin User',
        timestamp: '29 Oct 2026, 03:55 PM',
        status: 'Published',
        iconType: 'document',
      },
      {
        id: 'UPD-124',
        itemId: 'CNT-1006',
        title: 'Support hours footer note updated',
        category: 'Website Content',
        actor: 'Admin User',
        timestamp: '28 Oct 2026, 09:30 AM',
        status: 'Published',
        iconType: 'document',
      },
    ],
  },
  items: [
    {
      id: 'CNT-1001',
      iconType: 'globe',
      title: 'Privacy Policy',
      category: 'Website Content',
      lastUpdated: '19 Nov 2026, 04:20 PM',
      createdOn: '05 Oct 2026, 11:15 AM',
      status: 'Published',
      author: 'Admin User',
      version: 'v3.0',
      slug: '/privacy-policy',
      summary: 'Explains how EduVora collects, encrypts, processes, and safeguards member personal and KYC data.',
      body: 'At EduVora, we value your privacy and are committed to protecting your personal information.\n\n1. Information We Collect\nWe collect information that you provide to us, such as your name, email address, mobile number, and KYC details for identity verification, commission payouts, and compliance.\n\n2. Data Security & Retention\nAll sensitive profile, wallet, and payment ledger data is encrypted at rest and never shared with unauthorized third parties.',
      versionHistory: [
        {
          version: 'v3.0 (Current)',
          status: 'Published',
          timestamp: '19 Nov 2026, 04:20 PM',
          actor: 'Admin User',
          active: true,
        },
        {
          version: 'v2.1',
          status: 'Published',
          timestamp: '16 Oct 2026, 10:15 AM',
          actor: 'Admin User',
        },
        {
          version: 'v2.0',
          status: 'Archived',
          timestamp: '28 Sep 2026, 03:40 PM',
          actor: 'Admin User',
        },
      ],
    },
    {
      id: 'CNT-1002',
      iconType: 'document',
      title: 'Refund Policy',
      category: 'Website Content',
      lastUpdated: '16 Nov 2026, 10:15 AM',
      createdOn: '02 Oct 2026, 02:10 PM',
      status: 'Published',
      author: 'Admin User',
      version: 'v1.2',
      slug: '/refund-policy',
      summary: 'Defines package cancellation rules, eligibility windows, and wallet/payment refund processing timelines.',
      body: 'Eligible package refund requests submitted within the policy window are verified by the finance team and credited back to the original payment source within 5–7 business days.',
    },
    {
      id: 'CNT-1003',
      iconType: 'document',
      title: 'Terms & Conditions (v2.1)',
      category: 'Legal Document',
      lastUpdated: '18 Nov 2026, 06:45 PM',
      createdOn: '18 Sep 2026, 09:30 AM',
      status: 'Published',
      author: 'Admin User',
      version: 'v2.1',
      slug: '/terms-and-conditions',
      summary: 'Platform terms governing EduVora memberships, digital course access, referral compliance, and payouts.',
      body: 'By registering on EduVora, members agree to abide by the fair referral guidelines, accurate KYC verification requirements, and applicable platform payout compliance policies.',
    },
    {
      id: 'CNT-1004',
      iconType: 'faq',
      title: 'How do I withdraw earnings?',
      category: 'FAQ',
      lastUpdated: '19 Nov 2026, 11:10 AM',
      createdOn: '12 Oct 2026, 04:00 PM',
      status: 'Published',
      author: 'Admin User',
      version: 'v1.0',
      slug: '/faq/withdraw-earnings',
      summary: 'Step-by-step instructions for withdrawing verified wallet balance to a KYC-approved bank account.',
      body: 'Navigate to Wallet -> Withdrawals, ensure your KYC is approved and your available balance meets the minimum threshold, choose your verified bank account, and confirm via OTP.',
    },
    {
      id: 'CNT-1005',
      iconType: 'faq',
      title: 'What is EduVora?',
      category: 'FAQ',
      lastUpdated: '17 Nov 2026, 09:40 AM',
      createdOn: '14 Oct 2026, 11:20 AM',
      status: 'Draft',
      author: 'Admin User',
      version: 'v1.1',
      slug: '/faq/what-is-eduvora',
      summary: 'Overview FAQ introducing EduVora’s digital learning packages, eBooks, audiobooks, and referral rewards.',
      body: 'EduVora is an integrated digital learning and affiliate growth platform offering curated eBooks, audiobooks, structured skill packages, and transparent commission payouts.',
    },
    {
      id: 'CNT-1006',
      iconType: 'globe',
      title: 'About EduVora',
      category: 'Website Content',
      lastUpdated: '17 Nov 2026, 02:30 PM',
      createdOn: '01 Oct 2026, 10:00 AM',
      status: 'Published',
      author: 'Admin User',
      version: 'v1.3',
      slug: '/about',
      summary: 'Company mission, leadership overview, and platform milestones featured on the public About Us page.',
      body: 'Learn, Grow, Earn — EduVora empowers learners across India with accessible digital education resources and community-driven rewards.',
    },
    {
      id: 'CNT-1007',
      iconType: 'document',
      title: 'Affiliate Compliance Policy',
      category: 'Legal Document',
      lastUpdated: '15 Nov 2026, 05:10 PM',
      createdOn: '08 Nov 2026, 01:45 PM',
      status: 'Pending Approval',
      author: 'Admin User',
      version: 'v1.0',
      slug: '/legal/affiliate-compliance',
      summary: 'Guidelines prohibiting misleading income claims and regulating promotional material usage.',
      body: 'All affiliates must present EduVora products accurately and follow brand communication standards across social media and referral campaigns.',
    },
    {
      id: 'CNT-1008',
      iconType: 'announcement',
      title: 'Q4 Payout Schedule Maintenance Notice',
      category: 'Announcement',
      lastUpdated: '12 Nov 2026, 11:00 AM',
      createdOn: '01 Nov 2026, 09:00 AM',
      status: 'Archived',
      author: 'Admin User',
      version: 'v1.0',
      slug: '/announcements/q4-payout-notice',
      summary: 'Scheduled banking gateway maintenance notification previously displayed on member dashboards.',
      body: 'Routine settlement maintenance completed without disruption to scheduled member payouts.',
    },
  ],
  faqs: [
    {
      id: 'FAQ-101',
      question: 'How do I create an account on EduVora?',
      category: 'Account',
      status: 'Published',
      lastUpdated: '19 Nov 2026, 04:20 PM',
      createdOn: '05 Oct 2026, 10:00 AM',
      author: 'Admin User',
      answer: 'Click on Register from the EduVora homepage, enter your full name, valid email address, mobile number, and optional sponsor referral code, then verify your email via the OTP sent to your inbox.',
    },
    {
      id: 'FAQ-102',
      question: 'What are the available packages?',
      category: 'Packages',
      status: 'Published',
      lastUpdated: '19 Nov 2026, 11:10 AM',
      createdOn: '05 Oct 2026, 10:30 AM',
      author: 'Admin User',
      answer: 'EduVora offers Starter, Growth, Pro, and Premium learning packages with curated eBooks, audiobooks, skill modules, and affiliate commission eligibility.',
    },
    {
      id: 'FAQ-103',
      question: 'How can I purchase a package?',
      category: 'Packages',
      status: 'Published',
      lastUpdated: '18 Nov 2026, 06:45 PM',
      createdOn: '06 Oct 2026, 11:00 AM',
      author: 'Admin User',
      answer: 'Sign in to your EduVora account, open the Packages section, compare included resources, select your preferred package, and complete checkout via UPI, Card, or Net Banking.',
    },
    {
      id: 'FAQ-104',
      question: 'Which payment methods are supported?',
      category: 'Payments',
      status: 'Published',
      lastUpdated: '18 Nov 2026, 03:30 PM',
      createdOn: '07 Oct 2026, 02:15 PM',
      author: 'Admin User',
      answer: 'We support instant UPI (GPay, PhonePe, Paytm), Debit/Credit Cards (Visa, Mastercard, RuPay), and major Indian Net Banking options powered by Razorpay.',
    },
    {
      id: 'FAQ-105',
      question: 'How do referrals work on EduVora?',
      category: 'Referrals',
      status: 'Published',
      lastUpdated: '17 Nov 2026, 02:30 PM',
      createdOn: '08 Oct 2026, 09:45 AM',
      author: 'Admin User',
      answer: 'Once your package is active, share your unique referral link from the Dashboard. When someone registers and purchases a qualifying package using your link, you earn level-based commission.',
    },
    {
      id: 'FAQ-106',
      question: 'What is a Level 1 and Level 2 referral?',
      category: 'Referrals',
      status: 'Published',
      lastUpdated: '17 Nov 2026, 11:45 AM',
      createdOn: '08 Oct 2026, 10:15 AM',
      author: 'Admin User',
      answer: 'A Level 1 referral is a member who joins directly through your referral link. A Level 2 referral is a member invited by one of your direct Level 1 referrals.',
    },
    {
      id: 'FAQ-107',
      question: 'When will I receive my commission?',
      category: 'Wallet',
      status: 'Draft',
      lastUpdated: '16 Nov 2026, 05:20 PM',
      createdOn: '09 Oct 2026, 01:00 PM',
      author: 'Admin User',
      answer: 'Eligible commissions appear in On Hold balance during the verification cooling window and automatically move to Available Wallet Balance once verified.',
    },
    {
      id: 'FAQ-108',
      question: 'How can I withdraw my earnings?',
      category: 'Wallet',
      status: 'Draft',
      lastUpdated: '16 Nov 2026, 11:10 AM',
      createdOn: '09 Oct 2026, 02:30 PM',
      author: 'Admin User',
      answer: 'Ensure your KYC is approved and bank details are verified. Go to Wallet -> Withdrawals, enter an amount above the minimum payout threshold, and confirm via OTP.',
    },
    {
      id: 'FAQ-109',
      question: 'Is KYC mandatory?',
      category: 'Others',
      status: 'Published',
      lastUpdated: '15 Nov 2026, 04:00 PM',
      createdOn: '10 Oct 2026, 12:00 PM',
      author: 'Admin User',
      answer: 'Yes. Completed KYC verification (Aadhaar/PAN and verified bank account) is required before initiating any commission payout or wallet withdrawal.',
    },
    {
      id: 'FAQ-110',
      question: 'How long does KYC verification take?',
      category: 'Others',
      status: 'Published',
      lastUpdated: '15 Nov 2026, 10:30 AM',
      createdOn: '10 Oct 2026, 01:15 PM',
      author: 'Admin User',
      answer: 'Most clear KYC submissions are verified by our compliance team within 24–48 business hours. You will receive an email notification once approved.',
    },
    {
      id: 'FAQ-111',
      question: 'How do I reset my forgotten password?',
      category: 'Account',
      status: 'Published',
      lastUpdated: '14 Nov 2026, 06:00 PM',
      createdOn: '11 Oct 2026, 09:30 AM',
      author: 'Admin User',
      answer: 'On the Login screen, click Forgot Password, enter your registered email address, verify the OTP, and set a new strong password.',
    },
    {
      id: 'FAQ-112',
      question: 'Can I update my registered email or phone number?',
      category: 'Account',
      status: 'Published',
      lastUpdated: '14 Nov 2026, 01:20 PM',
      createdOn: '11 Oct 2026, 11:00 AM',
      author: 'Admin User',
      answer: 'You can request a mobile or email update from Profile Settings or by raising a verified support ticket.',
    },
    {
      id: 'FAQ-113',
      question: 'Why is my account temporarily restricted?',
      category: 'Account',
      status: 'Draft',
      lastUpdated: '13 Nov 2026, 04:45 PM',
      createdOn: '12 Oct 2026, 03:20 PM',
      author: 'Admin User',
      answer: 'Accounts may be temporarily restricted during compliance reviews, suspicious login attempts, or incomplete KYC checks. Contact Support for rapid resolution.',
    },
    {
      id: 'FAQ-114',
      question: 'Can I log in using Google Sign-In?',
      category: 'Account',
      status: 'Published',
      lastUpdated: '12 Nov 2026, 05:10 PM',
      createdOn: '13 Oct 2026, 10:10 AM',
      author: 'Admin User',
      answer: 'Yes, you can sign in using Continue with Google if your Gmail matches your registered EduVora email address.',
    },
    {
      id: 'FAQ-115',
      question: 'How do I enable two-factor OTP alerts?',
      category: 'Account',
      status: 'Archived',
      lastUpdated: '11 Nov 2026, 11:00 AM',
      createdOn: '14 Oct 2026, 04:00 PM',
      author: 'Admin User',
      answer: 'Legacy email OTP toggle notice archived after automatic login OTP security became enabled by default for all members.',
    },
    {
      id: 'FAQ-116',
      question: 'Can I upgrade my package later?',
      category: 'Packages',
      status: 'Published',
      lastUpdated: '11 Nov 2026, 09:40 AM',
      createdOn: '15 Oct 2026, 10:00 AM',
      author: 'Admin User',
      answer: 'Yes! Visit Packages -> Upgrade Plan inside your dashboard to unlock higher-tier eBooks, audiobooks, and commission tiers.',
    },
    {
      id: 'FAQ-117',
      question: 'How long do I retain access to eBooks and audiobooks?',
      category: 'Packages',
      status: 'Published',
      lastUpdated: '10 Nov 2026, 03:15 PM',
      createdOn: '16 Oct 2026, 01:30 PM',
      author: 'Admin User',
      answer: 'Once purchased, your package learning library remains accessible as long as your EduVora account remains active and in good standing.',
    },
    {
      id: 'FAQ-118',
      question: 'Can I download eBooks for offline reading?',
      category: 'Packages',
      status: 'Published',
      lastUpdated: '09 Nov 2026, 02:00 PM',
      createdOn: '17 Oct 2026, 05:10 PM',
      author: 'Admin User',
      answer: 'Authorized eBooks can be read directly inside the EduVora reader with seamless bookmark sync across your devices.',
    },
    {
      id: 'FAQ-119',
      question: 'What if my payment was debited but order stayed Pending?',
      category: 'Payments',
      status: 'Published',
      lastUpdated: '08 Nov 2026, 05:40 PM',
      createdOn: '18 Oct 2026, 11:45 AM',
      author: 'Admin User',
      answer: 'Pending gateway transactions auto-reconcile within 15–30 minutes. If unresolved, submit your Transaction ID to Support for verification.',
    },
    {
      id: 'FAQ-120',
      question: 'Where can I download my GST invoice?',
      category: 'Payments',
      status: 'Published',
      lastUpdated: '07 Nov 2026, 04:10 PM',
      createdOn: '19 Oct 2026, 02:00 PM',
      author: 'Admin User',
      answer: 'Open Orders & Purchases in your dashboard and click Download Invoice beside any completed order.',
    },
    {
      id: 'FAQ-121',
      question: 'How are order refunds credited?',
      category: 'Payments',
      status: 'Draft',
      lastUpdated: '06 Nov 2026, 12:30 PM',
      createdOn: '20 Oct 2026, 09:50 AM',
      author: 'Admin User',
      answer: 'Approved refunds are initiated to your original payment method and typically reflect within 5–7 business days depending on your bank.',
    },
    {
      id: 'FAQ-122',
      question: 'Where can I find my referral link and code?',
      category: 'Referrals',
      status: 'Published',
      lastUpdated: '05 Nov 2026, 06:20 PM',
      createdOn: '21 Oct 2026, 03:30 PM',
      author: 'Admin User',
      answer: 'Your unique referral link and invite code are displayed at the top of the Referrals section on your dashboard with one-click copy.',
    },
    {
      id: 'FAQ-123',
      question: 'Why did a referral commission get reversed?',
      category: 'Referrals',
      status: 'Published',
      lastUpdated: '04 Nov 2026, 10:45 AM',
      createdOn: '22 Oct 2026, 11:15 AM',
      author: 'Admin User',
      answer: 'Commissions are reversed automatically if the underlying referral order is refunded, cancelled, or flagged for policy violation.',
    },
    {
      id: 'FAQ-124',
      question: 'What is the minimum wallet withdrawal limit?',
      category: 'Wallet',
      status: 'Published',
      lastUpdated: '03 Nov 2026, 03:00 PM',
      createdOn: '23 Oct 2026, 04:05 PM',
      author: 'Admin User',
      answer: 'You can initiate a bank withdrawal once your Available Wallet Balance reaches or exceeds the platform minimum threshold shown in Wallet Settings.',
    },
    {
      id: 'FAQ-125',
      question: 'How can I contact EduVora Support?',
      category: 'Others',
      status: 'Published',
      lastUpdated: '02 Nov 2026, 01:15 PM',
      createdOn: '24 Oct 2026, 10:30 AM',
      author: 'Admin User',
      answer: 'Visit Help & Support in your portal to browse FAQs or raise a support ticket. Our team responds Mon – Sat, 9:30 AM – 7:00 PM IST.',
    },
    {
      id: 'FAQ-126',
      question: 'Legacy promotional voucher redemption terms',
      category: 'Others',
      status: 'Archived',
      lastUpdated: '01 Nov 2026, 09:30 AM',
      createdOn: '25 Oct 2026, 12:00 PM',
      author: 'Admin User',
      answer: 'Archived FAQ covering earlier promotional coupon redemption rules replaced by current package offers.',
    },
  ],
  legalDocuments: [
    {
      id: 'LEG-101',
      title: 'Terms & Conditions',
      documentType: 'Terms',
      category: 'Legal Document',
      version: 'v2.1',
      publishedOn: '18 Nov 2026, 06:45 PM',
      lastUpdated: '18 Nov 2026, 06:45 PM',
      createdOn: '01 Jul 2026, 11:30 AM',
      status: 'Published',
      author: 'Admin User',
      slug: 'terms-and-conditions',
      urlPath: '/terms-and-conditions',
      summary: 'Terms and conditions for using the EduVora platform.',
      body: `1. Introduction
Welcome to EduVora. These Terms & Conditions ("Terms") govern your access to and use of the EduVora website, mobile application and services (collectively, the "Platform"). By accessing or using EduVora, you agree to be bound by these Terms.

2. Eligibility
You must be at least 18 years old, or the age of majority in your jurisdiction, to use our Platform. By registering, you confirm that you meet this eligibility requirement.

3. User Account
- You must provide accurate, complete and up-to-date information during registration.
- You are responsible for maintaining the confidentiality of your login credentials.
- You agree to notify us immediately of any unauthorized use of your account.

4. Use of the Platform
You agree to use EduVora only for lawful purposes and in accordance with these Terms. You shall not:
- Misuse, copy or distribute the content without authorization.
- Engage in any activity that violates applicable laws or regulations.
- Attempt to gain unauthorized access to our systems or other user accounts.`,
      versionHistory: [
        {
          version: 'v2.1',
          status: 'Published',
          publishedOn: '18 Nov 2026, 06:45 PM',
          updatedBy: 'Admin User',
          notes: 'Updated Section 3 User Account & Section 4 Platform Usage clauses.',
        },
        {
          version: 'v2.0',
          status: 'Superseded',
          publishedOn: '12 Sep 2026, 10:20 AM',
          updatedBy: 'Admin User',
          notes: 'Added digital product licensing and KYC payout eligibility requirements.',
        },
        {
          version: 'v1.0',
          status: 'Superseded',
          publishedOn: '01 Jul 2026, 11:30 AM',
          updatedBy: 'Admin User',
          notes: 'Initial Terms & Conditions release.',
        },
      ],
      auditLogs: [
        {
          id: 'LAU-204',
          action: 'Published v2.1',
          actor: 'Admin User',
          timestamp: '18 Nov 2026, 06:45 PM',
          remarks: 'Approved updated eligibility and platform usage clauses for production.',
        },
        {
          id: 'LAU-203',
          action: 'Edited Draft v2.1',
          actor: 'Admin User',
          timestamp: '18 Nov 2026, 05:10 PM',
          remarks: 'Added bullet points under User Account security obligations.',
        },
        {
          id: 'LAU-202',
          action: 'Superseded v2.0',
          actor: 'Admin User',
          timestamp: '12 Sep 2026, 10:20 AM',
          remarks: 'Replaced earlier v2.0 release with compliance update.',
        },
        {
          id: 'LAU-201',
          action: 'Created v1.0',
          actor: 'Admin User',
          timestamp: '01 Jul 2026, 11:30 AM',
          remarks: 'Initial legal document published on EduVora.',
        },
      ],
    },
    {
      id: 'LEG-102',
      title: 'User Agreement',
      documentType: 'Agreement',
      category: 'Legal Document',
      version: 'v1.3',
      lastUpdated: '12 Nov 2026, 02:10 PM',
      createdOn: '22 Sep 2026, 11:00 AM',
      status: 'Published',
      author: 'Admin User',
      slug: 'user-agreement',
      urlPath: '/user-agreement',
      summary: 'Defines mutual rights, commission payout obligations, and dispute resolution terms between EduVora and members.',
      body: 'This User Agreement outlines the relationship between EduVora Technologies Pvt. Ltd. and registered members.\n\n1. Member Responsibilities\nMembers agree not to engage in automated spam, duplicate account creation, or misleading promotional representations.\n\n2. Payout & Settlement Terms\nVerified wallet balances are eligible for bank payout upon completion of KYC and minimum withdrawal criteria.',
      versionHistory: [
        {
          version: 'v1.3 (Current)',
          status: 'Published',
          timestamp: '12 Nov 2026, 02:10 PM',
          actor: 'Admin User',
          active: true,
        },
        {
          version: 'v1.0',
          status: 'Archived',
          timestamp: '22 Sep 2026, 11:00 AM',
          actor: 'Admin User',
        },
      ],
    },
    {
      id: 'LEG-103',
      title: 'Disclaimer',
      documentType: 'Disclaimer',
      category: 'Legal Document',
      version: 'v1.0',
      lastUpdated: '05 Nov 2026, 04:00 PM',
      createdOn: '05 Nov 2026, 04:00 PM',
      status: 'Published',
      author: 'Admin User',
      slug: 'disclaimer',
      urlPath: '/disclaimer',
      summary: 'Clarifies educational content scope, earnings disclaimers, and third-party gateway limitation of liability.',
      body: 'The educational packages, eBooks, and audiobooks provided on EduVora are intended strictly for skill development and informational learning.\n\n1. Earnings & Referral Disclaimer\nCommission earnings depend solely on legitimate customer referrals and qualifying package purchases; no guaranteed income is implied.\n\n2. Third-Party Services\nPayment gateway processing and external banking settlements are subject to partner bank uptime and regulatory checks.',
    },
    {
      id: 'LEG-104',
      title: 'Cookie Policy',
      documentType: 'Policy',
      category: 'Legal Document',
      version: 'v1.0',
      lastUpdated: '05 Nov 2026, 03:45 PM',
      createdOn: '05 Nov 2026, 03:45 PM',
      status: 'Published',
      author: 'Admin User',
      slug: 'cookie-policy',
      urlPath: '/cookie-policy',
      summary: 'Explains essential session cookies, security tokens, and analytics preferences used across EduVora portals.',
      body: 'EduVora uses strictly necessary session tokens and lightweight preference storage to keep your account authenticated and secure.\n\n1. Essential Cookies\nRequired for login state preservation, CSRF protection, and payment checkout continuity.\n\n2. Managing Preferences\nYou may adjust browser cookie permissions at any time, though disabling essential cookies may restrict portal sign-in.',
    },
  ],
  slugRedirects: {},
};

const adjustStatusCounter = (dist, status, delta) => {
  if (status === 'Published') dist.published = Math.max(0, dist.published + delta);
  else if (status === 'Draft') dist.draft = Math.max(0, dist.draft + delta);
  else if (status === 'Pending Approval') dist.pendingApproval = Math.max(0, dist.pendingApproval + delta);
  else if (status === 'Archived') dist.archived = Math.max(0, dist.archived + delta);
};

const adjustCategoryKpi = (kpis, category, delta) => {
  if (category === 'Legal Document') kpis.legalDocuments = Math.max(0, kpis.legalDocuments + delta);
  else if (category === 'FAQ') kpis.faqs = Math.max(0, kpis.faqs + delta);
  else kpis.totalContents = Math.max(0, kpis.totalContents + delta);
};

const contentSlice = createSlice({
  name: 'content',
  initialState,
  reducers: {
    addContentItem: (state, action) => {
      const payload = action.payload;
      const timestamp = payload.lastUpdated || formatNowTimestamp();
      const newItem = {
        ...payload,
        id: payload.id || `CNT-${Math.floor(1000 + Math.random() * 8999)}`,
        lastUpdated: timestamp,
        createdOn: payload.createdOn || timestamp,
        author: payload.author || 'Admin User',
      };

      state.items.unshift(newItem);
      adjustCategoryKpi(state.overview.kpis, newItem.category, 1);
      if (newItem.status === 'Published') {
        state.overview.kpis.publishedItems += 1;
      }
      state.overview.statusDistribution.totalItems += 1;
      adjustStatusCounter(state.overview.statusDistribution, newItem.status, 1);

      const actionVerb = newItem.status === 'Published' ? 'published' : 'added';
      const recentTitle =
        newItem.category === 'FAQ'
          ? `New FAQ ${actionVerb} – "${newItem.title}"`
          : `${newItem.title} ${actionVerb}`;

      state.overview.recentUpdates.unshift({
        id: `UPD-${Date.now()}`,
        itemId: newItem.id,
        title: recentTitle,
        category: newItem.category,
        actor: newItem.author,
        timestamp,
        status: newItem.status,
        iconType: newItem.category === 'FAQ' ? 'faq' : 'document',
      });
      if (state.overview.recentUpdates.length > 30) {
        state.overview.recentUpdates.pop();
      }
    },

    updateContentItem: (state, action) => {
      const payload = action.payload;
      const idx = state.items.findIndex((item) => item.id === payload.id);
      if (idx === -1) return;

      const prev = state.items[idx];
      const timestamp = formatNowTimestamp();

      if (prev.category !== payload.category) {
        adjustCategoryKpi(state.overview.kpis, prev.category, -1);
        adjustCategoryKpi(state.overview.kpis, payload.category, 1);
      }

      if (prev.status !== payload.status) {
        adjustStatusCounter(state.overview.statusDistribution, prev.status, -1);
        adjustStatusCounter(state.overview.statusDistribution, payload.status, 1);
        if (prev.status === 'Published') {
          state.overview.kpis.publishedItems = Math.max(0, state.overview.kpis.publishedItems - 1);
        }
        if (payload.status === 'Published') {
          state.overview.kpis.publishedItems += 1;
        }
      }

      const updated = {
        ...prev,
        ...payload,
        lastUpdated: timestamp,
      };
      state.items[idx] = updated;

      state.overview.recentUpdates.unshift({
        id: `UPD-${Date.now()}`,
        itemId: updated.id,
        title: `${updated.title} updated`,
        category: updated.category,
        actor: updated.author || 'Admin User',
        timestamp,
        status: updated.status,
        iconType: updated.category === 'FAQ' ? 'faq' : 'document',
      });
      if (state.overview.recentUpdates.length > 30) {
        state.overview.recentUpdates.pop();
      }
    },

    duplicateContentItem: (state, action) => {
      const source = state.items.find((item) => item.id === action.payload);
      if (!source) return;

      const timestamp = formatNowTimestamp();
      const copyItem = {
        ...source,
        id: `CNT-${Math.floor(1000 + Math.random() * 8999)}`,
        title: `${source.title} (Copy)`,
        status: 'Draft',
        lastUpdated: timestamp,
        slug: source.slug ? `${source.slug}-copy` : '',
      };

      state.items.unshift(copyItem);
      adjustCategoryKpi(state.overview.kpis, copyItem.category, 1);
      state.overview.statusDistribution.totalItems += 1;
      adjustStatusCounter(state.overview.statusDistribution, 'Draft', 1);

      state.overview.recentUpdates.unshift({
        id: `UPD-${Date.now()}`,
        itemId: copyItem.id,
        title: `${source.title} duplicated as Draft`,
        category: copyItem.category,
        actor: 'Admin User',
        timestamp,
        status: 'Draft',
        version: copyItem.version || 'v1.0',
        iconType: copyItem.category === 'FAQ' ? 'faq' : 'document',
      });
      if (state.overview.recentUpdates.length > 30) {
        state.overview.recentUpdates.pop();
      }
    },

    createContentVersion: (state, action) => {
      const source = state.items.find((item) => item.id === action.payload);
      if (!source) return;

      const timestamp = formatNowTimestamp();
      const rawVer = String(source.version || 'v1.0').replace(/^v/i, '');
      const parts = rawVer.split('.');
      const major = Number(parts[0]) || 1;
      const minor = Number(parts[1] ?? 0) + 1;
      const nextVersion = `v${major}.${minor}`;

      const newVersionItem = {
        ...source,
        id: `CNT-${Math.floor(1000 + Math.random() * 8999)}`,
        version: nextVersion,
        status: 'Draft',
        lastUpdated: timestamp,
        createdOn: source.createdOn || timestamp,
        author: 'Admin User',
        versionHistory: [
          {
            version: `${nextVersion} (Current)`,
            status: 'Draft',
            timestamp,
            actor: 'Admin User',
            active: true,
          },
          {
            version: source.version || 'v1.0',
            status: source.status || 'Published',
            timestamp: source.lastUpdated || timestamp,
            actor: source.author || 'Admin User',
          },
        ],
      };

      state.items.unshift(newVersionItem);
      adjustCategoryKpi(state.overview.kpis, newVersionItem.category, 1);
      state.overview.statusDistribution.totalItems += 1;
      adjustStatusCounter(state.overview.statusDistribution, 'Draft', 1);

      state.overview.recentUpdates.unshift({
        id: `UPD-${Date.now()}`,
        itemId: newVersionItem.id,
        title: `New version ${nextVersion} created – ${source.title}`,
        category: newVersionItem.category,
        actor: 'Admin User',
        timestamp,
        status: 'Draft',
        version: nextVersion,
        iconType: newVersionItem.category === 'FAQ' ? 'faq' : 'document',
      });
      if (state.overview.recentUpdates.length > 30) {
        state.overview.recentUpdates.pop();
      }
    },

    deleteContentItem: (state, action) => {
      const idx = state.items.findIndex((item) => item.id === action.payload);
      if (idx === -1) return;

      const target = state.items[idx];
      state.items.splice(idx, 1);
      adjustCategoryKpi(state.overview.kpis, target.category, -1);
      if (target.status === 'Published') {
        state.overview.kpis.publishedItems = Math.max(0, state.overview.kpis.publishedItems - 1);
      }
      state.overview.statusDistribution.totalItems = Math.max(
        0,
        state.overview.statusDistribution.totalItems - 1
      );
      adjustStatusCounter(state.overview.statusDistribution, target.status, -1);
    },

    addFaqItem: (state, action) => {
      const payload = action.payload;
      const timestamp = formatNowTimestamp();
      const newFaq = {
        id: `FAQ-${Math.floor(100 + Math.random() * 899)}`,
        question: payload.question,
        category: payload.category || 'Others',
        status: payload.status || 'Published',
        answer: payload.answer || '',
        author: payload.author || 'Admin User',
        createdOn: timestamp,
        lastUpdated: timestamp,
      };
      state.faqs.unshift(newFaq);
      state.overview.kpis.faqs += 1;
      if (newFaq.status === 'Published') {
        state.overview.kpis.publishedItems += 1;
      }
      state.overview.statusDistribution.totalItems += 1;
      adjustStatusCounter(state.overview.statusDistribution, newFaq.status, 1);

      state.overview.recentUpdates.unshift({
        id: `UPD-${Date.now()}`,
        itemId: newFaq.id,
        title: `New FAQ added – "${newFaq.question}"`,
        category: 'FAQ',
        actor: newFaq.author,
        timestamp,
        status: newFaq.status,
        iconType: 'faq',
      });
    },

    updateFaqItem: (state, action) => {
      const payload = action.payload;
      const idx = state.faqs.findIndex((f) => f.id === payload.id);
      if (idx === -1) return;

      const prev = state.faqs[idx];
      const timestamp = formatNowTimestamp();

      if (prev.status !== payload.status) {
        adjustStatusCounter(state.overview.statusDistribution, prev.status, -1);
        adjustStatusCounter(state.overview.statusDistribution, payload.status, 1);
        if (prev.status === 'Published') {
          state.overview.kpis.publishedItems = Math.max(0, state.overview.kpis.publishedItems - 1);
        }
        if (payload.status === 'Published') {
          state.overview.kpis.publishedItems += 1;
        }
      }

      state.faqs[idx] = {
        ...prev,
        ...payload,
        lastUpdated: timestamp,
      };

      state.overview.recentUpdates.unshift({
        id: `UPD-${Date.now()}`,
        itemId: payload.id,
        title: `FAQ updated – "${payload.question}"`,
        category: 'FAQ',
        actor: payload.author || prev.author || 'Admin User',
        timestamp,
        status: payload.status,
        iconType: 'faq',
      });
    },

    duplicateFaqItem: (state, action) => {
      const source = state.faqs.find((f) => f.id === action.payload);
      if (!source) return;

      const timestamp = formatNowTimestamp();
      const copyFaq = {
        ...source,
        id: `FAQ-${Math.floor(100 + Math.random() * 899)}`,
        question: `${source.question} (Copy)`,
        status: 'Draft',
        createdOn: timestamp,
        lastUpdated: timestamp,
      };
      state.faqs.unshift(copyFaq);
      state.overview.kpis.faqs += 1;
      state.overview.statusDistribution.totalItems += 1;
      adjustStatusCounter(state.overview.statusDistribution, 'Draft', 1);
    },

    deleteFaqItem: (state, action) => {
      const idx = state.faqs.findIndex((f) => f.id === action.payload);
      if (idx === -1) return;

      const target = state.faqs[idx];
      state.faqs.splice(idx, 1);
      state.overview.kpis.faqs = Math.max(0, state.overview.kpis.faqs - 1);
      if (target.status === 'Published') {
        state.overview.kpis.publishedItems = Math.max(0, state.overview.kpis.publishedItems - 1);
      }
      state.overview.statusDistribution.totalItems = Math.max(
        0,
        state.overview.statusDistribution.totalItems - 1
      );
      adjustStatusCounter(state.overview.statusDistribution, target.status, -1);
    },

    addLegalDocument: (state, action) => {
      const payload = action.payload;
      const timestamp = formatNowTimestamp();
      const slug = normalizeSlug(payload.slug || payload.urlPath || payload.title);
      const body = payload.body || payload.content || '';
      const newDoc = {
        id: payload.id || `LEG-${Math.floor(100 + Math.random() * 899)}`,
        title: payload.title,
        documentType: payload.documentType || 'Terms',
        category: 'Legal Document',
        version: payload.version || 'v1.0',
        status: payload.status || 'Published',
        slug,
        urlPath: `/${slug}`,
        summary: payload.summary || '',
        body,
        author: payload.author || 'Admin User',
        createdOn: timestamp,
        lastUpdated: timestamp,
        versionHistory: [
          {
            version: `${payload.version || 'v1.0'} (Current)`,
            status: payload.status || 'Published',
            timestamp,
            actor: payload.author || 'Admin User',
            active: true,
          },
        ],
      };

      if (state.slugRedirects && slug) {
        delete state.slugRedirects[slug];
      }

      state.legalDocuments.unshift(newDoc);
      state.overview.kpis.legalDocuments += 1;
      if (newDoc.status === 'Published') {
        state.overview.kpis.publishedItems += 1;
      }
      state.overview.statusDistribution.totalItems += 1;
      adjustStatusCounter(state.overview.statusDistribution, newDoc.status, 1);

      state.overview.recentUpdates.unshift({
        id: `UPD-${Date.now()}`,
        itemId: newDoc.id,
        title: `${newDoc.title} (${newDoc.version}) added`,
        category: 'Legal Document',
        actor: newDoc.author,
        timestamp,
        status: newDoc.status,
        version: newDoc.version,
        iconType: 'document',
      });
    },

    updateLegalDocument: (state, action) => {
      const payload = action.payload;
      const idx = state.legalDocuments.findIndex((d) => d.id === payload.id);
      if (idx === -1) return;

      const prev = state.legalDocuments[idx];
      const timestamp = formatNowTimestamp();
      const prevSlug = normalizeSlug(prev.slug || prev.urlPath || prev.title);
      const nextSlug = normalizeSlug(payload.slug || payload.urlPath || payload.title || prevSlug);

      if (prev.status !== payload.status) {
        adjustStatusCounter(state.overview.statusDistribution, prev.status, -1);
        adjustStatusCounter(state.overview.statusDistribution, payload.status, 1);
        if (prev.status === 'Published') {
          state.overview.kpis.publishedItems = Math.max(0, state.overview.kpis.publishedItems - 1);
        }
        if (payload.status === 'Published') {
          state.overview.kpis.publishedItems += 1;
        }
      }

      if (!state.slugRedirects) state.slugRedirects = {};
      if (prevSlug && nextSlug && prevSlug !== nextSlug) {
        state.slugRedirects[prevSlug] = nextSlug;
        Object.keys(state.slugRedirects).forEach((key) => {
          if (state.slugRedirects[key] === prevSlug && key === nextSlug) {
            delete state.slugRedirects[key];
          }
        });
      }
      if (nextSlug) {
        delete state.slugRedirects[nextSlug];
      }

      state.legalDocuments[idx] = {
        ...prev,
        ...payload,
        slug: nextSlug,
        urlPath: `/${nextSlug}`,
        body: payload.body ?? payload.content ?? prev.body ?? '',
        lastUpdated: timestamp,
      };

      state.overview.recentUpdates.unshift({
        id: `UPD-${Date.now()}`,
        itemId: payload.id,
        title: `${payload.title} (${payload.version || prev.version}) updated`,
        category: 'Legal Document',
        actor: payload.author || prev.author || 'Admin User',
        timestamp,
        status: payload.status,
        version: payload.version || prev.version,
        iconType: 'document',
      });
    },

    duplicateLegalDocument: (state, action) => {
      const source = state.legalDocuments.find((d) => d.id === action.payload);
      if (!source) return;

      const timestamp = formatNowTimestamp();
      const baseSlug = normalizeSlug(source.slug || source.urlPath || source.title);
      const copySlug = normalizeSlug(`${baseSlug}-copy-${Date.now().toString().slice(-4)}`);

      const copyDoc = {
        ...source,
        id: `LEG-${Math.floor(100 + Math.random() * 899)}`,
        title: `${source.title} (Copy)`,
        slug: copySlug,
        urlPath: `/${copySlug}`,
        status: 'Draft',
        createdOn: timestamp,
        lastUpdated: timestamp,
      };
      state.legalDocuments.unshift(copyDoc);
      state.overview.kpis.legalDocuments += 1;
      state.overview.statusDistribution.totalItems += 1;
      adjustStatusCounter(state.overview.statusDistribution, 'Draft', 1);
    },

    createLegalDocumentVersion: (state, action) => {
      const source = state.legalDocuments.find((d) => d.id === action.payload);
      if (!source) return;

      const timestamp = formatNowTimestamp();
      const rawVer = String(source.version || 'v1.0').replace(/^v/i, '');
      const parts = rawVer.split('.');
      const major = Number(parts[0]) || 1;
      const minor = Number(parts[1] ?? 0) + 1;
      const nextVersion = `v${major}.${minor}`;
      const baseSlug = normalizeSlug(source.slug || source.urlPath || source.title);

      const newVerDoc = {
        ...source,
        id: `LEG-${Math.floor(100 + Math.random() * 899)}`,
        version: nextVersion,
        slug: baseSlug,
        urlPath: `/${baseSlug}`,
        status: 'Draft',
        createdOn: timestamp,
        lastUpdated: timestamp,
        versionHistory: [
          {
            version: `${nextVersion} (Current)`,
            status: 'Draft',
            timestamp,
            actor: 'Admin User',
            active: true,
          },
          {
            version: source.version || 'v1.0',
            status: source.status || 'Published',
            timestamp: source.lastUpdated || timestamp,
            actor: source.author || 'Admin User',
          },
        ],
      };
      state.legalDocuments.unshift(newVerDoc);
      state.overview.kpis.legalDocuments += 1;
      state.overview.statusDistribution.totalItems += 1;
      adjustStatusCounter(state.overview.statusDistribution, 'Draft', 1);
    },

    deleteLegalDocument: (state, action) => {
      const idx = state.legalDocuments.findIndex((d) => d.id === action.payload);
      if (idx === -1) return;

      const target = state.legalDocuments[idx];
      const targetSlug = normalizeSlug(target.slug || target.urlPath || target.title);
      state.legalDocuments.splice(idx, 1);

      if (state.slugRedirects && targetSlug) {
        delete state.slugRedirects[targetSlug];
        Object.keys(state.slugRedirects).forEach((oldSlug) => {
          if (state.slugRedirects[oldSlug] === targetSlug) {
            delete state.slugRedirects[oldSlug];
          }
        });
      }

      state.overview.kpis.legalDocuments = Math.max(0, state.overview.kpis.legalDocuments - 1);
      if (target.status === 'Published') {
        state.overview.kpis.publishedItems = Math.max(0, state.overview.kpis.publishedItems - 1);
      }
      state.overview.statusDistribution.totalItems = Math.max(
        0,
        state.overview.statusDistribution.totalItems - 1
      );
      adjustStatusCounter(state.overview.statusDistribution, target.status, -1);
    },
  },
});

export const selectLegalDocBySlug = (state, rawSlug) => {
  const normalized = normalizeSlug(rawSlug);
  const redirects = state.content?.slugRedirects || {};
  const resolvedSlug = resolveRedirect(redirects, normalized);
  const docs = state.content?.legalDocuments || [];

  const doc =
    docs.find(
      (d) =>
        d.status === 'Published' &&
        normalizeSlug(d.slug || d.urlPath || d.title) === resolvedSlug
    ) || null;

  return {
    doc,
    redirectTo: resolvedSlug !== normalized ? `/${resolvedSlug}` : null,
  };
};

export const {
  addContentItem,
  updateContentItem,
  duplicateContentItem,
  createContentVersion,
  deleteContentItem,
  addFaqItem,
  updateFaqItem,
  duplicateFaqItem,
  deleteFaqItem,
  addLegalDocument,
  updateLegalDocument,
  duplicateLegalDocument,
  createLegalDocumentVersion,
  deleteLegalDocument,
} = contentSlice.actions;

export default contentSlice.reducer;