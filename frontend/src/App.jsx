import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Forgot from './pages/Forgot';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import MyNetwork from './pages/MyNetwork';
import CompleteProfile from './pages/CompleteProfile';
import MyReferrals from './pages/MyReferrals';
import SuperAdmin from './pages/SuperAdmin';
import MyCourses from './pages/MyCourses';
import Orders from './pages/Orders';
import CoursePlayer from './pages/CoursePlayer';
import AccessDenied from './pages/AccessDenied';
import CourseAccessDenied from './pages/CourseAccessDenied';
import PaymentSuccess from './pages/payment/PaymentSuccess';
import PaymentFailed from './pages/payment/PaymentFailed';
import Earnings from './pages/Earnings';
import KycVerification from './pages/KycVerification';
import RankAchievements from './pages/RankAchievements';
import Payouts from './pages/Payouts';

import ProtectedRoute from './components/common/ProtectedRoute';
import GlobalLayout from './components/layout/GlobalLayout';

import HelpSupport from './pages/HelpSupport';

import LegalDocumentPage from './pages/LegalDocumentPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgotpassword" element={<Forgot />} />
      <Route path="/accessdenied" element={<AccessDenied />} />

      <Route path="/legal/:slug" element={<LegalDocumentPage />} />
      <Route path="/:slug" element={<LegalDocumentPage />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<GlobalLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/mynetwork" element={<MyNetwork />} />
          <Route path="/completeprofile" element={<CompleteProfile />} />
          <Route path="/myreferrals" element={<MyReferrals />} />
          <Route path="/courses" element={<MyCourses />} />
          <Route path="/courses/:courseId" element={<CoursePlayer />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/earnings" element={<Earnings />} />
          <Route path="/payouts" element={<Payouts />} />
          <Route path="/courseaccessdenied" element={<CourseAccessDenied />} />
          <Route path="/payment/success" element={<PaymentSuccess />} />
          <Route path="/payment/failed" element={<PaymentFailed />} />
          <Route path="/kyc" element={<KycVerification />} />
          <Route path="/ranks" element={<RankAchievements />} />
          <Route path="/HelpSupport" element={<HelpSupport />} />
        </Route>
      </Route>

      <Route path="/superadmin/*" element={
        <GlobalLayout isSuperAdmin={true}>
          <SuperAdmin />
        </GlobalLayout>
      } />
    </Routes>
  );
}

export default App;
