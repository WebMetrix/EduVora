import express from 'express';
import {
    getReferralOverview,
    getGenealogyTree,
    getMemberReferralDetails,
    getReferralAnalytics,
    getReferralExceptions,
    getReferralAuditHistory,
    resolveReferralException,
} from '../../controllers/admin/networkController.js';
import { isLoggedIn, isAdmin } from '../../middlewares/authMiddleware.js';

const router = express.Router();

// Protect all admin network & referral routes with JWT auth + RoleID 1 check
router.use(isLoggedIn, isAdmin);

// Referral Overview, Genealogy Tree, Member Referral Details & Analytics
router.get('/overview', getReferralOverview);
router.get('/tree', getGenealogyTree);
router.get('/details', getMemberReferralDetails);
router.get('/analytics', getReferralAnalytics);

// Exceptions & Unified Audit History + Triage/Resolution
router.get('/exceptions', getReferralExceptions);
router.patch('/exceptions/resolve', resolveReferralException);
router.get('/audit-history', getReferralAuditHistory);

export default router;
