import express from 'express';
import {
    getCommissionOverview,
    getCommissionRules,
    saveCommissionRule,
    deleteCommissionRule,
    getCommissionTransactions,
    getCommissionVerificationQueue,
    updateCommissionVerificationStatus,
    getCommissionAdjustments,
    createCommissionAdjustment,
    getCommissionHistoryAndAudit,
} from '../../controllers/admin/commissionController.js';
import { isLoggedIn, isAdmin } from '../../middlewares/authMiddleware.js';

const router = express.Router();

// Protect all admin commission routes with JWT auth + RoleID 1 check
router.use(isLoggedIn, isAdmin);

// Overview tab metrics, trend charts, package breakdown & recent transactions
router.get('/overview', getCommissionOverview);

// Rules & Configuration CRUD against Tb_CommissionRuleMaster
router.get('/rules', getCommissionRules);
router.post('/rules', saveCommissionRule);
router.delete('/rules', deleteCommissionRule);

// Paginated & filtered Commission Transactions
router.get('/transactions', getCommissionTransactions);

// Verification Queue & Bulk/Single Verify or Flag actions
router.get('/verification', getCommissionVerificationQueue);
router.patch('/verification/status', updateCommissionVerificationStatus);

// Adjustments list & Create Credit/Debit/Reversal adjustment
router.get('/adjustments', getCommissionAdjustments);
router.post('/adjustments', createCommissionAdjustment);

// Commission History & Audit Trail Logs
router.get('/history', getCommissionHistoryAndAudit);

export default router;
