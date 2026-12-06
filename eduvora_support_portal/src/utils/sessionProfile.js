export function getCachedAgentProfile() {
  let loginUser = null;
  let cachedProfile = null;

  try {
    const rawLogin = sessionStorage.getItem('LoginDetail');
    if (rawLogin) {
      const parsed = JSON.parse(rawLogin);
      loginUser = parsed?.user || (parsed?.id || parsed?.email ? parsed : null);
    }
  } catch {}

  try {
    const rawProfile = sessionStorage.getItem('cachedProfile');
    if (rawProfile) {
      cachedProfile = JSON.parse(rawProfile);
    }
  } catch {}

  // Block access if neither sessionStorage entry exists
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