import express from 'express';
import {
  getWalletOverview,
  getUserWallets,
  getUserWalletDetails,
  getWalletTransactions,
  getWalletAdjustments,
  createWalletAdjustment,
  completeWalletAdjustment,
  getWalletAuditHistory,
} from '../../controllers/admin/walletController.js';
import { isLoggedIn, isAdmin } from '../../middlewares/authMiddleware.js';

const router = express.Router();

// Protect all admin wallet routes with JWT auth + RoleID 1 check
router.use(isLoggedIn, isAdmin);

// Overview KPIs, balance trend chart, distribution donut & recent transactions
router.get('/overview', getWalletOverview);

// User Wallet Management list & single user wallet details + ledger
router.get('/users', getUserWallets);
router.get('/users/:identifier', getUserWalletDetails);

// Wallet Transactions global ledger
router.get('/transactions', getWalletTransactions);

// Wallet Adjustments list, creation & completion
router.get('/adjustments', getWalletAdjustments);
router.post('/adjustments', createWalletAdjustment);
router.patch('/adjustments/:adjustmentId/complete', completeWalletAdjustment);

// Wallet Audit History logs
router.get('/audit-history', getWalletAuditHistory);

export default router;
