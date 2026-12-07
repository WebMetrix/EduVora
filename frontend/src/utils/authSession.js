import { fetchUserProfile } from '../redux/slices/profileSlice';

const TOKEN_KEY = 'token';
const SESSION_ID_KEY = 'sessionid';
const LOGIN_DETAIL_KEY = 'LoginDetail';
const CACHED_PROFILE_KEY = 'cachedProfile';

function decodeJwtPayload(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3 || parts.some((p) => !p)) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
}

export function isValidJwtToken(token) {
  if (
    typeof token !== 'string' ||
    token.trim() === '' ||
    token === 'null' ||
    token === 'undefined'
  ) {
    return false;
  }

  const payload = decodeJwtPayload(token);
  if (!payload) return false;

  if (typeof payload.exp === 'number' && Date.now() >= payload.exp * 1000) {
    return false;
  }

  return true;
}

export function getStoredJwtToken() {
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (!isValidJwtToken(token)) {
    return null;
  }
  return token;
}

export function getStoredLoginDetail() {
  try {
    const raw = sessionStorage.getItem(LOGIN_DETAIL_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function getRoleRedirectUrl(roleId, backendRedirectUrl = '') {
  const numericRole = Number(roleId);

  if (numericRole === 1) {
    return (import.meta.env.VITE_ADMIN_PORTAL_URL || backendRedirectUrl || '').trim();
  }

  if (numericRole === 2) {
    return (import.meta.env.VITE_SUPPORT_PORTAL_URL || backendRedirectUrl || '').trim();
  }

  return '';
}

export function persistLoginSession(payload) {
  const token = payload?.token;
  if (!isValidJwtToken(token)) {
    clearLoginSession();
    return false;
  }

  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(SESSION_ID_KEY, payload?.sessionId || token.slice(-30));
  sessionStorage.setItem(LOGIN_DETAIL_KEY, JSON.stringify(payload));
  return true;
}

export function clearLoginSession() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(SESSION_ID_KEY);
  sessionStorage.removeItem(LOGIN_DETAIL_KEY);
  sessionStorage.removeItem(CACHED_PROFILE_KEY);
}

export function buildSubPortalRedirectUrl(targetUrl) {
  if (!targetUrl) return '';

  const payload = {
    token: sessionStorage.getItem(TOKEN_KEY),
    sessionid: sessionStorage.getItem(SESSION_ID_KEY),
    LoginDetail: sessionStorage.getItem(LOGIN_DETAIL_KEY),
    cachedProfile: sessionStorage.getItem(CACHED_PROFILE_KEY),
  };

  try {
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    let binary = '';
    for (let i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const url = new URL(targetUrl, window.location.origin);
    url.hash = `auth=${encoded}`;
    return url.toString();
  } catch {
    return targetUrl;
  }
}

export async function handlePostLoginRedirect({ payload, dispatch, navigate }) {
  if (!isValidJwtToken(payload?.token)) {
    clearLoginSession();
    navigate('/accessdenied', { replace: true });
    return;
  }

  // Ensure cachedProfile is stored in sessionStorage before redirecting to sub-portals
  await dispatch(fetchUserProfile());

  const roleId = Number(payload?.user?.role);

  if (roleId === 1 || roleId === 2) {
    const targetUrl = getRoleRedirectUrl(roleId, payload?.redirectUrl);
    if (!targetUrl) {
      navigate('/accessdenied', { replace: true });
      return;
    }
    window.location.href = buildSubPortalRedirectUrl(targetUrl);
    return;
  }

  // RoleID 3 (User) stays on main frontend portal
  navigate('/dashboard');
}
