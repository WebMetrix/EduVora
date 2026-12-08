import express from 'express';
import {
    getPaymentOverview,
    getPaymentTransactions,
    getPaymentDetails,
    updatePaymentStatus,
    getPaymentRefunds,
    initiatePaymentRefund,
    updateRefundStatus,
    downloadPaymentInvoice,
    resendPaymentInvoice,
} from '../../controllers/admin/paymentController.js';
import { isLoggedIn, isAdmin } from '../../middlewares/authMiddleware.js';

const router = express.Router();

// Protect all admin payment routes with JWT auth + RoleID 1 check
router.use(isLoggedIn, isAdmin);

// Overview KPIs, trend chart, method donut, package breakdown & recent payments
router.get('/overview', getPaymentOverview);

// Paginated & filtered transactions across Transactions, Verification, Reconciliation & Webhooks tabs
router.get('/transactions', getPaymentTransactions);

// Verify, Reconcile, or mark status for single/bulk payments
router.patch('/status', updatePaymentStatus);

// Refund management endpoints (must be registered before /:paymentId param route)
router.get('/refunds', getPaymentRefunds);
router.post('/refunds', initiatePaymentRefund);
router.patch('/refunds/status', updateRefundStatus);

// Single payment invoice PDF download & resend invoice email
router.get('/:paymentId/invoice', downloadPaymentInvoice);
router.post('/:paymentId/resend-invoice', resendPaymentInvoice);

// Single payment full details & order status trail
router.get('/:paymentId', getPaymentDetails);

export default router;
