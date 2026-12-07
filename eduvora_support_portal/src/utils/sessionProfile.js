const TOKEN_KEY = 'token';
const SESSION_ID_KEY = 'sessionid';
const LOGIN_DETAIL_KEY = 'LoginDetail';
const CACHED_PROFILE_KEY = 'cachedProfile';

function decodeBase64UrlUtf8(encoded) {
  const base64 = String(encoded || '')
    .trim()
    .replace(/-/g, '+')
    .replace(/_/g, '/');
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
  try {
    const token = sessionStorage.getItem(TOKEN_KEY);
    return isValidJwtToken(token) ? token : null;
  } catch {
    return null;
  }
}

export function clearSupportSession() {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(SESSION_ID_KEY);
    sessionStorage.removeItem(LOGIN_DETAIL_KEY);
    sessionStorage.removeItem(CACHED_PROFILE_KEY);
  } catch {}
}

function saveSerializedKey(key, value) {
  if (value === null || value === undefined || value === '') return;
  sessionStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
}

// Import session keys handed off via URL hash across portal origins and scrub the URL after saving
export function consumeIncomingPortalSession() {
  if (typeof window === 'undefined') return false;

  const hash = window.location.hash || '';
  if (!hash.startsWith('#auth=')) return false;

  const encoded = hash.slice('#auth='.length).split('&')[0];

  try {
    const payload = JSON.parse(decodeBase64UrlUtf8(encoded));
    if (!isValidJwtToken(payload?.token)) {
      clearSupportSession();
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      return false;
    }

    sessionStorage.setItem(TOKEN_KEY, payload.token);
    saveSerializedKey(
      SESSION_ID_KEY,
      payload.sessionid || payload.sessionId || payload.token.slice(-30)
    );
    saveSerializedKey(LOGIN_DETAIL_KEY, payload.LoginDetail || payload.loginDetail);
    saveSerializedKey(
      CACHED_PROFILE_KEY,
      payload.cachedProfile || payload.CachedProfile
    );

    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    return true;
  } catch {
    clearSupportSession();
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    return false;
  }
}

export function getCachedAgentProfile() {
  consumeIncomingPortalSession();

  let loginUser = null;
  let cachedProfile = null;

  try {
    const rawLogin = sessionStorage.getItem(LOGIN_DETAIL_KEY);
    if (rawLogin) {
      const parsed = JSON.parse(rawLogin);
      loginUser = parsed?.user || (parsed?.id || parsed?.email ? parsed : null);
    }
  } catch {}

  try {
    const rawProfile = sessionStorage.getItem(CACHED_PROFILE_KEY);
    if (rawProfile) {
      cachedProfile = JSON.parse(rawProfile);
    }
  } catch {}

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
  const rawRole = cachedProfile?.CurrentRankName ?? loginUser?.role ?? '';
  const roleTitle = typeof rawRole === 'number' ? '' : String(rawRole).trim();

  if (!backendId && !uiAgentId && !email) {
    return null;
  }

  return {
    agentId: backendId || uiAgentId,
    displayAgentId: uiAgentId,
    displayName,
    email,
    roleTitle,
    roleLevel: typeof loginUser?.role === 'number' ? loginUser.role : null,
  };
}

export function getMainAppLoginUrl() {
  return String(import.meta.env.VITE_LOGIN_URL || '/').trim();
}

export function logoutSupportPortal() {
  try {
    sessionStorage.clear();
  } catch {
    clearSupportSession();
  }

  if (typeof window !== 'undefined') {
    window.location.replace(getMainAppLoginUrl());
  }
}