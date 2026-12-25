import { createSlice } from '@reduxjs/toolkit';

const initialRanks = [
  {
    id: 'RNK-001',
    name: 'Bronze',
    badgeTheme: 'Bronze',
    category: 'Entry',
    directReferrals: 0,
    totalTeam: 0,
    packagePurchase: 1,
    rewards: ['5% Commission Bonus', 'Bronze Badge'],
    members: 4820,
    status: 'Active',
  },
  {
    id: 'RNK-002',
    name: 'Silver',
    badgeTheme: 'Silver',
    category: 'Growth',
    directReferrals: 3,
    totalTeam: 10,
    packagePurchase: 1,
    rewards: ['10% Commission Bonus', 'Silver Badge', 'Wallet Reward: ₹500'],
    members: 3210,
    status: 'Active',
  },
  {
    id: 'RNK-003',
    name: 'Gold',
    badgeTheme: 'Gold',
    category: 'Growth',
    directReferrals: 10,
    totalTeam: 50,
    packagePurchase: 2,
    rewards: ['15% Commission Bonus', 'Gold Badge', 'Wallet Reward: ₹1,500'],
    members: 2430,
    status: 'Active',
  },
  {
    id: 'RNK-004',
    name: 'Platinum',
    badgeTheme: 'Platinum',
    category: 'Leader',
    directReferrals: 25,
    totalTeam: 200,
    packagePurchase: 3,
    rewards: ['20% Commission Bonus', 'Platinum Badge', 'Trip Voucher: ₹10,000'],
    members: 1420,
    status: 'Active',
  },
  {
    id: 'RNK-005',
    name: 'Diamond',
    badgeTheme: 'Diamond',
    category: 'Elite',
    directReferrals: 50,
    totalTeam: 500,
    packagePurchase: 4,
    rewards: ['25% Commission Bonus', 'Diamond Badge', 'Trip Voucher: ₹25,000'],
    members: 460,
    status: 'Active',
  },
];

const initialAchievements = [
  {
    id: 'ACH-101',
    name: 'First Purchase',
    iconType: 'star',
    category: 'Onboarding',
    criteriaSummary: 'Purchase any package for the first time.',
    reward: '₹ 500 Bonus',
    status: 'Active',
    earnedCount: 6420,
  },
  {
    id: 'ACH-102',
    name: 'Team Builder',
    iconType: 'users',
    category: 'Network',
    criteriaSummary: 'Have at least 5 direct referrals (Level 1).',
    reward: '₹ 1,000 Bonus',
    status: 'Active',
    earnedCount: 4180,
  },
  {
    id: 'ACH-103',
    name: 'Silver Achiever',
    iconType: 'silver',
    category: 'Growth',
    criteriaSummary: 'Reach Silver Rank.',
    reward: '₹ 2,000 Bonus',
    status: 'Active',
    earnedCount: 3210,
  },
  {
    id: 'ACH-104',
    name: 'Gold Achiever',
    iconType: 'gold',
    category: 'Growth',
    criteriaSummary: 'Reach Gold Rank.',
    reward: '₹ 5,000 Bonus',
    status: 'Active',
    earnedCount: 2430,
  },
  {
    id: 'ACH-105',
    name: 'Top Performer',
    iconType: 'diamond',
    category: 'Performance',
    criteriaSummary: 'Generate total team business of ₹ 1,00,000.',
    reward: 'Trip Voucher',
    status: 'Active',
    earnedCount: 680,
  },
  {
    id: 'ACH-106',
    name: 'Monthly Streak',
    iconType: 'streak',
    category: 'Engagement',
    criteriaSummary: 'Stay active (login) for 30 consecutive days.',
    reward: '₹ 250 Bonus',
    status: 'Inactive',
    earnedCount: 1940,
  },
  {
    id: 'ACH-107',
    name: 'Platinum Achiever',
    iconType: 'platinum',
    category: 'Growth',
    criteriaSummary: 'Reach Platinum Rank with 200+ team members.',
    reward: '₹ 10,000 Bonus',
    status: 'Active',
    earnedCount: 1420,
  },
  {
    id: 'ACH-108',
    name: 'Super Mentor',
    iconType: 'users',
    category: 'Network',
    criteriaSummary: 'Help 3 direct referrals reach Silver Rank.',
    reward: '₹ 3,500 Bonus',
    status: 'Active',
    earnedCount: 1120,
  },
];

const initialRankRules = [
  {
    id: 'RR-001',
    rankName: 'Bronze',
    directReferrals: 0,
    teamBusiness: 0,
    rewardType: 'Bonus (Fixed Amount)',
    rewardValue: 0,
    autoAssignment: true,
    status: 'Active',
    lastUpdated: '15 Nov 2026, 11:20 AM',
  },
  {
    id: 'RR-002',
    rankName: 'Silver',
    directReferrals: 5,
    teamBusiness: 25000,
    rewardType: 'Bonus (Fixed Amount)',
    rewardValue: 500,
    autoAssignment: true,
    status: 'Active',
    lastUpdated: '18 Nov 2026, 02:15 PM',
  },
  {
    id: 'RR-003',
    rankName: 'Gold',
    directReferrals: 10,
    teamBusiness: 100000,
    rewardType: 'Bonus (Fixed Amount)',
    rewardValue: 2000,
    autoAssignment: true,
    status: 'Active',
    lastUpdated: '20 Nov 2026, 04:45 PM',
  },
  {
    id: 'RR-004',
    rankName: 'Platinum',
    directReferrals: 25,
    teamBusiness: 500000,
    rewardType: 'Bonus (Fixed Amount)',
    rewardValue: 5000,
    autoAssignment: true,
    status: 'Active',
    lastUpdated: '22 Nov 2026, 10:10 AM',
  },
  {
    id: 'RR-005',
    rankName: 'Diamond',
    directReferrals: 50,
    teamBusiness: 1000000,
    rewardType: 'Bonus (Fixed Amount)',
    rewardValue: 10000,
    autoAssignment: true,
    status: 'Active',
    lastUpdated: '24 Nov 2026, 05:30 PM',
  },
];

const initialAchievementRules = [
  {
    id: 'AR-001',
    name: 'First Purchase',
    description: 'Complete your first package purchase.',
    iconType: 'trophy',
    type: 'Purchase',
    criteriaIcon: 'cart',
    criteriaText: 'Purchase Count ≥ 1',
    reward: '₹ 100 Bonus',
    status: 'Active',
  },
  {
    id: 'AR-002',
    name: 'Referral Star',
    description: 'Refer your first 5 users.',
    iconType: 'users',
    type: 'Referral',
    criteriaIcon: 'users',
    criteriaText: 'Direct Referrals ≥ 5',
    reward: '₹ 250 Bonus',
    status: 'Active',
  },
  {
    id: 'AR-003',
    name: 'Team Builder',
    description: 'Build a team of 25 users (Level 1 + Level 2).',
    iconType: 'layers',
    type: 'Network',
    criteriaIcon: 'tree',
    criteriaText: 'Total Team ≥ 25',
    reward: '₹ 500 Bonus',
    status: 'Active',
  },
  {
    id: 'AR-004',
    name: 'Growth Achiever',
    description: 'Generate a team business of ₹ 1,00,000.',
    iconType: 'chart',
    type: 'Business',
    criteriaIcon: 'layers',
    criteriaText: 'Team Business Volume ≥ ₹ 1,00,000',
    reward: '₹ 1,000 Bonus',
    status: 'Active',
  },
  {
    id: 'AR-005',
    name: 'Power Referrer',
    description: 'Refer 10 active users (with purchase).',
    iconType: 'star',
    type: 'Referral',
    criteriaIcon: 'users',
    criteriaText: 'Active Referrals ≥ 10',
    reward: '₹ 750 Bonus',
    status: 'Active',
  },
  {
    id: 'AR-006',
    name: 'Rank Up Challenge',
    description: 'Achieve Silver rank.',
    iconType: 'medal',
    type: 'Rank',
    criteriaIcon: 'crown',
    criteriaText: 'Rank = Silver',
    reward: '₹ 1,000 Bonus',
    status: 'Active',
  },
  {
    id: 'AR-007',
    name: 'Monthly Achiever',
    description: 'Generate ₹ 50,000 team business in a month.',
    iconType: 'calendar',
    type: 'Business',
    criteriaIcon: 'calendar',
    criteriaText: 'Monthly Team Business ≥ ₹ 50,000',
    reward: '₹ 500 Bonus',
    status: 'Inactive',
  },
  {
    id: 'AR-008',
    name: 'Top Performer',
    description: 'Be among top 10 by team business (monthly).',
    iconType: 'diamond',
    type: 'Milestone',
    criteriaIcon: 'trophy',
    criteriaText: 'Top 10 by Team Business (Monthly)',
    reward: '₹ 2,000 Bonus',
    status: 'Active',
  },
];

const initialState = {
  overview: {
    kpis: {
      totalMembers: 12340,
      rankedMembers: 8462,
      totalAchievements: 24860,
      thisMonthProgression: 1248,
    },
    rankDistribution: {
      totalMembers: 12340,
      items: [
        { name: 'Bronze', count: 4820, pct: 39.1, color: '#7C3AED' },
        { name: 'Silver', count: 3210, pct: 26.0, color: '#2563EB' },
        { name: 'Gold', count: 2430, pct: 19.7, color: '#84CC16' },
        { name: 'Platinum', count: 1420, pct: 11.5, color: '#FACC15' },
        { name: 'Diamond', count: 460, pct: 3.7, color: '#F97316' },
      ],
    },
    rankProgressOverview: {
      membersNearNextRank: 1248,
      transitions: [
        {
          id: 'bronze-silver',
          fromRank: 'Bronze',
          toRank: 'Silver',
          label: 'Bronze → Silver',
          progress: 62,
          nearMembers: 485,
          requirement: '5 Direct Referrals & ₹2,500 Volume',
        },
        {
          id: 'silver-gold',
          fromRank: 'Silver',
          toRank: 'Gold',
          label: 'Silver → Gold',
          progress: 48,
          nearMembers: 342,
          requirement: '15 Team Members & ₹10,000 Volume',
        },
        {
          id: 'gold-platinum',
          fromRank: 'Gold',
          toRank: 'Platinum',
          label: 'Gold → Platinum',
          progress: 41,
          nearMembers: 268,
          requirement: '40 Team Members & ₹35,000 Volume',
        },
        {
          id: 'platinum-diamond',
          fromRank: 'Platinum',
          toRank: 'Diamond',
          label: 'Platinum → Diamond',
          progress: 36,
          nearMembers: 153,
          requirement: '100 Team Members & ₹1,00,000 Volume',
        },
      ],
    },
    recentAchievements: [
      {
        id: 'ACH-001',
        title: 'First Purchase',
        memberName: 'Ankit Gupta',
        memberId: 'EV10219',
        timeAgo: '10 mins ago',
        iconType: 'star',
        category: 'Purchase Milestone',
        points: 100,
      },
      {
        id: 'ACH-002',
        title: '5 Referrals',
        memberName: 'Priya Verma',
        memberId: 'EV10087',
        timeAgo: '28 mins ago',
        iconType: 'users',
        category: 'Referral Milestone',
        points: 250,
      },
      {
        id: 'ACH-003',
        title: 'Silver Rank Achieved',
        memberName: 'Rahul Sharma',
        memberId: 'EV10024',
        timeAgo: '1 hour ago',
        iconType: 'trophy',
        category: 'Rank Unlock',
        points: 500,
      },
      {
        id: 'ACH-004',
        title: '10 Referrals',
        memberName: 'Neha Singh',
        memberId: 'EV10056',
        timeAgo: '2 hours ago',
        iconType: 'star',
        category: 'Referral Milestone',
        points: 450,
      },
      {
        id: 'ACH-005',
        title: 'Gold Rank Achieved',
        memberName: 'Vikram Patel',
        memberId: 'EV10112',
        timeAgo: '4 hours ago',
        iconType: 'trophy',
        category: 'Rank Unlock',
        points: 1000,
      },
      {
        id: 'ACH-006',
        title: 'First Team Sale',
        memberName: 'Rohan Mehta',
        memberId: 'EV10308',
        timeAgo: '6 hours ago',
        iconType: 'users',
        category: 'Network Activity',
        points: 150,
      },
    ],
    recentProgression: [
      {
        id: 1,
        memberId: 'EV10024',
        memberName: 'Rahul Sharma',
        avatar: 'https://ui-avatars.com/api/?name=Rahul+Sharma&background=e0e7ff&color=3730a3',
        currentRank: 'Silver',
        nextRank: 'Gold',
        progress: 78,
        directReferrals: '12 / 15',
        teamVolume: '₹8,400 / ₹10,000',
        activeCourses: 4,
        lastUpdated: '1 hour ago',
      },
      {
        id: 2,
        memberId: 'EV10087',
        memberName: 'Priya Verma',
        avatar: 'https://ui-avatars.com/api/?name=Priya+Verma&background=fce7f3&color=9d174d',
        currentRank: 'Bronze',
        nextRank: 'Silver',
        progress: 64,
        directReferrals: '4 / 5',
        teamVolume: '₹1,650 / ₹2,500',
        activeCourses: 3,
        lastUpdated: '28 mins ago',
      },
      {
        id: 3,
        memberId: 'EV10219',
        memberName: 'Ankit Gupta',
        avatar: 'https://ui-avatars.com/api/?name=Ankit+Gupta&background=fef3c7&color=92400e',
        currentRank: 'Gold',
        nextRank: 'Platinum',
        progress: 58,
        directReferrals: '24 / 40',
        teamVolume: '₹20,500 / ₹35,000',
        activeCourses: 6,
        lastUpdated: '10 mins ago',
      },
      {
        id: 4,
        memberId: 'EV10056',
        memberName: 'Neha Singh',
        avatar: 'https://ui-avatars.com/api/?name=Neha+Singh&background=dcfce7&color=166534',
        currentRank: 'Silver',
        nextRank: 'Gold',
        progress: 52,
        directReferrals: '9 / 15',
        teamVolume: '₹5,400 / ₹10,000',
        activeCourses: 5,
        lastUpdated: '2 hours ago',
      },
      {
        id: 5,
        memberId: 'EV10112',
        memberName: 'Vikram Patel',
        avatar: 'https://ui-avatars.com/api/?name=Vikram+Patel&background=e0f2fe&color=075985',
        currentRank: 'Platinum',
        nextRank: 'Diamond',
        progress: 47,
        directReferrals: '48 / 100',
        teamVolume: '₹47,200 / ₹1,00,000',
        activeCourses: 8,
        lastUpdated: '4 hours ago',
      },
    ],
  },
  ranks: initialRanks,
  managementStats: {
    membersWithRank: 8462,
    thisMonthUpgrades: 1248,
    thisMonthDowngrades: 56,
  },
  achievements: initialAchievements,
  achievementStats: {
    totalAchievements: 24860,
    activeAchievements: 22418,
    membersEarned: 8462,
    thisMonthEarned: 1248,
  },
  rankRules: initialRankRules,
  achievementRules: initialAchievementRules,
};

const formatNowTimestamp = () => {
  const now = new Date();
  const datePart = now.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart}, ${timePart}`;
};

const rankSlice = createSlice({
  name: 'rank',
  initialState,
  reducers: {
    addRank: (state, action) => {
      const payload = action.payload;
      const nextNum = state.ranks.length + 1;
      const newRank = {
        id: `RNK-${String(nextNum).padStart(3, '0')}-${Date.now().toString().slice(-3)}`,
        members: 0,
        ...payload,
      };
      state.ranks.push(newRank);
    },
    updateRank: (state, action) => {
      const payload = action.payload;
      const idx = state.ranks.findIndex((r) => r.id === payload.id);
      if (idx !== -1) {
        state.ranks[idx] = { ...state.ranks[idx], ...payload };
      }
    },
    deleteRank: (state, action) => {
      state.ranks = state.ranks.filter((r) => r.id !== action.payload);
    },
    addAchievement: (state, action) => {
      const payload = action.payload;
      const nextNum = 101 + state.achievements.length;
      state.achievements.unshift({
        id: `ACH-${nextNum}-${Date.now().toString().slice(-2)}`,
        earnedCount: 0,
        ...payload,
      });
    },
    updateAchievement: (state, action) => {
      const payload = action.payload;
      const idx = state.achievements.findIndex((a) => a.id === payload.id);
      if (idx !== -1) {
        state.achievements[idx] = { ...state.achievements[idx], ...payload };
      }
    },
    duplicateAchievement: (state, action) => {
      const source = state.achievements.find((a) => a.id === action.payload);
      if (source) {
        const nextNum = 101 + state.achievements.length;
        state.achievements.unshift({
          ...source,
          id: `ACH-${nextNum}-${Date.now().toString().slice(-2)}`,
          name: `${source.name} (Copy)`,
          status: 'Inactive',
          earnedCount: 0,
        });
      }
    },
    deleteAchievement: (state, action) => {
      state.achievements = state.achievements.filter((a) => a.id !== action.payload);
    },
    addRankRule: (state, action) => {
      const payload = action.payload;
      const newRule = {
        id: `RR-${Date.now().toString().slice(-4)}`,
        lastUpdated: formatNowTimestamp(),
        ...payload,
      };
      state.rankRules.push(newRule);
    },
    updateRankRule: (state, action) => {
      const payload = action.payload;
      const idx = state.rankRules.findIndex((r) => r.id === payload.id);
      if (idx !== -1) {
        state.rankRules[idx] = {
          ...state.rankRules[idx],
          ...payload,
          lastUpdated: formatNowTimestamp(),
        };
      }
    },
    duplicateRankRule: (state, action) => {
      const source = state.rankRules.find((r) => r.id === action.payload);
      if (source) {
        state.rankRules.push({
          ...source,
          id: `RR-${Date.now().toString().slice(-4)}`,
          status: 'Inactive',
          lastUpdated: formatNowTimestamp(),
        });
      }
    },
    deleteRankRule: (state, action) => {
      state.rankRules = state.rankRules.filter((r) => r.id !== action.payload);
    },
    addAchievementRule: (state, action) => {
      state.achievementRules.unshift({
        id: `AR-${Date.now().toString().slice(-4)}`,
        ...action.payload,
      });
    },
    updateAchievementRule: (state, action) => {
      const payload = action.payload;
      const idx = state.achievementRules.findIndex((r) => r.id === payload.id);
      if (idx !== -1) {
        state.achievementRules[idx] = { ...state.achievementRules[idx], ...payload };
      }
    },
    duplicateAchievementRule: (state, action) => {
      const source = state.achievementRules.find((r) => r.id === action.payload);
      if (source) {
        state.achievementRules.unshift({
          ...source,
          id: `AR-${Date.now().toString().slice(-4)}`,
          name: `${source.name} (Copy)`,
          status: 'Inactive',
        });
      }
    },
    deleteAchievementRule: (state, action) => {
      state.achievementRules = state.achievementRules.filter((r) => r.id !== action.payload);
    },
  },
});

export const {
  addRank,
  updateRank,
  deleteRank,
  addAchievement,
  updateAchievement,
  duplicateAchievement,
  deleteAchievement,
  addRankRule,
  updateRankRule,
  duplicateRankRule,
  deleteRankRule,
  addAchievementRule,
  updateAchievementRule,
  duplicateAchievementRule,
  deleteAchievementRule,
} = rankSlice.actions;
export default rankSlice.reducer;
