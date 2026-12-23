import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Loader2 } from 'lucide-react';
import PaymentFailedModal from '../../components/payment/PaymentFailedModal';
import { clearPaymentData, resumePaymentOrder } from '../../redux/slices/paymentSlice';
import { fetchOrderDetails } from '../../redux/slices/orderSlice';
import { formatCurrency } from '../../utils/orderHelper';
import { useTranslation } from '../../hooks/useTranslation';

export default function PaymentFailed() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const paymentContext = useSelector((state) => state.payment.paymentData) || {};
  const [orderDetails, setOrderDetails] = useState(null);
  const [checkingOrder, setCheckingOrder] = useState(false);

  const cachedPayment = (() => {
    try {
      const raw = sessionStorage.getItem('eduvora_last_payment');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();

  const queryOrderId = searchParams.get('orderId');
  const resolvedOrderId = queryOrderId || paymentContext.orderId || cachedPayment.orderId || '';

  useEffect(() => {
    if (!resolvedOrderId) return;
    let active = true;
    setCheckingOrder(true);

    dispatch(fetchOrderDetails(resolvedOrderId))
      .unwrap()
      .then((res) => {
        if (!active || !res?.order) return;
        const ord = res.order;
        const statusCode = (ord.statusCode || '').toLowerCase();

        if (statusCode === 'completed') {
          navigate(`/payment/success?orderId=${encodeURIComponent(resolvedOrderId)}`, { replace: true });
          return;
        }
        if (statusCode === 'pending') {
          navigate(`/orders?pendingOrder=${encodeURIComponent(resolvedOrderId)}`, { replace: true });
          return;
        }
        setOrderDetails(ord);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setCheckingOrder(false);
      });

    return () => {
      active = false;
    };
  }, [dispatch, resolvedOrderId, navigate]);

  if (checkingOrder && !orderDetails) {
    return (
      <div className="w-full min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-rose-600" />
      </div>
    );
  }

  const orderNumber = orderDetails?.orderNumber || resolvedOrderId || t('payment.defaultOrderId');

  const paymentData = {
    orderId: orderNumber,
    amount: orderDetails
      ? formatCurrency(orderDetails.totalAmount ?? orderDetails.TotalAmount ?? 0)
      : paymentContext.amount || cachedPayment.amount,
    packageName:
      orderDetails?.packageName ||
      paymentContext.packageName ||
      cachedPayment.packageName
  };

  const handleRetry = async () => {
    if (orderDetails?.orderNumber || resolvedOrderId) {
      try {
        const targetOrd = orderDetails?.orderNumber || resolvedOrderId;
        const result = await dispatch(resumePaymentOrder(targetOrd)).unwrap();
        if (result?.alreadyCompleted && result?.redirectUrl) {
          window.location.href = result.redirectUrl;
          return;
        }
        if (result?.checkoutUrl) {
          window.location.href = result.checkoutUrl;
          return;
        }
      } catch {
        // Fallback to orders page if resume fails
      }
      dispatch(clearPaymentData());
      navigate('/orders', { replace: true });
      return;
    }

    dispatch(clearPaymentData());
    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 flex items-center justify-center">
      {/* The modal is rendered via Portal, so it will overlay this background */}
      <PaymentFailedModal 
        paymentData={paymentData} 
        onClose={() => {
            sessionStorage.removeItem('eduvora_last_payment');
            dispatch(clearPaymentData());
            navigate('/dashboard', { replace: true });
        }}
        onDashboard={() => {
            sessionStorage.removeItem('eduvora_last_payment');
            dispatch(clearPaymentData());
            navigate('/dashboard', { replace: true });
        }}
        onRetry={handleRetry}
      />
    </div>
  );
}
