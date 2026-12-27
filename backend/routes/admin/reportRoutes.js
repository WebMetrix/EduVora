import express from 'express';
import {
  getBusinessOverview,
  getUserDistributionReport,
  getUserDetailsReport,
  getUserGrowthReport,
  getSalesRevenueReport,
  getNetworkReferralReport,
  getCommissionReport,
  getWalletPayoutReport,
  getPaymentRefundReport,
  getKycComplianceReport,
  getRankAchievementReport,
  getProductEngagementReport,
} from '../../controllers/admin/reportController.js';
import { isLoggedIn, isAdmin } from '../../middlewares/authMiddleware.js';

const router = express.Router();

router.use(isLoggedIn, isAdmin);

router.get('/overview', getBusinessOverview);
router.get('/user-distribution', getUserDistributionReport);
router.get('/user-details/:userUuid', getUserDetailsReport);
router.get('/users', getUserGrowthReport);
router.get('/sales', getSalesRevenueReport);
router.get('/network', getNetworkReferralReport);
router.get('/commissions', getCommissionReport);
router.get('/wallet', getWalletPayoutReport);
router.get('/payments', getPaymentRefundReport);
router.get('/kyc', getKycComplianceReport);
router.get('/ranks', getRankAchievementReport);
router.get('/products', getProductEngagementReport);

export default router;
