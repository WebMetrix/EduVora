import { Navigate, Outlet } from 'react-router-dom';
import {
  getStoredJwtToken,
  getStoredLoginDetail,
  getRoleRedirectUrl,
  buildSubPortalRedirectUrl,
  clearLoginSession,
} from '../../utils/authSession';

export default function ProtectedRoute() {
  const jwtToken = getStoredJwtToken();
  const loginDetail = getStoredLoginDetail();

  // Check JWT token & LoginDetail in sessionStorage; if null, expired, or tampered, block as unauthorized access
  if (!jwtToken || (loginDetail?.token && loginDetail.token !== jwtToken)) {
    clearLoginSession();
    return <Navigate to="/accessdenied" replace />;
  }

  // Prevent Admin (1) or Support (2) sessions from remaining inside user portal routes
  const roleId = Number(loginDetail?.user?.role);
  if (roleId === 1 || roleId === 2) {
    const portalUrl = getRoleRedirectUrl(roleId, loginDetail?.redirectUrl);
    if (portalUrl) {
      window.location.href = buildSubPortalRedirectUrl(portalUrl);
      return null;
    }
    return <Navigate to="/accessdenied" replace />;
  }

  // If authenticated with valid JWT for User role, render the child routes (Outlet)
  return <Outlet />;
}