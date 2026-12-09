import express from 'express';
import {
    getOrdersList,
    getOrderDetails,
    updateOrderStatus,
    generateOrderInvoices,
    exportOrders,
    downloadOrderInvoice,
    resendOrderInvoice,
} from '../../controllers/admin/orderController.js';
import { isLoggedIn, isAdmin } from '../../middlewares/authMiddleware.js';

const router = express.Router();

// Protect all admin order routes with JWT auth + RoleID 1 check
router.use(isLoggedIn, isAdmin);

// Paginated & filtered orders across Orders, Invoices, Refunds, History & Exceptions tabs
router.get('/', getOrdersList);

// Export filtered or selected orders CSV (must be registered before /:orderId param route)
router.get('/export', exportOrders);

// Single/bulk order status updates & bulk invoice generation
router.patch('/status', updateOrderStatus);
router.post('/generate-invoices', generateOrderInvoices);

// Single order invoice PDF download & resend email
router.get('/:orderId/invoice', downloadOrderInvoice);
router.post('/:orderId/resend-invoice', resendOrderInvoice);

// Single order full details & audit timeline
router.get('/:orderId', getOrderDetails);

export default router;
