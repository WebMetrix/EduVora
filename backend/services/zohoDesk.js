let cachedToken = null;
let tokenExpiresAt = 0;

/**
 * Fetches a valid Zoho OAuth access token, refreshing it automatically
 * 2 minutes before expiry.
 */
async function getAccessToken() {
  if (cachedToken && Date.now() < tokenExpiresAt) {
    return cachedToken;
  }

  const params = new URLSearchParams({
    refresh_token: process.env.ZOHO_REFRESH_TOKEN,
    client_id: process.env.ZOHO_CLIENT_ID,
    client_secret: process.env.ZOHO_CLIENT_SECRET,
    grant_type: 'refresh_token',
  });

  const res = await fetch(`${process.env.ZOHO_ACCOUNTS_URL}/oauth/v2/token`, {
    method: 'POST',
    body: params,
  });

  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(`Zoho token refresh failed: ${JSON.stringify(data)}`);
  }

  cachedToken = data.access_token;
  // Refresh 2 minutes before actual expiry (default expires_in is 3600s)
  tokenExpiresAt = Date.now() + (data.expires_in - 120) * 1000;
  return cachedToken;
}

/**
 * Sends an authenticated JSON request to Zoho Desk API v1.
 * Automatically handles 204 No Content (returned when Zoho search finds 0 matches).
 */
export async function zohoRequest(path, options = {}) {
  const token = await getAccessToken();

  const headers = {
    Authorization: `Zoho-oauthtoken ${token}`,
    orgId: process.env.ZOHO_ORG_ID,
    ...(options.body && !(options.body instanceof FormData)
      ? { 'Content-Type': 'application/json' }
      : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${process.env.ZOHO_DESK_API_URL}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return null;
  }

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    throw new Error(
      data?.message || data?.errorCode || `Zoho Desk API error (${res.status})`
    );
  }

  return data;
}