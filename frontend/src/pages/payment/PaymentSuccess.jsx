import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { Loader2 } from 'lucide-react';
import PaymentSuccessModal from '../../components/payment/PaymentSuccessModal';
import { clearPaymentData } from '../../redux/slices/paymentSlice';
import { fetchUserProfile } from '../../redux/slices/profileSlice';
import { fetchOrderDetails } from '../../redux/slices/orderSlice';
import { formatCurrency } from '../../utils/orderHelper';
import { useTranslation } from '../../hooks/useTranslation';

export default function PaymentSuccess() {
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

  // Refresh profile and resolve real order details so Success never clashes with Pending/Failed
  useEffect(() => {
    dispatch(fetchUserProfile());

    if (!resolvedOrderId) return;
    let active = true;
    setCheckingOrder(true);

    dispatch(fetchOrderDetails(resolvedOrderId))
      .unwrap()
      .then((res) => {
        if (!active || !res?.order) return;
        const ord = res.order;
        const statusCode = (ord.statusCode || '').toLowerCase();

        if (statusCode === 'pending') {
          navigate(`/orders?pendingOrder=${encodeURIComponent(resolvedOrderId)}`, { replace: true });
          return;
        }
        if (statusCode === 'failed') {
          navigate(`/payment/failed?orderId=${encodeURIComponent(resolvedOrderId)}`, { replace: true });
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
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  const formattedTotal = orderDetails
    ? formatCurrency(orderDetails.totalAmount ?? orderDetails.TotalAmount ?? 0)
    : paymentContext.amount || cachedPayment.amount || t('payment.defaultAmount');

  const paymentData = {
    orderId: orderDetails?.orderNumber || resolvedOrderId || t('payment.defaultOrderId'),
    amount: formattedTotal,
    packageName:
      orderDetails?.packageName ||
      paymentContext.packageName ||
      cachedPayment.packageName ||
      t('payment.defaultPackageName'),
    packagePrice: orderDetails
      ? formatCurrency(orderDetails.packagePrice ?? orderDetails.totalAmount ?? 0)
      : paymentContext.packagePrice || cachedPayment.packagePrice || t('payment.defaultPackagePrice')
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 flex items-center justify-center">
      {/* The modal is rendered via Portal, so it will overlay this background */}
      <PaymentSuccessModal 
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
        onViewCourses={() => {
            sessionStorage.removeItem('eduvora_last_payment');
            dispatch(clearPaymentData());
            navigate('/courses', { replace: true });
        }}
      />
    </div>
  );
}
