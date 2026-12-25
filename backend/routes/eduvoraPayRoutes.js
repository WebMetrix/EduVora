// import fs from 'fs/promises';
// import path from 'path';
// import crypto from 'crypto';
// import express from 'express';
// import pool, { sql } from '../config/db.js';
// import { cashfreeRequest, getCashfreeConfig } from '../services/cashfreeConfig.js';
// import logger from '../utils/logger.js';
// import { isLoggedIn } from '../middlewares/authMiddleware.js';
// import { sendEmail } from '../services/emailService.js';
// import EmailEvents from '../utils/emailEvents.js';

// const router = express.Router();
// const BANK_SLUGS_PATH = path.resolve(process.cwd(), 'App_Data/bankSlugs.json');

// // --- Bank Config Helpers (App_Data/bankSlugs.json) ---

// async function getActiveBanks() {
//   const raw = await fs.readFile(BANK_SLUGS_PATH, 'utf-8');
//   return JSON.parse(raw).filter(
//     (item) => Number(item.isActive) === 1 && item.code && item.ifscSlug
//   );
// }

// async function getActiveBankSlugMap() {
//   const banks = await getActiveBanks();
//   return banks.reduce((acc, item) => {
//     acc[item.code.toUpperCase()] = item.ifscSlug.toLowerCase();
//     return acc;
//   }, {});
// }

// // --- SQL Server Stored Procedure Helpers ---

// async function getSessionFromDb(sessionId) {
//   if (!pool.connected) await pool.connect();

//   const result = await pool
//     .request()
//     .input('SessionId', sql.VarChar(64), sessionId)
//     .execute('dbo.EV_GetPaymentSession');

//   return result.recordset[0] || null;
// }

// async function updateOrderStatusInDb(orderId, status, gatewayPayload) {
//   if (!pool.connected) await pool.connect();

//   await pool
//     .request()
//     .input('OrderId', sql.VarChar(50), orderId)
//     .input('Status', sql.VarChar(20), status)
//     .input('GatewayResponse', sql.NVarChar(sql.MAX), JSON.stringify(gatewayPayload || {}))
//     .execute('dbo.EV_UpdatePaymentSessionStatus');
// }

// function mapCashfreeStatus(cfOrderStatus) {
//   if (cfOrderStatus === 'PAID') return 'TXN_SUCCESS';
//   if (cfOrderStatus === 'EXPIRED' || cfOrderStatus === 'TERMINATED') return 'TXN_FAILURE';
//   return 'PENDING';
// }

// // 0. POST /api/eduvora-pay/create-order
// router.post('/create-order', isLoggedIn, async (req, res) => {
//   try {
//     const {
//       packageId,
//       packageName,
//       amount,
//       customerName,
//       customerEmail,
//       customerPhone,
//     } = req.body;

//     const uuid = req.user.id;
//     const finalCustomerName = customerName || req.user.name || req.user.FullName;
//     const finalCustomerEmail = customerEmail || req.user.email || req.user.EmailAddress;
//     const rawPhone = customerPhone || req.user.phone || req.user.MobileNumber;

//     if (!finalCustomerName || !finalCustomerEmail || !rawPhone) {
//       return res.status(400).json({
//         success: false,
//         message: 'Missing required customer details (customerName, customerEmail, customerPhone).',
//       });
//     }

//     const parsedPackageId = parseInt(packageId, 10) || 1;
//     const orderAmount = Number(amount) || 1;
//     const cleanPhone = String(rawPhone).replace(/\D/g, '').slice(-10);

//     if (!pool.connected) await pool.connect();

//     // 1. Initialize Order in dbo.Tb_Order to get official OrderNumber
//     const initRes = await pool
//       .request()
//       .input('ActionType', sql.Int, 1) // 1 = INITIATE
//       .input('UUID', sql.VarChar(36), uuid)
//       .input('PackageId', sql.Int, parsedPackageId)
//       .input('Amount', sql.Decimal(18, 2), orderAmount)
//       .execute('dbo.EV_ProcessCashfreePayment');

//     const orderId = initRes.recordset?.[0]?.OrderNumber;
//     if (!orderId) {
//       throw new Error('Failed to generate OrderNumber in database.');
//     }

//     // 2. Create Cashfree Order with return_url (eduvora-pay) & notify_url (existing webhook)
//     const sessionId = crypto.randomUUID().replace(/-/g, '');
//     const payAppUrl = (process.env.EDUVORA_PAY_URL || 'http://localhost:5176').replace(/\/+$/, '');

//     const cfOrder = await cashfreeRequest('/orders', {
//       method: 'POST',
//       body: {
//         order_id: orderId,
//         order_amount: orderAmount,
//         order_currency: process.env.UNIT || 'INR',
//         customer_details: {
//           customer_id: uuid,
//           customer_name: finalCustomerName,
//           customer_email: finalCustomerEmail,
//           customer_phone: cleanPhone,
//         },
//         order_meta: {
//           return_url: `${payAppUrl}/status/${orderId}`,
//           ...(process.env.WEBHOOK ? { notify_url: process.env.WEBHOOK } : {}),
//         },
//         order_note: packageName ? `Payment for ${packageName}` : 'Package Purchase',
//         order_tags: {
//           package_id: String(parsedPackageId),
//         },
//       },
//     });

//     const paymentSessionId = cfOrder.payment_session_id;
//     if (!paymentSessionId) {
//       throw new Error('Cashfree did not return a payment_session_id.');
//     }

//     // 3. Persist checkout session for eduvora-pay UI
//     await pool
//       .request()
//       .input('SessionId', sql.VarChar(64), sessionId)
//       .input('OrderId', sql.VarChar(50), orderId)
//       .input('PaymentSessionId', sql.NVarChar(255), paymentSessionId)
//       .input('UserId', sql.VarChar(36), uuid)
//       .input('PackageId', sql.Int, parsedPackageId)
//       .input('PackageName', sql.NVarChar(200), packageName || 'Course Package')
//       .input('Amount', sql.Decimal(18, 2), orderAmount)
//       .input('CustomerName', sql.NVarChar(150), finalCustomerName)
//       .input('CustomerEmail', sql.NVarChar(150), finalCustomerEmail)
//       .input('CustomerPhone', sql.VarChar(20), cleanPhone)
//       .input('ExpiryMinutes', sql.Int, 15)
//       .execute('dbo.EV_CreatePaymentSession');

//     logger.info(`Cashfree Order Created: ${orderId} for UUID: ${uuid}`);

//     // 4. Trigger PAYMENT_PENDING email asynchronously (Event 22)
//     sendEmail({
//       eventId: EmailEvents.PAYMENT_PENDING,
//       to: finalCustomerEmail,
//       replacements: {
//         FullName: finalCustomerName,
//         OrderId: orderId,
//         PaymentAmount: `₹${orderAmount.toLocaleString('en-IN')}`,
//         TransactionId: paymentSessionId || orderId,
//         PaymentDateTime: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
//       },
//     }).catch((err) =>
//       logger.error(`Failed to send Payment Pending email to ${finalCustomerEmail}: ${err.message}`)
//     );

//     return res.json({
//       success: true,
//       sessionId,
//       orderId,
//       paymentSessionId,
//       checkoutUrl: `${payAppUrl}/checkout/${sessionId}`,
//     });
//   } catch (err) {
//     logger.error(`Create order error: ${err?.message || err}`);
//     return res.status(500).json({
//       success: false,
//       message: err?.message || 'Failed to create payment order.',
//     });
//   }
// });

// // 1. GET /api/eduvora-pay/session/:sessionId
// router.get('/session/:sessionId', async (req, res) => {
//   try {
//     const [cfg, session] = await Promise.all([
//       getCashfreeConfig(),
//       getSessionFromDb(req.params.sessionId),
//     ]);

//     if (!session) {
//       return res.status(404).json({ message: 'Payment session not found or expired.' });
//     }

//     return res.json({
//       orderId: session.orderId,
//       amount: session.amount,
//       packageName: session.packageName,
//       customerName: session.customerName,
//       customerEmail: session.customerEmail,
//       paymentSessionId: session.paymentSessionId,
//       environment: cfg.environment, // 'sandbox' | 'production'
//     });
//   } catch (err) {
//     logger.error(`Session fetch error: ${err?.message || err}`);
//     return res.status(500).json({ message: 'Unable to load payment session.' });
//   }
// });

// // 2. POST /api/eduvora-pay/upi/qr
// router.post('/upi/qr', async (req, res) => {
//   try {
//     const session = await getSessionFromDb(req.body.sessionId);
//     if (!session) return res.status(404).json({ message: 'Invalid payment session.' });

//     const cf = await cashfreeRequest('/orders/sessions', {
//       method: 'POST',
//       body: {
//         payment_session_id: session.paymentSessionId,
//         payment_method: { upi: { channel: 'qrcode' } },
//       },
//     });

//     return res.json({
//       qrData: cf.data?.payload?.qrcode || cf.data?.url,
//       upiIntentUrl: cf.data?.payload?.default || '',
//       expiresInSeconds: 300,
//     });
//   } catch (err) {
//     logger.error(`UPI QR error: ${err?.message || err}`);
//     return res.status(500).json({ message: err?.message || 'Unable to generate UPI QR.' });
//   }
// });

// // 3. POST /api/eduvora-pay/upi/validate-vpa
// router.post('/upi/validate-vpa', async (req, res) => {
//   try {
//     const vpa = String(req.body.vpa || '').trim();
//     const isValidFormat = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(vpa);

//     if (!isValidFormat) {
//       return res.json({ valid: false, message: 'Please enter a valid UPI ID.' });
//     }

//     // Cashfree validates the VPA directly during collect initiation
//     return res.json({ valid: true, accountName: vpa });
//   } catch (err) {
//     return res.status(500).json({ valid: false, message: err?.message });
//   }
// });

// // 4. POST /api/eduvora-pay/upi/collect
// router.post('/upi/collect', async (req, res) => {
//   try {
//     const { sessionId, vpa } = req.body;
//     const session = await getSessionFromDb(sessionId);
//     if (!session) return res.status(404).json({ message: 'Invalid payment session.' });

//     await cashfreeRequest('/orders/sessions', {
//       method: 'POST',
//       body: {
//         payment_session_id: session.paymentSessionId,
//         payment_method: {
//           upi: { channel: 'collect', upi_id: String(vpa || '').trim() },
//         },
//       },
//     });

//     return res.json({ status: 'PENDING' });
//   } catch (err) {
//     logger.error(`UPI Collect error: ${err?.message || err}`);
//     return res.status(500).json({ message: err?.message || 'Unable to send UPI collect request.' });
//   }
// });

// // 5. GET /api/eduvora-pay/netbanking/bank-slugs
// router.get('/netbanking/bank-slugs', async (req, res) => {
//   try {
//     const slugs = await getActiveBankSlugMap();
//     return res.json({ slugs });
//   } catch (err) {
//     logger.error(`Failed to load bank slugs: ${err?.message || err}`);
//     return res.status(500).json({ message: 'Unable to load bank configuration.' });
//   }
// });

// // 6. GET /api/eduvora-pay/netbanking/banks
// router.get('/netbanking/banks', async (req, res) => {
//   try {
//     const banks = await getActiveBanks();
//     const formatted = banks.map((b) => ({
//       code: b.code,
//       name: b.name,
//       ifscSlug: b.ifscSlug,
//       isDisabled: false,
//       hasLowSuccess: false,
//     }));

//     return res.json({
//       topBanks: formatted.filter((_, idx) => Number(banks[idx].isPopular) === 1),
//       allBanks: formatted,
//     });
//   } catch (err) {
//     logger.error(`Failed to load banks: ${err?.message || err}`);
//     return res.status(500).json({ message: 'Unable to load supported banks.' });
//   }
// });

// // 7. POST /api/eduvora-pay/netbanking/process
// router.post('/netbanking/process', async (req, res) => {
//   try {
//     const { sessionId, bankCode } = req.body;
//     const [cfg, session, banks] = await Promise.all([
//       getCashfreeConfig(),
//       getSessionFromDb(sessionId),
//       getActiveBanks(),
//     ]);

//     if (!session) return res.status(404).json({ message: 'Invalid payment session.' });

//     const isSandbox = String(cfg.environment || '').toLowerCase() !== 'production';
//     const bank = banks.find(
//       (b) => b.code.toUpperCase() === String(bankCode || '').toUpperCase()
//     );

//     if (!isSandbox && !bank?.cashfreeCode) {
//       return res.status(400).json({ message: 'Selected bank is not supported.' });
//     }

//     const cfBankCode = isSandbox ? 3333 : Number(bank.cashfreeCode);

//     const cf = await cashfreeRequest('/orders/sessions', {
//       method: 'POST',
//       body: {
//         payment_session_id: session.paymentSessionId,
//         payment_method: {
//           netbanking: {
//             channel: 'link',
//             netbanking_bank_code: cfBankCode,
//           },
//         },
//       },
//     });

//     const redirectUrl = cf?.data?.url || cf?.url;
//     if (!redirectUrl) {
//       logger.error(`NetBanking missing redirectUrl: ${JSON.stringify(cf)}`);
//       return res.status(502).json({ message: 'Bank redirect URL not received from gateway.' });
//     }

//     return res.json({
//       redirectUrl,
//       method: cf?.data?.method || 'GET',
//       content: cf?.data?.payload || {},
//     });
//   } catch (err) {
//     logger.error(`NetBanking process error: ${err?.message || err}`);
//     return res.status(500).json({ message: err?.message || 'Unable to initiate NetBanking.' });
//   }
// });

// // 8. POST /api/eduvora-pay/verify
// router.post('/verify', async (req, res) => {
//   try {
//     const { orderId } = req.body;
//     if (!orderId) return res.status(400).json({ message: 'orderId is required.' });

//     const order = await cashfreeRequest(`/orders/${encodeURIComponent(orderId)}`);
//     const status = mapCashfreeStatus(order.order_status);

//     await updateOrderStatusInDb(orderId, status, order);
//     return res.json({ status });
//   } catch (err) {
//     logger.error(`Verify payment error: ${err?.message || err}`);
//     return res.status(500).json({ message: err?.message || 'Unable to verify payment.' });
//   }
// });

// // 9. GET /api/eduvora-pay/status/:orderId
// router.get('/status/:orderId', async (req, res) => {
//   try {
//     const { orderId } = req.params;
//     const order = await cashfreeRequest(`/orders/${encodeURIComponent(orderId)}`);
//     const status = mapCashfreeStatus(order.order_status);

//     if (status !== 'PENDING') {
//       await updateOrderStatusInDb(orderId, status, order);
//     }

//     const mainAppUrl = (
//       process.env.MAIN_APP_URL ||
//       process.env.FRONTEND_URL ||
//       'http://localhost:5173'
//     ).replace(/\/+$/, '');

//     return res.json({
//       status,
//       message:
//         status === 'TXN_SUCCESS'
//           ? 'Payment completed successfully.'
//           : status === 'TXN_FAILURE'
//             ? 'Payment failed or expired.'
//             : 'Awaiting payment confirmation.',
//       returnUrl: `${mainAppUrl}/dashboard`,
//     });
//   } catch (err) {
//     logger.error(`Status check error: ${err?.message || err}`);
//     return res.status(500).json({ message: err?.message || 'Unable to check payment status.' });
//   }
// });

// // 10. POST /api/eduvora-pay/webhook (mount before express.json() or capture req.rawBody)
// router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
//   try {
//     const cfg = await getCashfreeConfig();
//     const timestamp = req.headers['x-webhook-timestamp'];
//     const signature = req.headers['x-webhook-signature'];

//     if (!timestamp || !signature) {
//       return res.status(401).json({ message: 'Missing webhook signature headers.' });
//     }

//     const rawBody =
//       req.rawBody ||
//       (Buffer.isBuffer(req.body) ? req.body.toString('utf8') : JSON.stringify(req.body));

//     const expected = crypto
//       .createHmac('sha256', cfg.webhookSecret)
//       .update(timestamp + rawBody)
//       .digest('base64');

//     const sigBuf = Buffer.from(String(signature));
//     const expBuf = Buffer.from(expected);
//     if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
//       return res.status(401).json({ message: 'Invalid webhook signature.' });
//     }

//     const event = JSON.parse(rawBody);
//     const orderId = event.data?.order?.order_id;

//     // Only finalize on PAYMENT_SUCCESS_WEBHOOK so a single failed attempt doesn't block retries
//     if (orderId && event.type === 'PAYMENT_SUCCESS_WEBHOOK') {
//       await updateOrderStatusInDb(orderId, 'TXN_SUCCESS', event);
//     }

//     return res.status(200).json({ received: true });
//   } catch (err) {
//     logger.error(`Webhook error: ${err?.message || err}`);
//     return res.status(500).json({ message: err?.message || 'Webhook processing failed.' });
//   }
// });

// export default router;

import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import express from 'express';
import Razorpay from 'razorpay';
import pool, { sql } from '../config/db.js';
import logger from '../utils/logger.js';
import { isLoggedIn } from '../middlewares/authMiddleware.js';
import { sendEmail } from '../services/emailService.js';
import EmailEvents from '../utils/emailEvents.js';
import {
  SESSION_EXPIRY_MINUTES,
  getMainAppUrl,
  getPayAppUrl,
  buildStatusReturnUrl,
  getSessionFromDb as getSessionRecordFromDb,
  updateOrderStatusInDb,
  executePaymentProcessSp,
  getOrderToResume,
  attachGatewayOrderIdIfMissing,
  finalizeSuccessfulPayment,
  reconcileRazorpayOrder,
} from '../services/paymentCompletionService.js';

const router = express.Router();
const BANK_SLUGS_PATH = path.resolve(process.cwd(), 'App_Data/bankSlugs.json');

// Optional in-memory cache for Razorpay /v1/methods netbanking map
let methodsCache = { expiresAt: 0, netbanking: null };

function formatGatewayError(err) {
  if (!err) return 'Unknown error';
  if (typeof err === 'string') return err;
  const parts = [];
  if (err.statusCode) parts.push(`status=${err.statusCode}`);
  if (err.error?.code) parts.push(`code=${err.error.code}`);
  if (err.error?.description) parts.push(`desc=${err.error.description}`);
  if (err.error?.field) parts.push(`field=${err.error.field}`);
  if (err.message) parts.push(`msg=${err.message}`);
  if (parts.length === 0) {
    try {
      return JSON.stringify(err, Object.getOwnPropertyNames(err));
    } catch {
      return String(err);
    }
  }
  return parts.join(' | ');
}

function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error('RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be set in environment.');
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}

function getRazorpayEnvironment() {
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  return keyId.startsWith('rzp_live_') ? 'production' : 'sandbox';
}

async function getRazorpayNetbankingMethods() {
  const now = Date.now();
  if (methodsCache.expiresAt > now && methodsCache.netbanking) {
    return methodsCache.netbanking;
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return null;

  try {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const res = await fetch('https://api.razorpay.com/v1/methods', {
      headers: { Authorization: `Basic ${auth}` },
    });
    if (!res.ok) return null;

    const data = await res.json();
    if (data?.netbanking && typeof data.netbanking === 'object') {
      methodsCache = {
        expiresAt: now + 10 * 60 * 1000, // 10 min
        netbanking: data.netbanking,
      };
      return data.netbanking;
    }
  } catch (err) {
    logger.warn(`Razorpay /v1/methods fetch skipped: ${formatGatewayError(err)}`);
  }

  return null;
}

// --- Bank Config Helpers (App_Data/bankSlugs.json) ---

async function getActiveBanks() {
  const raw = await fs.readFile(BANK_SLUGS_PATH, 'utf-8');
  return JSON.parse(raw).filter(
    (item) => Number(item.isActive) === 1 && item.code && item.ifscSlug
  );
}

async function getActiveBankSlugMap() {
  const banks = await getActiveBanks();
  return banks.reduce((acc, item) => {
    const key = item.code.toUpperCase();
    acc[key] = {
      ifscSlug: item.ifscSlug.toLowerCase(),
      razorpayCode: (item.razorpayCode || item.ifscSlug || item.code).toUpperCase(),
    };
    return acc;
  }, {});
}

// --- SQL Server Stored Procedure Helpers ---

async function getSessionFromDb(idOrQuery) {
  if (typeof idOrQuery === 'string') {
    return getSessionRecordFromDb({ sessionId: idOrQuery });
  }
  return getSessionRecordFromDb(idOrQuery || {});
}

function mapRazorpayOrderStatus(rzpOrderStatus) {
  if (rzpOrderStatus === 'paid') return 'TXN_SUCCESS';
  return 'PENDING';
}

function verifyPaymentSignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return false;
  }

  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${String(razorpayOrderId)}|${String(razorpayPaymentId)}`)
    .digest('hex');

  const sigBuf = Buffer.from(String(razorpaySignature), 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');

  return sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);
}

// 0. POST /api/eduvora-pay/create-order
router.post('/create-order', isLoggedIn, async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized user session.',
      });
    }

    const {
      packageId,
      packageName,
      amount,
      customerName,
      customerEmail,
      customerPhone,
    } = req.body;

    const uuid = req.user.id;
    const finalCustomerName = customerName || req.user.name || req.user.FullName;
    const finalCustomerEmail = customerEmail || req.user.email || req.user.EmailAddress;
    const rawPhone = customerPhone || req.user.phone || req.user.MobileNumber;

    if (!finalCustomerName || !finalCustomerEmail || !rawPhone) {
      return res.status(400).json({
        success: false,
        message: 'Missing required customer details (customerName, customerEmail, customerPhone).',
      });
    }

    const parsedPackageId = parseInt(packageId, 10) || 1;
    const orderAmount = Number(amount);
    const amountInPaise = Math.round(orderAmount * 100);

    if (!Number.isFinite(amountInPaise) || amountInPaise < 100) {
      return res.status(400).json({
        success: false,
        message: 'Order amount must be at least 100 paise (₹1.00).',
      });
    }

    const cleanPhone = String(rawPhone).replace(/\D/g, '').slice(-10);

    if (!pool.connected) await pool.connect();

    // 1. Initialize Order in SQL Server to get official OrderNumber
    const initRes = await executePaymentProcessSp((reqDb) => {
      reqDb
        .input('ActionType', sql.Int, 1) // 1 = INITIATE
        .input('UUID', sql.VarChar(36), uuid)
        .input('PackageId', sql.Int, parsedPackageId)
        .input('Amount', sql.Decimal(18, 2), orderAmount);
    });

    const orderId = initRes.recordset?.[0]?.OrderNumber;
    if (!orderId) {
      throw new Error('Failed to generate OrderNumber in database.');
    }

    // 2. Create Razorpay Order (amount in paise)
    const razorpay = getRazorpayClient();
    const currency = process.env.UNIT || 'INR';
    const rzpOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency,
      receipt: String(orderId).slice(0, 40),
      notes: {
        orderId: String(orderId),
        userId: String(uuid),
        packageId: String(parsedPackageId),
        packageName: String(packageName || 'Course Package'),
      },
    });

    // 3. Persist checkout session for eduvora-pay UI (PaymentSessionId stores Razorpay order_id)
    const sessionId = crypto.randomUUID().replace(/-/g, '');
    const payAppUrl = getPayAppUrl();

    await pool
      .request()
      .input('SessionId', sql.VarChar(64), sessionId)
      .input('OrderId', sql.VarChar(50), orderId)
      .input('PaymentSessionId', sql.NVarChar(255), rzpOrder.id)
      .input('UserId', sql.VarChar(36), uuid)
      .input('PackageId', sql.Int, parsedPackageId)
      .input('PackageName', sql.NVarChar(200), packageName || 'Course Package')
      .input('Amount', sql.Decimal(18, 2), orderAmount)
      .input('CustomerName', sql.NVarChar(150), finalCustomerName)
      .input('CustomerEmail', sql.NVarChar(150), finalCustomerEmail)
      .input('CustomerPhone', sql.VarChar(20), cleanPhone)
      .input('ExpiryMinutes', sql.Int, SESSION_EXPIRY_MINUTES)
      .execute('dbo.EV_CreatePaymentSession');

    logger.info(`Razorpay Order Created: ${rzpOrder.id} (Order: ${orderId}) for UUID: ${uuid}`);

    // 4. Trigger PAYMENT_PENDING email asynchronously
    sendEmail({
      eventId: EmailEvents.PAYMENT_PENDING,
      to: finalCustomerEmail,
      replacements: {
        FullName: finalCustomerName,
        OrderId: orderId,
        PaymentAmount: `₹${orderAmount.toLocaleString('en-IN')}`,
        TransactionId: rzpOrder.id,
        PaymentDateTime: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      },
    }).catch((err) =>
      logger.error(`Failed to send Payment Pending email to ${finalCustomerEmail}: ${err.message}`)
    );

    return res.json({
      success: true,
      sessionId,
      orderId,
      razorpayOrderId: rzpOrder.id,
      paymentSessionId: rzpOrder.id,
      checkoutUrl: `${payAppUrl}/checkout/${sessionId}`,
    });
  } catch (err) {
    const detail = formatGatewayError(err);
    const statusCode = err?.statusCode || err?.error?.statusCode || 500;
    logger.error(`Create order error: ${detail}`);

    if (statusCode === 401 || /authentication failed/i.test(detail)) {
      return res.status(401).json({
        success: false,
        message: 'Razorpay authentication failed.',
      });
    }

    return res.status(statusCode >= 400 && statusCode < 600 ? statusCode : 500).json({
      success: false,
      message: err?.error?.description || err?.message || 'Failed to create payment order.',
    });
  }
});

// 0b. POST /api/eduvora-pay/resume-order — Reuse existing OrderNumber (and Razorpay order_id if already generated)
router.post('/resume-order', isLoggedIn, async (req, res) => {
  try {
    const uuid = req.user?.id;
    const orderNumber = String(req.body?.orderNumber || req.body?.orderId || '').trim();

    if (!uuid || !orderNumber) {
      return res.status(400).json({
        success: false,
        message: 'orderNumber is required to resume payment.',
      });
    }

    let order = await getOrderToResume({ uuid, orderNumber, resetToPending: false });
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found for this account.',
      });
    }

    // If order is already Completed in DB, never create another checkout session
    if (String(order.OrderStatusId) === '2') {
      return res.json({
        success: true,
        alreadyCompleted: true,
        orderId: order.OrderNumber,
        redirectUrl: buildStatusReturnUrl('TXN_SUCCESS', order.OrderNumber),
      });
    }

    const razorpay = getRazorpayClient();
    const orderAmount = Number(order.TotalAmount || 0);
    const amountInPaise = Math.round(orderAmount * 100);
    if (!Number.isFinite(amountInPaise) || amountInPaise < 100) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order amount.',
      });
    }

    // Check if a Razorpay order ID (order_...) was already generated for this OrderNumber
    const candidateGatewayIds = [order.LatestGatewayOrderId, order.TransactionId]
      .filter((val) => val && String(val).startsWith('order_'));
    let rzpOrderId = candidateGatewayIds[0] || null;

    if (rzpOrderId) {
      try {
        const [rzpOrder, paymentsRes] = await Promise.all([
          razorpay.orders.fetch(rzpOrderId),
          razorpay.orders.fetchPayments(rzpOrderId).catch(() => ({ items: [] })),
        ]);
        const paidPayment = (paymentsRes?.items || []).find(
          (p) => p.status === 'captured' || p.status === 'authorized'
        );

        if (rzpOrder.status === 'paid' || paidPayment) {
          await finalizeSuccessfulPayment({
            orderId: order.OrderNumber,
            payment: paidPayment || null,
            gatewayPayload: paidPayment || rzpOrder,
          });
          return res.json({
            success: true,
            alreadyCompleted: true,
            orderId: order.OrderNumber,
            redirectUrl: buildStatusReturnUrl('TXN_SUCCESS', order.OrderNumber),
          });
        }

        // Only reuse if Razorpay order is still active/payable ('created' or 'attempted')
        if (rzpOrder.status !== 'created' && rzpOrder.status !== 'attempted') {
          rzpOrderId = null;
        }
      } catch (rzpFetchErr) {
        logger.warn(`Existing Razorpay order ${rzpOrderId} lookup failed: ${formatGatewayError(rzpFetchErr)}`);
        rzpOrderId = null;
      }
    }

    // If order was marked Failed ('3'), restore it to Pending ('1') before resuming checkout
    if (String(order.OrderStatusId) === '3') {
      order = await getOrderToResume({ uuid, orderNumber, resetToPending: true });
    }

    // Only generate a Razorpay order_id if none had been generated (or previous ID wasn't a valid Razorpay order)
    if (!rzpOrderId) {
      const currency = process.env.UNIT || 'INR';
      const rzpOrder = await razorpay.orders.create({
        amount: amountInPaise,
        currency,
        receipt: String(order.OrderNumber).slice(0, 40),
        notes: {
          orderId: String(order.OrderNumber),
          userId: String(uuid),
          packageId: String(order.PackageId || 1),
          packageName: String(order.PackageName || 'Course Package'),
        },
      });
      rzpOrderId = rzpOrder.id;
      await attachGatewayOrderIdIfMissing({
        uuid,
        orderNumber: order.OrderNumber,
        transactionId: rzpOrderId,
      });
    }

    const payAppUrl = getPayAppUrl();

    // Reuse an existing active, unexpired checkout session if it points to the same Razorpay order_id
    const hasUnexpiredSession =
      order.LatestSessionId &&
      Number(order.RemainingSeconds || 0) > 30 &&
      String(order.LatestGatewayOrderId || '') === String(rzpOrderId) &&
      (order.LatestSessionStatus === '1' || order.LatestSessionStatus === 'PENDING');

    let sessionId = hasUnexpiredSession ? order.LatestSessionId : null;

    if (!sessionId) {
      sessionId = crypto.randomUUID().replace(/-/g, '');
      const cleanPhone = String(order.CustomerPhone || '').replace(/\D/g, '').slice(-10);

      await pool
        .request()
        .input('SessionId', sql.VarChar(64), sessionId)
        .input('OrderId', sql.VarChar(50), order.OrderNumber)
        .input('PaymentSessionId', sql.NVarChar(255), rzpOrderId)
        .input('UserId', sql.VarChar(36), uuid)
        .input('PackageId', sql.Int, parseInt(order.PackageId, 10) || 1)
        .input('PackageName', sql.NVarChar(200), order.PackageName || 'Course Package')
        .input('Amount', sql.Decimal(18, 2), orderAmount)
        .input('CustomerName', sql.NVarChar(150), order.CustomerName || req.user.name || 'Customer')
        .input('CustomerEmail', sql.NVarChar(150), order.CustomerEmail || req.user.email || '')
        .input('CustomerPhone', sql.VarChar(20), cleanPhone)
        .input('ExpiryMinutes', sql.Int, SESSION_EXPIRY_MINUTES)
        .execute('dbo.EV_CreatePaymentSession');
    }

    logger.info(`Resumed checkout for Order ${order.OrderNumber} (Razorpay: ${rzpOrderId}, Session: ${sessionId})`);

    return res.json({
      success: true,
      alreadyCompleted: false,
      sessionId,
      orderId: order.OrderNumber,
      razorpayOrderId: rzpOrderId,
      paymentSessionId: rzpOrderId,
      checkoutUrl: `${payAppUrl}/checkout/${sessionId}`,
    });
  } catch (err) {
    logger.error(`Resume order payment error: ${formatGatewayError(err)}`);
    return res.status(500).json({
      success: false,
      message: err?.error?.description || err?.message || 'Unable to resume payment for this order.',
    });
  }
});

// 1. GET /api/eduvora-pay/session/:sessionId
router.get('/session/:sessionId', async (req, res) => {
  try {
    const session = await getSessionFromDb(req.params.sessionId);

    if (!session) {
      return res.status(404).json({
        message: 'Payment session not found or expired.',
        mainAppUrl: getMainAppUrl(),
      });
    }

    const orderId = session.orderId || session.OrderId;
    const isOrderCompleted = String(session.orderStatusId || '') === '2' || session.status === 'TXN_SUCCESS';
    const isExpired = Number(session.isExpired) === 1 || (session.remainingSeconds != null && Number(session.remainingSeconds) <= 0);

    let effectiveStatus = isOrderCompleted ? 'TXN_SUCCESS' : (session.status === 'TXN_FAILURE' ? 'TXN_FAILURE' : 'PENDING');

    if (!isOrderCompleted && isExpired) {
      const reconciled = await reconcileRazorpayOrder({
        orderId,
        rzpOrderId: session.paymentSessionId,
        isExpired: true,
        allowFailedResult: true,
      });
      effectiveStatus = reconciled.status;
    }

    return res.json({
      orderId,
      amount: session.amount,
      packageId: session.PackageId || session.packageId,
      packageName: session.packageName,
      customerName: session.customerName,
      customerEmail: session.customerEmail,
      customerPhone: session.customerPhone,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID,
      razorpayOrderId: session.paymentSessionId,
      paymentSessionId: session.paymentSessionId,
      environment: getRazorpayEnvironment(),
      status: effectiveStatus,
      isExpired: effectiveStatus === 'TXN_SUCCESS' ? false : isExpired,
      remainingSeconds: Math.max(0, Number(session.remainingSeconds || 0)),
      expiresInSeconds: Math.max(0, Number(session.remainingSeconds || 0)),
      mainAppUrl: getMainAppUrl(),
      returnUrl: buildStatusReturnUrl(effectiveStatus, orderId),
    });
  } catch (err) {
    logger.error(`Session fetch error: ${formatGatewayError(err)}`);
    return res.status(500).json({ message: 'Unable to load payment session.' });
  }
});

// 2. POST /api/eduvora-pay/upi/qr
router.post('/upi/qr', async (req, res) => {
  try {
    const sessionId = req.body?.sessionId;
    if (!sessionId) {
      return res.status(400).json({ message: 'sessionId is required.' });
    }

    const session = await getSessionFromDb(sessionId);
    if (!session) {
      return res.status(404).json({ message: 'Invalid payment session.' });
    }

    const amountPaise = Math.round(Number(session.amount || 0) * 100);
    if (!Number.isFinite(amountPaise) || amountPaise < 100) {
      return res.status(400).json({ message: 'Order amount must be at least 100 paise.' });
    }

    const razorpay = getRazorpayClient();
    const closeBy = Math.floor(Date.now() / 1000) + 300;

    try {
      const qr = await razorpay.qrCode.create({
        type: 'upi_qr',
        name: String(session.packageName || 'EduVora').slice(0, 50),
        usage: 'single_use',
        fixed_amount: true,
        payment_amount: amountPaise,
        description: `Order ${session.orderId}`,
        close_by: closeBy,
        notes: {
          orderId: String(session.orderId),
          razorpayOrderId: String(session.paymentSessionId || ''),
        },
      });

      return res.json({
        qrData: qr.image_url || qr.upi_uri || '',
        upiIntentUrl: qr.upi_uri || '',
        qrId: qr.id,
        expiresInSeconds: 300,
      });
    } catch (qrErr) {
      const detail = formatGatewayError(qrErr);
      logger.warn(`Razorpay qrCode.create fallback (${detail})`);

      let rzpOrderId = session.paymentSessionId || '';
      if (rzpOrderId) {
        try {
          const rzpOrder = await razorpay.orders.fetch(rzpOrderId);
          rzpOrderId = rzpOrder.id;
        } catch (orderErr) {
          logger.warn(`Razorpay orders.fetch fallback failed (${formatGatewayError(orderErr)})`);
        }
      }

      return res.json({
        qrData: '',
        upiIntentUrl: '',
        orderId: rzpOrderId,
        qrUnavailable: true,
        expiresInSeconds: 300,
      });
    }
  } catch (err) {
    const detail = formatGatewayError(err);
    logger.error(`UPI QR error: ${detail}`);
    return res.status(500).json({
      message: err?.error?.description || err?.message || 'Unable to generate UPI QR.',
    });
  }
});

// 3. POST /api/eduvora-pay/upi/validate-vpa
router.post('/upi/validate-vpa', async (req, res) => {
  try {
    const vpa = String(req.body.vpa || '').trim();
    const isValidFormat = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(vpa);

    if (!isValidFormat) {
      return res.json({ valid: false, message: 'Please enter a valid UPI ID.' });
    }

    return res.json({ valid: true, accountName: vpa });
  } catch (err) {
    return res.status(500).json({ valid: false, message: err?.message });
  }
});

// 4. POST /api/eduvora-pay/upi/collect
router.post('/upi/collect', async (req, res) => {
  try {
    const { sessionId, vpa } = req.body;
    const session = await getSessionFromDb(sessionId);
    if (!session) return res.status(404).json({ message: 'Invalid payment session.' });

    const cleanVpa = String(vpa || '').trim();
    if (!/^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/.test(cleanVpa)) {
      return res.status(400).json({ message: 'Invalid UPI VPA format.' });
    }

    const razorpay = getRazorpayClient();
    const rzpOrder = await razorpay.orders.fetch(session.paymentSessionId);

    return res.json({
      status: mapRazorpayOrderStatus(rzpOrder.status),
      razorpayOrderId: rzpOrder.id,
      vpa: cleanVpa,
    });
  } catch (err) {
    logger.error(`UPI Collect error: ${formatGatewayError(err)}`);
    return res.status(500).json({
      message: err?.error?.description || err?.message || 'Unable to initiate UPI payment.',
    });
  }
});

// 5. GET /api/eduvora-pay/netbanking/bank-slugs
router.get('/netbanking/bank-slugs', async (req, res) => {
  try {
    const slugs = await getActiveBankSlugMap();
    return res.json({ slugs });
  } catch (err) {
    logger.error(`Failed to load bank slugs: ${formatGatewayError(err)}`);
    return res.status(500).json({ message: 'Unable to load bank configuration.' });
  }
});

// 6. GET /api/eduvora-pay/netbanking/banks
router.get('/netbanking/banks', async (req, res) => {
  try {
    const [banks, rzpNetbankingMap] = await Promise.all([
      getActiveBanks(),
      getRazorpayNetbankingMethods(),
    ]);

    const formatted = banks.map((b) => {
      const razorpayCode = String(b.razorpayCode || b.ifscSlug || b.code).toUpperCase();
      const isSupportedByGateway = rzpNetbankingMap
        ? Boolean(rzpNetbankingMap[razorpayCode])
        : true;

      return {
        code: b.code,
        name: b.name,
        ifscSlug: b.ifscSlug,
        razorpayCode,
        isDisabled: !isSupportedByGateway,
        hasLowSuccess: false,
      };
    });

    return res.json({
      topBanks: formatted.filter((_, idx) => Number(banks[idx].isPopular) === 1),
      allBanks: formatted,
    });
  } catch (err) {
    logger.error(`Failed to load banks: ${formatGatewayError(err)}`);
    return res.status(500).json({ message: 'Unable to load supported banks.' });
  }
});

// 7. POST /api/eduvora-pay/netbanking/process
// Validates the selected bank and returns Razorpay order metadata so the frontend
// can invoke Custom Checkout (razorpay.js) while staying on the EduVora Pay URL.
router.post('/netbanking/process', async (req, res) => {
  try {
    const { sessionId, bankCode } = req.body;
    const [session, banks] = await Promise.all([
      getSessionFromDb(sessionId),
      getActiveBanks(),
    ]);

    if (!session) return res.status(404).json({ message: 'Invalid payment session.' });

    const bank = banks.find(
      (b) => b.code.toUpperCase() === String(bankCode || '').toUpperCase()
    );
    if (!bank) {
      return res.status(400).json({ message: 'Selected bank is not supported.' });
    }

    const razorpay = getRazorpayClient();
    const rzpOrder = await razorpay.orders.fetch(session.paymentSessionId);
    const razorpayCode = String(bank.razorpayCode || bank.ifscSlug || bank.code).toUpperCase();

    return res.json({
      ok: true,
      orderId: session.orderId,
      razorpayOrderId: rzpOrder.id,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID,
      bankCode: bank.code,
      razorpayCode,
    });
  } catch (err) {
    logger.error(`NetBanking process error: ${formatGatewayError(err)}`);
    return res.status(500).json({
      message: err?.error?.description || err?.message || 'Unable to initiate NetBanking.',
    });
  }
});

// 7b. POST /api/eduvora-pay/card/process
router.post('/card/process', async (req, res) => {
  try {
    const { sessionId } = req.body;
    const session = await getSessionFromDb(sessionId);
    if (!session) return res.status(404).json({ message: 'Invalid payment session.' });

    const amountPaise = Math.round(Number(session.amount || 0) * 100);
    if (!Number.isFinite(amountPaise) || amountPaise < 100) {
      return res.status(400).json({ message: 'Order amount must be at least 100 paise.' });
    }

    const razorpay = getRazorpayClient();
    const rzpOrder = await razorpay.orders.fetch(session.paymentSessionId);

    return res.json({
      status: 'PENDING',
      orderId: session.orderId,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
    });
  } catch (err) {
    logger.error(`Card process error: ${formatGatewayError(err)}`);
    return res.status(500).json({
      message: err?.error?.description || err?.message || 'Unable to process card payment.',
    });
  }
});

// 8. POST /api/eduvora-pay/verify & POST /api/verify-payment
async function handleVerifyPayment(req, res) {
  try {
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      paymentStatus,
    } = req.body || {};

    if (!orderId) {
      return res.status(400).json({ success: false, message: 'orderId is required.' });
    }

    if (razorpay_order_id || razorpay_payment_id || razorpay_signature) {
      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({
          success: false,
          message: 'razorpay_order_id, razorpay_payment_id, and razorpay_signature are required.',
        });
      }

      const valid = verifyPaymentSignature({
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
      });

      if (!valid) {
        return res.status(400).json({
          success: false,
          status: 'TXN_FAILURE',
          message: 'Invalid Razorpay payment signature.',
          returnUrl: buildStatusReturnUrl('TXN_FAILURE', orderId),
        });
      }

      const razorpay = getRazorpayClient();
      const payment = await razorpay.payments.fetch(razorpay_payment_id);
      const status =
        payment.status === 'captured' || payment.status === 'authorized'
          ? 'TXN_SUCCESS'
          : payment.status === 'failed'
            ? 'TXN_FAILURE'
            : 'PENDING';

      if (status === 'TXN_SUCCESS') {
        await finalizeSuccessfulPayment({
          orderId,
          payment,
          gatewayPayload: payment,
        });
      } else if (status === 'TXN_FAILURE') {
        await updateOrderStatusInDb(orderId, 'TXN_FAILURE', payment, {
          transactionId: payment.id,
          paymentMethod: payment.method ? String(payment.method).toUpperCase() : null,
        });
      }

      return res.json({
        success: status === 'TXN_SUCCESS',
        status,
        paymentId: razorpay_payment_id,
        returnUrl: buildStatusReturnUrl(status, orderId),
      });
    }

    const sessionRow = await getSessionFromDb({ orderId });
    const rzpOrderId = sessionRow?.paymentSessionId || sessionRow?.orderTransactionId || null;
    const isOrderCompleted = String(sessionRow?.orderStatusId || '') === '2' || sessionRow?.status === 'TXN_SUCCESS';

    if (isOrderCompleted) {
      return res.json({
        success: true,
        status: 'TXN_SUCCESS',
        returnUrl: buildStatusReturnUrl('TXN_SUCCESS', orderId),
      });
    }

    const isExpired =
      sessionRow?.isExpired === 1 ||
      (sessionRow?.remainingSeconds != null && Number(sessionRow.remainingSeconds) <= 0);

    const reconciled = await reconcileRazorpayOrder({
      orderId,
      rzpOrderId,
      isExpired,
      allowFailedResult: paymentStatus === 'TXN_FAILURE' || !req.body?.skipFailedCheck,
    });

    const status = reconciled.status || 'PENDING';
    return res.json({
      success: status === 'TXN_SUCCESS',
      status,
      returnUrl: buildStatusReturnUrl(status, orderId),
    });
  } catch (err) {
    logger.error(`Verify payment error: ${formatGatewayError(err)}`);
    return res.status(500).json({
      success: false,
      message: err?.message || 'Unable to verify payment.',
    });
  }
}

router.post('/verify', handleVerifyPayment);
router.post('/verify-payment', handleVerifyPayment);

// 9. GET /api/eduvora-pay/status/:orderId
router.get('/status/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const isCheckoutPoll = req.query?.context === 'checkout';

    const row = await getSessionFromDb({ orderId });
    const isOrderCompleted = String(row?.orderStatusId || '') === '2' || row?.status === 'TXN_SUCCESS';
    let status = isOrderCompleted
      ? 'TXN_SUCCESS'
      : String(row?.orderStatusId || '') === '3' || row?.status === 'TXN_FAILURE'
        ? 'TXN_FAILURE'
        : 'PENDING';

    if (status === 'PENDING') {
      const rzpOrderId =
        (row?.paymentSessionId && String(row.paymentSessionId).startsWith('order_') ? row.paymentSessionId : null) ||
        (row?.orderTransactionId && String(row.orderTransactionId).startsWith('order_') ? row.orderTransactionId : null);

      const isExpired =
        row?.isExpired === 1 ||
        (row?.remainingSeconds != null && Number(row.remainingSeconds) <= 0);

      const reconciled = await reconcileRazorpayOrder({
        orderId,
        rzpOrderId,
        isExpired,
        allowFailedResult: !isCheckoutPoll,
      });
      status = reconciled.status;
    }

    const mainAppUrl = getMainAppUrl();

    return res.json({
      status,
      orderId,
      message:
        status === 'TXN_SUCCESS'
          ? 'Payment completed successfully.'
          : status === 'TXN_FAILURE'
            ? 'Payment failed or expired.'
            : 'Awaiting payment confirmation.',
      mainAppUrl,
      returnUrl: buildStatusReturnUrl(status, orderId),
    });
  } catch (err) {
    logger.error(`Status check error: ${formatGatewayError(err)}`);
    return res.status(500).json({ message: err?.message || 'Unable to check payment status.' });
  }
});

// 10. POST /api/eduvora-pay/webhook (mount with express.raw({ type: 'application/json' }))
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers['x-razorpay-signature'];

    if (!webhookSecret || !signature) {
      return res.status(401).json({ message: 'Missing webhook signature or secret.' });
    }

    const rawBody =
      req.rawBody ||
      (Buffer.isBuffer(req.body)
        ? req.body
        : Buffer.from(JSON.stringify(req.body || {}), 'utf8'));

    const expected = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    const sigBuf = Buffer.from(String(signature), 'utf8');
    const expBuf = Buffer.from(expected, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return res.status(401).json({ message: 'Invalid webhook signature.' });
    }

    const event = JSON.parse(rawBody.toString('utf8'));
    const paymentEntity = event.payload?.payment?.entity;
    const orderEntity = event.payload?.order?.entity;
    const rzpOrderId = paymentEntity?.order_id || orderEntity?.id;
    const internalOrderId =
      paymentEntity?.notes?.orderId ||
      orderEntity?.notes?.orderId ||
      orderEntity?.receipt;

    if (internalOrderId && (event.event === 'payment.captured' || event.event === 'order.paid')) {
      await finalizeSuccessfulPayment({
        orderId: internalOrderId,
        payment: paymentEntity || null,
        gatewayPayload: event,
      });
    } else if (internalOrderId && event.event === 'payment.failed') {
      logger.warn(`Razorpay payment.failed for order ${internalOrderId} (${rzpOrderId || 'n/a'})`);
      await reconcileRazorpayOrder({
        orderId: internalOrderId,
        rzpOrderId,
        isExpired: false,
        allowFailedResult: true,
      });
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    logger.error(`Razorpay webhook error: ${formatGatewayError(err)}`);
    return res.status(500).json({ message: err?.message || 'Webhook processing failed.' });
  }
});

export async function getEmiPlans(sessionId, amount) {
  const params = new URLSearchParams();
  if (sessionId) params.set('sessionId', sessionId);
  if (amount != null) params.set('amount', String(amount));

  const res = await fetch(`/api/eduvora-pay/emi/plans?${params.toString()}`, {
    credentials: 'include',
  });
  if (!res.ok) throw new Error('Failed to fetch EMI plans');
  return res.json();
}

export async function checkEmiEligibility({ sessionId, amount, cardNumber }) {
  const res = await fetch('/api/eduvora-pay/emi/eligibility', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ sessionId, amount, cardNumber }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || 'EMI eligibility check failed');
  return data;
}

export default router;