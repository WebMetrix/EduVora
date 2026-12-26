import express from 'express';
import {
  getAdminDashboardOverview,
  getAdminDashboardChart,
  getDashboardKycModal,
  getDashboardPayoutsModal,
  getDashboardOrdersModal,
  getDashboardUsersModal,
} from '../../controllers/admin/dashboardController.js';
import { isLoggedIn, isAdmin } from '../../middlewares/authMiddleware.js';

const router = express.Router();

// Protect all admin dashboard routes with JWT auth + RoleID 1 check
router.use(isLoggedIn, isAdmin);

router.get('/overview', getAdminDashboardOverview);
router.get('/charts', getAdminDashboardChart);
router.get('/kyc', getDashboardKycModal);
router.get('/payouts', getDashboardPayoutsModal);
router.get('/orders', getDashboardOrdersModal);
router.get('/users', getDashboardUsersModal);

export default router;
