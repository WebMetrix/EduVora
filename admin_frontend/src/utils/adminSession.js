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

export function getStoredAdminJwtToken() {
  const token = sessionStorage.getItem(TOKEN_KEY);
  return isValidJwtToken(token) ? token : null;
}

export function clearAdminSession() {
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
export function consumeIncomingAdminSession() {
  const hash = window.location.hash || '';
  if (!hash.startsWith('#auth=')) return;

  const encoded = hash.slice('#auth='.length).split('&')[0];
  window.history.replaceState(null, '', window.location.pathname + window.location.search);

  try {
    const payload = JSON.parse(decodeBase64UrlUtf8(encoded));
    if (!isValidJwtToken(payload?.token)) {
      clearAdminSession();
      return;
    }

    sessionStorage.setItem(TOKEN_KEY, payload.token);
    saveSerializedKey(SESSION_ID_KEY, payload.sessionid || payload.token.slice(-30));
    saveSerializedKey(LOGIN_DETAIL_KEY, payload.LoginDetail);
    saveSerializedKey(CACHED_PROFILE_KEY, payload.cachedProfile);
  } catch {
    clearAdminSession();
  }
}

export function getAuthorizedAdminSession() {
  consumeIncomingAdminSession();

  const token = getStoredAdminJwtToken();
  if (!token) {
    clearAdminSession();
    return null;
  }

  const jwtPayload = decodeJwtPayload(token);
  let loginDetail = null;
  let cachedProfile = null;

  try {
    const rawLogin = sessionStorage.getItem(LOGIN_DETAIL_KEY);
    if (rawLogin) loginDetail = JSON.parse(rawLogin);
  } catch { }

  try {
    const rawProfile = sessionStorage.getItem(CACHED_PROFILE_KEY);
    if (rawProfile) cachedProfile = JSON.parse(rawProfile);
  } catch { }

  if (loginDetail?.token && loginDetail.token !== token) {
    clearAdminSession();
    return null;
  }

  // Enforce Admin role (RoleID = 1)
  const roleId = Number(loginDetail?.user?.role ?? jwtPayload?.role);
  if (roleId !== 1) {
    return null;
  }

  return { token, loginDetail, cachedProfile };
}

export function getAdminUserFromSession() {
  const session = getAuthorizedAdminSession();
  if (!session) return null;

  const { token, loginDetail, cachedProfile } = session;
  const loginUser = loginDetail?.user || null;

  const name = String(
    cachedProfile?.FullName ||
    loginUser?.name ||
    cachedProfile?.Username ||
    loginUser?.username ||
    'Admin User'
  ).trim();
  const email = String(
    cachedProfile?.EmailAddress || loginUser?.email || ''
  ).trim();
  const userId = String(
    cachedProfile?.UserID || loginUser?.id || ''
  ).trim();
  const roleTitle = String(
    cachedProfile?.CurrentRankName || 'Administrator'
  ).trim();
  const avatarPath = String(cachedProfile?.ProfilePicturePath || '').trim();

  return {
    name,
    email,
    userId,
    role: roleTitle,
    avatarPath,
    token,
    loginDetail,
    cachedProfile,
  };
}

export function getAdminAvatarUrl(picturePath, displayName = 'Admin User') {
  const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    displayName || 'Admin User'
  )}&background=4f46e5&color=fff`;

  if (!picturePath || typeof picturePath !== 'string' || !picturePath.trim()) {
    return fallback;
  }

  const baseUrl = String(import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
  if (!baseUrl) return fallback;

  const normalizedPath = picturePath.replace(/\\/g, '/');
  const folderStartIndex = normalizedPath.toLowerCase().indexOf('userdata');
  const relativePath =
    folderStartIndex !== -1
      ? normalizedPath.substring(folderStartIndex)
      : normalizedPath.replace(/^\/+/, '');

  return `${baseUrl}/${relativePath}`;
}
