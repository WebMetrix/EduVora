import { useState, useEffect, useCallback } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ShieldAlert, LogIn } from 'lucide-react';
import { getAuthorizedAdminSession } from './utils/adminSession';
import GlobalLayout from './components/layout/GlobalLayout';
import Dashboard from './pages/Dashboard';
import AddUser from './pages/AddUser';
import EditUser from './pages/EditUser';
import ViewUsers from './pages/ViewUsers';
import KycVerification from './pages/KycVerification';
import ReferralOverview from './pages/network/ReferralOverview';
import GenealogyTree from './pages/network/GenealogyTree';
import ReferralDetails from './pages/network/ReferralDetails';
import ReferralAnalytics from './pages/network/ReferralAnalytics';
import ReferralExceptions from './pages/network/ReferralExceptions';
import ReferralAuditHistory from './pages/network/ReferralAuditHistory';
import OrderManagement from './pages/orders/OrderManagement';
import PaymentOverview from './pages/payments/PaymentOverview';
import CommissionManagement from './pages/commissions/CommissionManagement';
import PackageManagement from './pages/packages/PackageManagement';
import WalletOverview from './pages/wallet/WalletOverview';
import ContentOverview from './pages/content/ContentOverview';
import RankOverview from './pages/ranks/RankOverview';
import ReportsOverview from './pages/reports/ReportsOverview';
import SettingsOverview from './pages/settings/SettingsOverview';

export default function App() {
  const [adminSession, setAdminSession] = useState(() => getAuthorizedAdminSession());

  const recheckSession = useCallback(() => {
    setAdminSession(getAuthorizedAdminSession());
  }, []);

  useEffect(() => {
    window.addEventListener('eduvora:unauthorized', recheckSession);
    return () => window.removeEventListener('eduvora:unauthorized', recheckSession);
  }, [recheckSession]);

  if (!adminSession) {
    const loginUrl = (import.meta.env.VITE_LOGIN_URL || '/').trim();
    return (
      <div className="min-h-screen bg-[#F8F7FC] flex flex-col items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#ECEAF6] shadow-sm p-6 sm:p-8 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 flex items-center justify-center mb-4">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 mb-2">Unauthorized Access</h1>
          <p className="text-sm text-slate-600 mb-6">
            Your session is missing, expired, or does not have Admin access permissions. Please sign in through the main EduVora portal.
          </p>
          <button
            type="button"
            onClick={() => { window.location.href = loginUrl; }}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <GlobalLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        
        {/* User Management */}
        <Route path="/users" element={<ViewUsers />} />
        <Route path="/users/view" element={<ViewUsers />} />
        <Route path="/user-management/view-users" element={<ViewUsers />} />
        <Route path="/users/add" element={<AddUser />} />
        <Route path="/user-management/add-user" element={<AddUser />} />
        <Route path="/users/edit" element={<EditUser />} />
        <Route path="/users/edit/:id" element={<EditUser />} />
        <Route path="/user-management/edit-user" element={<EditUser />} />
        <Route path="/users/kyc" element={<KycVerification />} />
        <Route path="/users/kyc-verification" element={<KycVerification />} />
        <Route path="/user-management/kyc-verification" element={<KycVerification />} />

        {/* Network & Referrals */}
        <Route path="/network" element={<Navigate to="/network/referral-overview" replace />} />
        <Route path="/network/referral-overview" element={<ReferralOverview />} />
        <Route path="/network/genealogy-tree" element={<GenealogyTree />} />
        <Route path="/network/genealogy" element={<GenealogyTree />} />
        <Route path="/network/referral-details" element={<ReferralDetails />} />
        <Route path="/network/referral-analytics" element={<ReferralAnalytics />} />
        <Route path="/network/referral-exceptions" element={<ReferralExceptions />} />
        <Route path="/network/referral-audit-history" element={<ReferralAuditHistory />} />

        {/* Aliases for referrals */}
        <Route path="/referrals" element={<Navigate to="/network/referral-overview" replace />} />
        <Route path="/referrals/overview" element={<ReferralOverview />} />
        <Route path="/referrals/tree" element={<GenealogyTree />} />
        <Route path="/referrals/details" element={<ReferralDetails />} />
        <Route path="/referrals/analytics" element={<ReferralAnalytics />} />

        {/* Package & Product Management */}
        <Route path="/packages" element={<PackageManagement key="pkg-packages" defaultTab="packages" />} />
        <Route path="/packages/ebooks" element={<PackageManagement key="pkg-ebooks" defaultTab="ebooks" />} />
        <Route path="/packages/audiobooks" element={<PackageManagement key="pkg-audiobooks" defaultTab="audiobooks" />} />
        <Route path="/packages/mapping" element={<PackageManagement key="pkg-mapping" defaultTab="mapping" />} />
        <Route path="/packages/pricing" element={<PackageManagement key="pkg-pricing" defaultTab="pricing" />} />
        <Route path="/packages/access" element={<PackageManagement key="pkg-access" defaultTab="access" />} />

        {/* Orders & Invoices */}
        <Route path="/orders" element={<OrderManagement key="ord-orders" defaultTab="orders" />} />
        <Route path="/orders/all" element={<OrderManagement key="ord-orders" defaultTab="orders" />} />
        <Route path="/orders/invoices" element={<OrderManagement key="ord-invoices" defaultTab="invoices" />} />
        <Route path="/orders/refunds" element={<OrderManagement key="ord-refunds" defaultTab="refunds" />} />
        <Route path="/orders/history" element={<OrderManagement key="ord-history" defaultTab="history" />} />
        <Route path="/orders/exceptions" element={<OrderManagement key="ord-exceptions" defaultTab="exceptions" />} />

        {/* Payments */}
        <Route path="/payments" element={<PaymentOverview key="pay-overview" defaultTab="overview" />} />
        <Route path="/payments/overview" element={<PaymentOverview key="pay-overview" defaultTab="overview" />} />
        <Route path="/payments/transactions" element={<PaymentOverview key="pay-transactions" defaultTab="transactions" />} />
        <Route path="/payments/verification" element={<PaymentOverview key="pay-verification" defaultTab="verification" />} />
        <Route path="/payments/refunds" element={<PaymentOverview key="pay-refunds" defaultTab="refunds" />} />
        <Route path="/payments/reconciliation" element={<PaymentOverview key="pay-reconciliation" defaultTab="reconciliation" />} />
        <Route path="/payments/webhooks" element={<PaymentOverview key="pay-webhooks" defaultTab="webhooks" />} />

        {/* Commission Management */}
        <Route path="/commissions" element={<CommissionManagement key="com-overview" defaultTab="overview" />} />
        <Route path="/commissions/overview" element={<CommissionManagement key="com-overview" defaultTab="overview" />} />
        <Route path="/commissions/rules" element={<CommissionManagement key="com-rules" defaultTab="rules" />} />
        <Route path="/commissions/transactions" element={<CommissionManagement key="com-transactions" defaultTab="transactions" />} />
        <Route path="/commissions/verification" element={<CommissionManagement key="com-verification" defaultTab="verification" />} />
        <Route path="/commissions/adjustments" element={<CommissionManagement key="com-adjustments" defaultTab="adjustments" />} />
        <Route path="/commissions/history" element={<CommissionManagement key="com-history" defaultTab="history" />} />

        {/* Wallet Management */}
        <Route path="/wallet" element={<WalletOverview key="wal-overview" defaultTab="overview" />} />
        <Route path="/wallet/overview" element={<WalletOverview key="wal-overview" defaultTab="overview" />} />
        <Route path="/wallet/users" element={<WalletOverview key="wal-users" defaultTab="users" />} />
        <Route path="/wallet/transactions" element={<WalletOverview key="wal-transactions" defaultTab="transactions" />} />
        <Route path="/wallet/adjustments" element={<WalletOverview key="wal-adjustments" defaultTab="adjustments" />} />
        <Route path="/wallet/reconciliation" element={<WalletOverview key="wal-reconciliation" defaultTab="reconciliation" />} />
        <Route path="/wallet/history" element={<WalletOverview key="wal-history" defaultTab="history" />} />

        {/* Content & Legal */}
        <Route path="/content" element={<ContentOverview key="cnt-overview" defaultTab="overview" />} />
        <Route path="/content/overview" element={<ContentOverview key="cnt-overview" defaultTab="overview" />} />
        {/* <Route path="/content/website" element={<ContentOverview key="cnt-website" defaultTab="website" />} /> */}
        <Route path="/content/legal" element={<ContentOverview key="cnt-legal" defaultTab="legal" />} />
        <Route path="/content/faq" element={<ContentOverview key="cnt-faq" defaultTab="faq" />} />

        {/* Rank & Achievements */}
        <Route path="/ranks" element={<RankOverview key="rnk-overview" defaultTab="overview" />} />
        <Route path="/ranks/overview" element={<RankOverview key="rnk-overview" defaultTab="overview" />} />
        <Route path="/ranks/management" element={<RankOverview key="rnk-management" defaultTab="management" />} />
        <Route path="/ranks/achievements" element={<RankOverview key="rnk-achievements" defaultTab="achievements" />} />
        <Route path="/ranks/rank-rules" element={<RankOverview key="rnk-rank-rules" defaultTab="rank-rules" />} />
        <Route path="/ranks/achievement-rules" element={<RankOverview key="rnk-achievement-rules" defaultTab="achievement-rules" />} />

        {/* Reports & Analytics */}
        <Route path="/reports" element={<ReportsOverview key="rep-overview" defaultTab="overview" />} />
        <Route path="/reports/overview" element={<ReportsOverview key="rep-overview" defaultTab="overview" />} />
        <Route path="/reports/users" element={<ReportsOverview key="rep-users" defaultTab="users" />} />
        <Route path="/reports/sales" element={<ReportsOverview key="rep-sales" defaultTab="sales" />} />
        <Route path="/reports/network" element={<ReportsOverview key="rep-network" defaultTab="network" />} />
        <Route path="/reports/commissions" element={<ReportsOverview key="rep-commissions" defaultTab="commissions" />} />
        <Route path="/reports/wallet" element={<ReportsOverview key="rep-wallet" defaultTab="wallet" />} />
        <Route path="/reports/payments" element={<ReportsOverview key="rep-payments" defaultTab="payments" />} />
        <Route path="/reports/kyc" element={<ReportsOverview key="rep-kyc" defaultTab="kyc" />} />
        <Route path="/reports/ranks" element={<ReportsOverview key="rep-ranks" defaultTab="ranks" />} />
        <Route path="/reports/products" element={<ReportsOverview key="rep-products" defaultTab="products" />} />
        <Route path="/reports/custom" element={<ReportsOverview key="rep-custom" defaultTab="custom" />} />
        <Route path="/reports/future" element={<ReportsOverview key="rep-future" defaultTab="future" />} />
        <Route path="/reports/exports" element={<ReportsOverview key="rep-exports" defaultTab="exports" />} />

        {/* System Settings */}
        <Route path="/settings" element={<SettingsOverview key="set-general" defaultTab="general" />} />
        <Route path="/settings/general" element={<SettingsOverview key="set-general" defaultTab="general" />} />
        <Route path="/settings/branding" element={<SettingsOverview key="set-branding" defaultTab="branding" />} />
        <Route path="/settings/auth" element={<SettingsOverview key="set-auth" defaultTab="auth" />} />
        <Route path="/settings/network" element={<SettingsOverview key="set-network" defaultTab="network" />} />
        <Route path="/settings/financial" element={<SettingsOverview key="set-financial" defaultTab="financial" />} />
        <Route path="/settings/payments" element={<SettingsOverview key="set-payments" defaultTab="payments" />} />
        <Route path="/settings/notifications" element={<SettingsOverview key="set-notifications" defaultTab="notifications" />} />
        <Route path="/settings/security" element={<SettingsOverview key="set-security" defaultTab="security" />} />
        <Route path="/settings/master-data" element={<SettingsOverview key="set-master-data" defaultTab="master-data" />} />
        <Route path="/settings/maintenance" element={<SettingsOverview key="set-maintenance" defaultTab="maintenance" />} />
        <Route path="/settings/history" element={<SettingsOverview key="set-history" defaultTab="history" />} />

        {/* Wildcard redirect back to dashboard */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </GlobalLayout>
  );
}
