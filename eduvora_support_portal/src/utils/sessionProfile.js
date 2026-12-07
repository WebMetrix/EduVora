const TOKEN_KEY = 'token';
const SESSION_ID_KEY = 'sessionid';
const LOGIN_DETAIL_KEY = 'LoginDetail';
const CACHED_PROFILE_KEY = 'cachedProfile';

function decodeBase64UrlUtf8(encoded) {
  const base64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function decodeJwtPayload(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3 || parts.some((p) => !p)) return null;
    return JSON.parse(decodeBase64UrlUtf8(parts[1]));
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
  return isValidJwtToken(token) ? token : null;
}

export function clearSupportSession() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(SESSION_ID_KEY);
  sessionStorage.removeItem(LOGIN_DETAIL_KEY);
  sessionStorage.removeItem(CACHED_PROFILE_KEY);
}

function saveSerializedKey(key, value) {
  if (value === null || value === undefined || value === '') return;
  sessionStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
}

// Import session keys handed off via URL hash across portal origins and scrub the URL immediately
export function consumeIncomingPortalSession() {
  const hash = window.location.hash || '';
  if (!hash.startsWith('#auth=')) return;

  const encoded = hash.slice('#auth='.length).split('&')[0];
  window.history.replaceState(null, '', window.location.pathname + window.location.search);

  try {
    const payload = JSON.parse(decodeBase64UrlUtf8(encoded));
    if (!isValidJwtToken(payload?.token)) {
      clearSupportSession();
      return;
    }

    sessionStorage.setItem(TOKEN_KEY, payload.token);
    saveSerializedKey(SESSION_ID_KEY, payload.sessionid || payload.token.slice(-30));
    saveSerializedKey(LOGIN_DETAIL_KEY, payload.LoginDetail);
    saveSerializedKey(CACHED_PROFILE_KEY, payload.cachedProfile);
  } catch {
    clearSupportSession();
  }
}

export function getCachedAgentProfile() {
  consumeIncomingPortalSession();

  // Strictly validate JWT token; if null/invalid/expired block as unauthorized access
  const token = getStoredJwtToken();
  if (!token) {
    clearSupportSession();
    return null;
  }

  const jwtPayload = decodeJwtPayload(token);
  let loginDetail = null;
  let loginUser = null;
  let cachedProfile = null;

  try {
    const rawLogin = sessionStorage.getItem(LOGIN_DETAIL_KEY);
    if (rawLogin) {
      loginDetail = JSON.parse(rawLogin);
      loginUser = loginDetail?.user || (loginDetail?.id || loginDetail?.email ? loginDetail : null);
    }
  } catch {}

  try {
    const rawProfile = sessionStorage.getItem(CACHED_PROFILE_KEY);
    if (rawProfile) {
      cachedProfile = JSON.parse(rawProfile);
    }
  } catch {}

  if (loginDetail?.token && loginDetail.token !== token) {
    clearSupportSession();
    return null;
  }

  // Enforce Support role (RoleID = 2)
  const roleId = Number(loginUser?.role ?? jwtPayload?.role);
  if (roleId !== 2) {
    return null;
  }

  // Block access if neither sessionStorage profile entry exists
  if (!loginUser && !cachedProfile) {
    return null;
  }

  const backendId = String(loginUser?.id || '').trim();
  const uiAgentId = String(cachedProfile?.UserID || backendId || '').trim();
  const displayName = String(
    loginUser?.name ||
      cachedProfile?.FullName ||
      loginUser?.username ||
      cachedProfile?.Username ||
      ''
  ).trim();
  const email = String(
    loginUser?.email || cachedProfile?.EmailAddress || ''
  ).trim();
  const roleTitle = String(cachedProfile?.CurrentRankName || '').trim();

  // Block access if session objects exist but carry no usable identity
  if (!backendId && !uiAgentId && !email) {
    return null;
  }

  return {
    agentId: backendId || uiAgentId, // Sent to backend APIs (UUID)
    displayAgentId: uiAgentId,       // Shown in UI (USR-2E1B3164)
    displayName,
    email,
    roleTitle,
  };
}