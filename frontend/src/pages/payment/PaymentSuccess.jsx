import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import PaymentSuccessModal from '../../components/payment/PaymentSuccessModal';
import { clearPaymentData } from '../../redux/slices/paymentSlice';
import { useTranslation } from '../../hooks/useTranslation';

export default function PaymentSuccess() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const paymentContext = useSelector((state) => state.payment.paymentData) || {};
  
  const paymentData = {
    orderId: paymentContext.orderId || t('payment.defaultOrderId'),
    amount: paymentContext.amount || t('payment.defaultAmount'),
    packageName: paymentContext.packageName || t('payment.defaultPackageName'),
    packagePrice: paymentContext.packagePrice || t('payment.defaultPackagePrice')
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 flex items-center justify-center">
      {/* The modal is rendered via Portal, so it will overlay this background */}
      <PaymentSuccessModal 
        paymentData={paymentData} 
        onClose={() => {
            dispatch(clearPaymentData());
            navigate('/dashboard', { replace: true });
        }}
        onDashboard={() => {
            dispatch(clearPaymentData());
            navigate('/dashboard', { replace: true });
        }}
        onViewCourses={() => {
            dispatch(clearPaymentData());
            navigate('/courses', { replace: true });
        }}
      />
    </div>
  );
}
