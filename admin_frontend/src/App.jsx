import { Routes, Route, Navigate } from 'react-router-dom';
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

export default function App() {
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
        <Route path="/packages" element={<PackageManagement defaultTab="packages" />} />
        <Route path="/packages/ebooks" element={<PackageManagement defaultTab="ebooks" />} />
        <Route path="/packages/audiobooks" element={<PackageManagement defaultTab="audiobooks" />} />
        <Route path="/packages/mapping" element={<PackageManagement defaultTab="mapping" />} />
        <Route path="/packages/pricing" element={<PackageManagement defaultTab="pricing" />} />
        <Route path="/packages/access" element={<PackageManagement defaultTab="access" />} />

        {/* Orders & Invoices */}
        <Route path="/orders" element={<OrderManagement defaultTab="orders" />} />
        <Route path="/orders/all" element={<OrderManagement defaultTab="orders" />} />
        <Route path="/orders/invoices" element={<OrderManagement defaultTab="invoices" />} />
        <Route path="/orders/refunds" element={<OrderManagement defaultTab="refunds" />} />
        <Route path="/orders/history" element={<OrderManagement defaultTab="history" />} />
        <Route path="/orders/exceptions" element={<OrderManagement defaultTab="exceptions" />} />

        {/* Payments */}
        <Route path="/payments" element={<PaymentOverview defaultTab="overview" />} />
        <Route path="/payments/overview" element={<PaymentOverview defaultTab="overview" />} />
        <Route path="/payments/transactions" element={<PaymentOverview defaultTab="transactions" />} />
        <Route path="/payments/verification" element={<PaymentOverview defaultTab="verification" />} />
        <Route path="/payments/refunds" element={<PaymentOverview defaultTab="refunds" />} />
        <Route path="/payments/reconciliation" element={<PaymentOverview defaultTab="reconciliation" />} />
        <Route path="/payments/webhooks" element={<PaymentOverview defaultTab="webhooks" />} />

        {/* Commission Management */}
        <Route path="/commissions" element={<CommissionManagement defaultTab="overview" />} />
        <Route path="/commissions/overview" element={<CommissionManagement defaultTab="overview" />} />
        <Route path="/commissions/rules" element={<CommissionManagement defaultTab="rules" />} />
        <Route path="/commissions/transactions" element={<CommissionManagement defaultTab="transactions" />} />
        <Route path="/commissions/verification" element={<CommissionManagement defaultTab="verification" />} />
        <Route path="/commissions/adjustments" element={<CommissionManagement defaultTab="adjustments" />} />
        <Route path="/commissions/history" element={<CommissionManagement defaultTab="history" />} />

        {/* Wildcard redirect back to dashboard */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </GlobalLayout>
  );
}
