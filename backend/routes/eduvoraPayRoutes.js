import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import express from 'express';
import pool, { sql } from '../config/db.js';
import { cashfreeRequest, getCashfreeConfig } from '../services/cashfreeConfig.js';
import logger from '../utils/logger.js';
import { isLoggedIn } from '../middlewares/authMiddleware.js';
import { sendEmail } from '../services/emailService.js';
import EmailEvents from '../utils/emailEvents.js';

const router = express.Router();
const BANK_SLUGS_PATH = path.resolve(process.cwd(), 'App_Data/bankSlugs.json');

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
    acc[item.code.toUpperCase()] = item.ifscSlug.toLowerCase();
    return acc;
  }, {});
}

// --- SQL Server Stored Procedure Helpers ---

async function getSessionFromDb(sessionId) {
  if (!pool.connected) await pool.connect();

  const result = await pool
    .request()
    .input('SessionId', sql.VarChar(64), sessionId)
    .execute('dbo.EV_GetPaymentSession');

  return result.recordset[0] || null;
}

async function updateOrderStatusInDb(orderId, status, gatewayPayload) {
  if (!pool.connected) await pool.connect();

  await pool
    .request()
    .input('OrderId', sql.VarChar(50), orderId)
    .input('Status', sql.VarChar(20), status)
    .input('GatewayResponse', sql.NVarChar(sql.MAX), JSON.stringify(gatewayPayload || {}))
    .execute('dbo.EV_UpdatePaymentSessionStatus');
}

function mapCashfreeStatus(cfOrderStatus) {
  if (cfOrderStatus === 'PAID') return 'TXN_SUCCESS';
  if (cfOrderStatus === 'EXPIRED' || cfOrderStatus === 'TERMINATED') return 'TXN_FAILURE';
  return 'PENDING';
}

// 0. POST /api/eduvora-pay/create-order
router.post('/create-order', isLoggedIn, async (req, res) => {
  try {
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
    const orderAmount = Number(amount) || 1;
    const cleanPhone = String(rawPhone).replace(/\D/g, '').slice(-10);

    if (!pool.connected) await pool.connect();

    // 1. Initialize Order in dbo.Tb_Order to get official OrderNumber
    const initRes = await pool
      .request()
      .input('ActionType', sql.Int, 1) // 1 = INITIATE
      .input('UUID', sql.VarChar(36), uuid)
      .input('PackageId', sql.Int, parsedPackageId)
      .input('Amount', sql.Decimal(18, 2), orderAmount)
      .execute('dbo.EV_ProcessCashfreePayment');

    const orderId = initRes.recordset?.[0]?.OrderNumber;
    if (!orderId) {
      throw new Error('Failed to generate OrderNumber in database.');
    }

    // 2. Create Cashfree Order with return_url (eduvora-pay) & notify_url (existing webhook)
    const sessionId = crypto.randomUUID().replace(/-/g, '');
    const payAppUrl = (process.env.EDUVORA_PAY_URL || 'http://localhost:5176').replace(/\/+$/, '');

    const cfOrder = await cashfreeRequest('/orders', {
      method: 'POST',
      body: {
        order_id: orderId,
        order_amount: orderAmount,
        order_currency: process.env.UNIT || 'INR',
        customer_details: {
          customer_id: uuid,
          customer_name: finalCustomerName,
          customer_email: finalCustomerEmail,
          customer_phone: cleanPhone,
        },
        order_meta: {
          return_url: `${payAppUrl}/status/${orderId}`,
          ...(process.env.WEBHOOK ? { notify_url: process.env.WEBHOOK } : {}),
        },
        order_note: packageName ? `Payment for ${packageName}` : 'Package Purchase',
        order_tags: {
          package_id: String(parsedPackageId),
        },
      },
    });

    const paymentSessionId = cfOrder.payment_session_id;
    if (!paymentSessionId) {
      throw new Error('Cashfree did not return a payment_session_id.');
    }

    // 3. Persist checkout session for eduvora-pay UI
    await pool
      .request()
      .input('SessionId', sql.VarChar(64), sessionId)
      .input('OrderId', sql.VarChar(50), orderId)
      .input('PaymentSessionId', sql.NVarChar(255), paymentSessionId)
      .input('UserId', sql.VarChar(36), uuid)
      .input('PackageId', sql.Int, parsedPackageId)
      .input('PackageName', sql.NVarChar(200), packageName || 'Course Package')
      .input('Amount', sql.Decimal(18, 2), orderAmount)
      .input('CustomerName', sql.NVarChar(150), finalCustomerName)
      .input('CustomerEmail', sql.NVarChar(150), finalCustomerEmail)
      .input('CustomerPhone', sql.VarChar(20), cleanPhone)
      .input('ExpiryMinutes', sql.Int, 15)
      .execute('dbo.EV_CreatePaymentSession');

    logger.info(`Cashfree Order Created: ${orderId} for UUID: ${uuid}`);

    // 4. Trigger PAYMENT_PENDING email asynchronously (Event 22)
    sendEmail({
      eventId: EmailEvents.PAYMENT_PENDING,
      to: finalCustomerEmail,
      replacements: {
        FullName: finalCustomerName,
        OrderId: orderId,
        PaymentAmount: `₹${orderAmount.toLocaleString('en-IN')}`,
        TransactionId: paymentSessionId || orderId,
        PaymentDateTime: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      },
    }).catch((err) =>
      logger.error(`Failed to send Payment Pending email to ${finalCustomerEmail}: ${err.message}`)
    );

    return res.json({
      success: true,
      sessionId,
      orderId,
      paymentSessionId,
      checkoutUrl: `${payAppUrl}/checkout/${sessionId}`,
    });
  } catch (err) {
    logger.error(`Create order error: ${err?.message || err}`);
    return res.status(500).json({
      success: false,
      message: err?.message || 'Failed to create payment order.',
    });
  }
});

// 1. GET /api/eduvora-pay/session/:sessionId
router.get('/session/:sessionId', async (req, res) => {
  try {
    const [cfg, session] = await Promise.all([
      getCashfreeConfig(),
      getSessionFromDb(req.params.sessionId),
    ]);

    if (!session) {
      return res.status(404).json({ message: 'Payment session not found or expired.' });
    }

    return res.json({
      orderId: session.orderId,
      amount: session.amount,
      packageName: session.packageName,
      customerName: session.customerName,
      customerEmail: session.customerEmail,
      paymentSessionId: session.paymentSessionId,
      environment: cfg.environment, // 'sandbox' | 'production'
    });
  } catch (err) {
    logger.error(`Session fetch error: ${err?.message || err}`);
    return res.status(500).json({ message: 'Unable to load payment session.' });
  }
});

// 2. POST /api/eduvora-pay/upi/qr
router.post('/upi/qr', async (req, res) => {
  try {
    const session = await getSessionFromDb(req.body.sessionId);
    if (!session) return res.status(404).json({ message: 'Invalid payment session.' });

    const cf = await cashfreeRequest('/orders/sessions', {
      method: 'POST',
      body: {
        payment_session_id: session.paymentSessionId,
        payment_method: { upi: { channel: 'qrcode' } },
      },
    });

    return res.json({
      qrData: cf.data?.payload?.qrcode || cf.data?.url,
      upiIntentUrl: cf.data?.payload?.default || '',
      expiresInSeconds: 300,
    });
  } catch (err) {
    logger.error(`UPI QR error: ${err?.message || err}`);
    return res.status(500).json({ message: err?.message || 'Unable to generate UPI QR.' });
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

    // Cashfree validates the VPA directly during collect initiation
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

    await cashfreeRequest('/orders/sessions', {
      method: 'POST',
      body: {
        payment_session_id: session.paymentSessionId,
        payment_method: {
          upi: { channel: 'collect', upi_id: String(vpa || '').trim() },
        },
      },
    });

    return res.json({ status: 'PENDING' });
  } catch (err) {
    logger.error(`UPI Collect error: ${err?.message || err}`);
    return res.status(500).json({ message: err?.message || 'Unable to send UPI collect request.' });
  }
});

// 5. GET /api/eduvora-pay/netbanking/bank-slugs
router.get('/netbanking/bank-slugs', async (req, res) => {
  try {
    const slugs = await getActiveBankSlugMap();
    return res.json({ slugs });
  } catch (err) {
    logger.error(`Failed to load bank slugs: ${err?.message || err}`);
    return res.status(500).json({ message: 'Unable to load bank configuration.' });
  }
});

// 6. GET /api/eduvora-pay/netbanking/banks
router.get('/netbanking/banks', async (req, res) => {
  try {
    const banks = await getActiveBanks();
    const formatted = banks.map((b) => ({
      code: b.code,
      name: b.name,
      ifscSlug: b.ifscSlug,
      isDisabled: false,
      hasLowSuccess: false,
    }));

    return res.json({
      topBanks: formatted.filter((_, idx) => Number(banks[idx].isPopular) === 1),
      allBanks: formatted,
    });
  } catch (err) {
    logger.error(`Failed to load banks: ${err?.message || err}`);
    return res.status(500).json({ message: 'Unable to load supported banks.' });
  }
});

// 7. POST /api/eduvora-pay/netbanking/process
router.post('/netbanking/process', async (req, res) => {
  try {
    const { sessionId, bankCode } = req.body;
    const [cfg, session, banks] = await Promise.all([
      getCashfreeConfig(),
      getSessionFromDb(sessionId),
      getActiveBanks(),
    ]);

    if (!session) return res.status(404).json({ message: 'Invalid payment session.' });

    const isSandbox = String(cfg.environment || '').toLowerCase() !== 'production';
    const bank = banks.find(
      (b) => b.code.toUpperCase() === String(bankCode || '').toUpperCase()
    );

    if (!isSandbox && !bank?.cashfreeCode) {
      return res.status(400).json({ message: 'Selected bank is not supported.' });
    }

    const cfBankCode = isSandbox ? 3333 : Number(bank.cashfreeCode);

    const cf = await cashfreeRequest('/orders/sessions', {
      method: 'POST',
      body: {
        payment_session_id: session.paymentSessionId,
        payment_method: {
          netbanking: {
            channel: 'link',
            netbanking_bank_code: cfBankCode,
          },
        },
      },
    });

    const redirectUrl = cf?.data?.url || cf?.url;
    if (!redirectUrl) {
      logger.error(`NetBanking missing redirectUrl: ${JSON.stringify(cf)}`);
      return res.status(502).json({ message: 'Bank redirect URL not received from gateway.' });
    }

    return res.json({
      redirectUrl,
      method: cf?.data?.method || 'GET',
      content: cf?.data?.payload || {},
    });
  } catch (err) {
    logger.error(`NetBanking process error: ${err?.message || err}`);
    return res.status(500).json({ message: err?.message || 'Unable to initiate NetBanking.' });
  }
});

// 8. POST /api/eduvora-pay/verify
router.post('/verify', async (req, res) => {
  try {
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ message: 'orderId is required.' });

    const order = await cashfreeRequest(`/orders/${encodeURIComponent(orderId)}`);
    const status = mapCashfreeStatus(order.order_status);

    await updateOrderStatusInDb(orderId, status, order);
    return res.json({ status });
  } catch (err) {
    logger.error(`Verify payment error: ${err?.message || err}`);
    return res.status(500).json({ message: err?.message || 'Unable to verify payment.' });
  }
});

// 9. GET /api/eduvora-pay/status/:orderId
router.get('/status/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await cashfreeRequest(`/orders/${encodeURIComponent(orderId)}`);
    const status = mapCashfreeStatus(order.order_status);

    if (status !== 'PENDING') {
      await updateOrderStatusInDb(orderId, status, order);
    }

    const mainAppUrl = (
      process.env.MAIN_APP_URL ||
      process.env.FRONTEND_URL ||
      'http://localhost:5173'
    ).replace(/\/+$/, '');

    return res.json({
      status,
      message:
        status === 'TXN_SUCCESS'
          ? 'Payment completed successfully.'
          : status === 'TXN_FAILURE'
            ? 'Payment failed or expired.'
            : 'Awaiting payment confirmation.',
      returnUrl: `${mainAppUrl}/dashboard`,
    });
  } catch (err) {
    logger.error(`Status check error: ${err?.message || err}`);
    return res.status(500).json({ message: err?.message || 'Unable to check payment status.' });
  }
});

// 10. POST /api/eduvora-pay/webhook (mount before express.json() or capture req.rawBody)
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const cfg = await getCashfreeConfig();
    const timestamp = req.headers['x-webhook-timestamp'];
    const signature = req.headers['x-webhook-signature'];

    if (!timestamp || !signature) {
      return res.status(401).json({ message: 'Missing webhook signature headers.' });
    }

    const rawBody =
      req.rawBody ||
      (Buffer.isBuffer(req.body) ? req.body.toString('utf8') : JSON.stringify(req.body));

    const expected = crypto
      .createHmac('sha256', cfg.webhookSecret)
      .update(timestamp + rawBody)
      .digest('base64');

    const sigBuf = Buffer.from(String(signature));
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return res.status(401).json({ message: 'Invalid webhook signature.' });
    }

    const event = JSON.parse(rawBody);
    const orderId = event.data?.order?.order_id;

    // Only finalize on PAYMENT_SUCCESS_WEBHOOK so a single failed attempt doesn't block retries
    if (orderId && event.type === 'PAYMENT_SUCCESS_WEBHOOK') {
      await updateOrderStatusInDb(orderId, 'TXN_SUCCESS', event);
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    logger.error(`Webhook error: ${err?.message || err}`);
    return res.status(500).json({ message: err?.message || 'Webhook processing failed.' });
  }
});

export default router;