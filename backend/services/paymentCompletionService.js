import Razorpay from 'razorpay';
import pool, { sql } from '../config/db.js';
import logger from '../utils/logger.js';
import { sendEmail } from './emailService.js';
import EmailEvents from '../utils/emailEvents.js';
import { generateAndSaveInvoice } from './invoiceService.js';

export const SESSION_EXPIRY_MINUTES = 15;

export function getMainAppUrl() {
  return (
    process.env.MAIN_APP_URL ||
    process.env.FRONTEND_URL ||
    'http://localhost:5173'
  ).replace(/\/+$/, '');
}

export function getPayAppUrl() {
  return (process.env.EDUVORA_PAY_URL || 'http://localhost:5174').replace(/\/+$/, '');
}

export function buildStatusReturnUrl(status, orderId) {
  const mainAppUrl = getMainAppUrl();
  const safeOrderId = encodeURIComponent(String(orderId || ''));

  if (status === 'TXN_SUCCESS') {
    return `${mainAppUrl}/payment/success?orderId=${safeOrderId}`;
  }
  if (status === 'TXN_FAILURE') {
    return `${mainAppUrl}/payment/failed?orderId=${safeOrderId}`;
  }
  return `${mainAppUrl}/orders${safeOrderId ? `?pendingOrder=${safeOrderId}` : ''}`;
}

export function getRazorpayClientOrNull() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return null;
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

export async function getSessionFromDb({ sessionId = null, orderId = null }) {
  if (!pool.connected) await pool.connect();

  try {
    const req = pool.request();
    req.input('SessionId', sql.VarChar(64), sessionId);
    req.input('OrderId', sql.VarChar(50), orderId);
    const result = await req.execute('dbo.EV_GetPaymentSession');
    return result.recordset?.[0] || null;
  } catch (err) {
    // Fallback if older 1-arg EV_GetPaymentSession is still deployed prior to manual SSMS update
    if (sessionId && /too many arguments|@OrderId/i.test(err?.message || '')) {
      const fallbackReq = pool.request();
      fallbackReq.input('SessionId', sql.VarChar(64), sessionId);
      const res = await fallbackReq.execute('dbo.EV_GetPaymentSession');
      return res.recordset?.[0] || null;
    }
    throw err;
  }
}

export async function executePaymentProcessSp(configureRequest) {
  if (!pool.connected) await pool.connect();

  const runWithProc = async (procName) => {
    const req = pool.request();
    configureRequest(req);
    return await req.execute(procName);
  };

  try {
    return await runWithProc('dbo.EV_ProcessRazorpayPayment');
  } catch (err) {
    // Graceful fallback before EV_ProcessRazorpayPayment is executed manually in SSMS
    if (/Could not find stored procedure.*EV_ProcessRazorpayPayment/i.test(err?.message || '')) {
      return await runWithProc('dbo.EV_ProcessCashfreePayment');
    }
    throw err;
  }
}

export async function updateOrderStatusInDb(
  orderId,
  status,
  gatewayPayload,
  { transactionId = null, paymentMethod = null } = {}
) {
  if (!pool.connected) await pool.connect();
  const payloadJson = JSON.stringify(gatewayPayload || {});

  try {
    const res = await pool
      .request()
      .input('OrderId', sql.VarChar(50), orderId)
      .input('Status', sql.VarChar(20), status)
      .input('GatewayResponse', sql.NVarChar(sql.MAX), payloadJson)
      .input('TransactionId', sql.VarChar(100), transactionId)
      .input('PaymentMethod', sql.VarChar(50), paymentMethod)
      .execute('dbo.EV_UpdatePaymentSessionStatus');

    return res.recordset?.[0] || { Status: status };
  } catch (err) {
    // Backwards-compatible fallback before EV_UpdatePaymentSessionStatus is updated manually in SSMS
    if (/too many arguments|@TransactionId|@PaymentMethod/i.test(err?.message || '')) {
      await pool
        .request()
        .input('OrderId', sql.VarChar(50), orderId)
        .input('Status', sql.VarChar(20), status)
        .input('GatewayResponse', sql.NVarChar(sql.MAX), payloadJson)
        .execute('dbo.EV_UpdatePaymentSessionStatus');

      if (status === 'TXN_SUCCESS' || status === 'TXN_FAILURE') {
        const orderMeta = await getOrderToResume({ orderNumber: orderId });
        if (orderMeta && String(orderMeta.OrderStatusId) !== '2') {
          await executePaymentProcessSp((req) => {
            req
              .input('ActionType', sql.Int, 2)
              .input('UUID', sql.VarChar(36), orderMeta.UUID)
              .input('PackageId', sql.Int, parseInt(orderMeta.PackageId, 10) || 1)
              .input('OrderNumber', sql.VarChar(50), orderId)
              .input('GatewayOrderId', sql.VarChar(100), transactionId || orderMeta.TransactionId || orderMeta.LatestGatewayOrderId || null)
              .input('PaymentStatus', sql.VarChar(50), status === 'TXN_SUCCESS' ? 'SUCCESS' : 'FAILED')
              .input('PaymentMethod', sql.VarChar(50), paymentMethod || orderMeta.PaymentMethod || null)
              .input('GatewayResponse', sql.NVarChar(sql.MAX), payloadJson);
          });
        }
      }
      return { Status: status };
    }
    throw err;
  }
}

export async function getOrderToResume({ uuid = null, orderNumber, resetToPending = false }) {
  if (!pool.connected) await pool.connect();

  const res = await pool
    .request()
    .input('ActionType', sql.Int, 1)
    .input('UUID', sql.VarChar(36), uuid)
    .input('OrderNumber', sql.VarChar(50), orderNumber)
    .input('ResetToPending', sql.Bit, resetToPending ? 1 : 0)
    .execute('dbo.EV_ManagePendingPaymentOrder');

  return res.recordset?.[0] || null;
}

export async function attachGatewayOrderIdIfMissing({ uuid = null, orderNumber, transactionId, paymentMethod = null }) {
  if (!pool.connected || !transactionId) return;

  await pool
    .request()
    .input('ActionType', sql.Int, 2)
    .input('UUID', sql.VarChar(36), uuid)
    .input('OrderNumber', sql.VarChar(50), orderNumber)
    .input('TransactionId', sql.VarChar(100), transactionId)
    .input('PaymentMethod', sql.VarChar(50), paymentMethod)
    .execute('dbo.EV_ManagePendingPaymentOrder');
}

export async function finalizeSuccessfulPayment({
  orderId,
  payment = null,
  gatewayPayload = null,
  paymentMethod = null,
}) {
  const txnId = payment?.id || gatewayPayload?.razorpay_payment_id || null;
  const method =
    paymentMethod ||
    (payment?.method ? String(payment.method).toUpperCase() : null);

  const dbStatus = await updateOrderStatusInDb(
    orderId,
    'TXN_SUCCESS',
    gatewayPayload || payment || {},
    { transactionId: txnId, paymentMethod: method }
  );

  // Only generate invoice & dispatch completion emails on the initial transition into Completed
  const prevStatus = String(dbStatus?.PrevOrderStatusId ?? '');
  if (prevStatus === '2') {
    return dbStatus;
  }

  // Trigger invoice generation & completion notifications asynchronously (non-blocking)
  (async () => {
    try {
      const orderMeta = await getOrderToResume({ orderNumber: orderId });
      if (!orderMeta || !orderMeta.UUID) return;

      const uReq = pool.request();
      uReq.input('UUID', sql.VarChar(36), orderMeta.UUID);
      const uRes = await uReq.execute('dbo.EV_GetUserProfile');
      const userProfile = uRes.recordset?.[0] || {};

      const customerEmail = orderMeta.CustomerEmail || userProfile.EmailAddress;
      const customerName = orderMeta.CustomerName || userProfile.FullName || 'Valued Member';
      const customerPhone = orderMeta.CustomerPhone || userProfile.PrimaryMobile || userProfile.ContactMobile || '';
      const customerAddress = [userProfile.AddressLine1, userProfile.AddressLine2].filter(Boolean).join(', ');
      const customerCity = userProfile.CityName || userProfile.City || '';
      const customerState = userProfile.StateName || userProfile.State || '';
      const customerPincode = userProfile.Pincode || '';

      const pkgRes = await pool.request().execute('dbo.EV_GetPackages');
      const matchedPkg = (pkgRes.recordset || []).find(
        (p) => Number(p.PackageId) === Number(orderMeta.PackageId)
      );

      const packageName = matchedPkg?.PackageName || orderMeta.PackageName || 'Course Package';
      const orderAmount = Number(orderMeta.TotalAmount || matchedPkg?.Price || 0);
      const formattedAmount = `₹${orderAmount.toLocaleString('en-IN')}`;
      const finalTxnId = String(txnId || orderMeta.TransactionId || orderMeta.LatestGatewayOrderId || orderId);
      const paymentDateStr = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
      const paymentMethodStr = String(method || orderMeta.PaymentMethod || 'ONLINE').toUpperCase();

      let invoiceNumber = '';
      let invoiceAttachment = null;

      try {
        const invoiceResult = await generateAndSaveInvoice({
          orderNumber: orderId,
          userUuid: orderMeta.UUID,
          customerDetails: {
            name: customerName,
            email: customerEmail,
            phone: customerPhone,
            address: customerAddress,
            city: customerCity,
            state: customerState,
            postalCode: customerPincode,
          },
          packageDetails: {
            packageId: orderMeta.PackageId,
            packageName,
            description: matchedPkg?.Description || null,
            details: matchedPkg?.DescriptionDialog || null,
            price: orderAmount,
          },
          paymentDetails: {
            paymentDate: new Date().toISOString(),
            paymentMethod: paymentMethodStr,
            transactionId: finalTxnId,
            amount: orderAmount,
          },
        });

        if (invoiceResult?.filePath) {
          invoiceNumber = invoiceResult.invoiceNumber || '';
          invoiceAttachment = {
            filename: `Invoice_${invoiceNumber}.pdf`,
            path: invoiceResult.filePath,
            contentType: 'application/pdf',
          };
        }
      } catch (invErr) {
        logger.error(`Invoice generation error for ${orderId}: ${invErr.message}`);
      }

      if (customerEmail) {
        sendEmail({
          eventId: EmailEvents.PAYMENT_SUCCESSFUL,
          to: customerEmail,
          replacements: {
            FullName: customerName,
            PackageName: packageName,
            PaidAmount: formattedAmount,
            TransactionId: finalTxnId,
            OrderId: orderId,
            PaymentDateTime: paymentDateStr,
            PaymentMethod: paymentMethodStr,
            InvoiceNumber: invoiceNumber,
          },
          attachments: invoiceAttachment ? [invoiceAttachment] : [],
        }).catch((err) => logger.error(`Payment Successful email error: ${err.message}`));

        sendEmail({
          eventId: EmailEvents.ORDER_CONFIRMATION,
          to: customerEmail,
          replacements: {
            FullName: customerName,
            OrderId: orderId,
            PackageName: packageName,
            OrderDate: new Date().toLocaleDateString('en-IN'),
            OrderAmount: formattedAmount,
            PaymentStatus: 'Paid',
          },
        }).catch((err) => logger.error(`Order Confirmation email error: ${err.message}`));

        sendEmail({
          eventId: EmailEvents.PACKAGE_ACTIVATED,
          to: customerEmail,
          replacements: {
            FullName: customerName,
            PackageName: packageName,
            ActivationDate: new Date().toLocaleDateString('en-IN'),
            OrderId: orderId,
            PackageExpiryDate: 'Lifetime Access',
          },
        }).catch((err) => logger.error(`Package Activated email error: ${err.message}`));
      }
    } catch (err) {
      logger.error(`Post-payment finalization notification error for ${orderId}: ${err.message}`);
    }
  })();

  return dbStatus;
}

/**
 * Reconciles a pending order against Razorpay and session timeout (15 min).
 * @param {object} opts
 * @param {string} opts.orderId - Internal OrderNumber (ORD-...)
 * @param {string|null} opts.rzpOrderId - Existing Razorpay order_... ID
 * @param {boolean} opts.isExpired - Whether the 15-minute checkout session window elapsed
 * @param {boolean} opts.allowFailedResult - When true (status page / verify), an explicit failed attempt marks TXN_FAILURE; keep false inside CheckoutPage active polling so user can switch payment tabs.
 */
export async function reconcileRazorpayOrder({
  orderId,
  rzpOrderId = null,
  isExpired = false,
  allowFailedResult = false,
}) {
  const razorpay = getRazorpayClientOrNull();

  if (razorpay && rzpOrderId && String(rzpOrderId).startsWith('order_')) {
    try {
      const [rzpOrder, paymentsRes] = await Promise.all([
        razorpay.orders.fetch(rzpOrderId),
        razorpay.orders.fetchPayments(rzpOrderId).catch(() => ({ items: [] })),
      ]);

      const payments = Array.isArray(paymentsRes?.items) ? paymentsRes.items : [];
      const paidPayment = payments.find(
        (p) => p.status === 'captured' || p.status === 'authorized'
      );

      if (rzpOrder.status === 'paid' || paidPayment) {
        const winningPayment = paidPayment || null;
        await finalizeSuccessfulPayment({
          orderId,
          payment: winningPayment,
          gatewayPayload: winningPayment || rzpOrder,
        });
        return { status: 'TXN_SUCCESS', rzpOrder, payment: winningPayment };
      }

      if (isExpired) {
        await updateOrderStatusInDb(orderId, 'TXN_FAILURE', {
          expired: true,
          rzpOrder,
        });
        return { status: 'TXN_FAILURE', reason: 'expired', rzpOrder };
      }

      if (allowFailedResult && payments.length > 0) {
        const sorted = [...payments].sort(
          (a, b) => (Number(b.created_at) || 0) - (Number(a.created_at) || 0)
        );
        const latestPayment = sorted[0];
        const hasInFlight = payments.some((p) => p.status === 'created');

        if (latestPayment?.status === 'failed' && !hasInFlight) {
          await updateOrderStatusInDb(orderId, 'TXN_FAILURE', latestPayment, {
            transactionId: latestPayment.id,
            paymentMethod: latestPayment.method
              ? String(latestPayment.method).toUpperCase()
              : null,
          });
          return {
            status: 'TXN_FAILURE',
            reason: latestPayment.error_description || 'Payment failed.',
            payment: latestPayment,
            rzpOrder,
          };
        }
      }

      return { status: 'PENDING', rzpOrder };
    } catch (rzpErr) {
      logger.warn(`Razorpay status fetch skipped for ${orderId} (${rzpOrderId}): ${rzpErr?.message}`);
    }
  }

  if (isExpired) {
    await updateOrderStatusInDb(orderId, 'TXN_FAILURE', { expired: true });
    return { status: 'TXN_FAILURE', reason: 'expired' };
  }

  return { status: 'PENDING' };
}

/**
 * Checks all Pending ('1') orders for a user and transitions any completed or timed-out (>15 min)
 * orders based on Razorpay status & session expiry so Pending orders never stay stuck permanently.
 */
export async function reconcilePendingOrdersForUser(uuid) {
  if (!uuid) return;
  try {
    if (!pool.connected) await pool.connect();

    const res = await pool
      .request()
      .input('ActionType', sql.Int, 3)
      .input('UUID', sql.VarChar(36), uuid)
      .execute('dbo.EV_ManagePendingPaymentOrder');

    const pendingRows = res.recordset || [];
    if (pendingRows.length === 0) return;

    await Promise.allSettled(
      pendingRows.map(async (row) => {
        const orderId = row.OrderNumber;
        const rzpOrderId =
          (row.LatestGatewayOrderId && String(row.LatestGatewayOrderId).startsWith('order_')
            ? row.LatestGatewayOrderId
            : null) ||
          (row.TransactionId && String(row.TransactionId).startsWith('order_')
            ? row.TransactionId
            : null);

        const isExpired =
          row.RemainingSeconds !== null && row.RemainingSeconds !== undefined
            ? Number(row.RemainingSeconds) <= 0
            : Number(row.OrderAgeMinutes || 0) >= SESSION_EXPIRY_MINUTES;

        if (!rzpOrderId && !isExpired) return;

        await reconcileRazorpayOrder({
          orderId,
          rzpOrderId,
          isExpired,
          allowFailedResult: false,
        });
      })
    );
  } catch (err) {
    // Non-fatal if SP hasn't been executed manually yet or gateway check times out
    logger.warn(`Pending orders reconciliation skipped for ${uuid}: ${err?.message}`);
  }
}
