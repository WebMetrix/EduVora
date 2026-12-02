export function getCachedAgentProfile() {
  let loginUser = null;
  let cachedProfile = null;

  try {
    const rawLogin = sessionStorage.getItem('LoginDetail');
    if (rawLogin) {
      loginUser = JSON.parse(rawLogin)?.user || null;
    }
  } catch {}

  try {
    const rawProfile = sessionStorage.getItem('cachedProfile');
    if (rawProfile) {
      cachedProfile = JSON.parse(rawProfile);
    }
  } catch {}

  const backendId = String(
    loginUser?.id || import.meta.env.VITE_DEFAULT_AGENT_ID || ''
  ).trim();

  const uiAgentId = String(
    cachedProfile?.UserID || backendId || ''
  ).trim();

  return {
    agentId: backendId,           // Sent to backend APIs (UUID)
    displayAgentId: uiAgentId,    // Shown in UI (USR-2E1B3164)
    displayName: String(
      loginUser?.name ||
        cachedProfile?.FullName ||
        loginUser?.username ||
        cachedProfile?.Username ||
        ''
    ).trim(),
    email: String(loginUser?.email || cachedProfile?.EmailAddress || '').trim(),
    roleTitle: String(cachedProfile?.CurrentRankName || '').trim(),
  };
}