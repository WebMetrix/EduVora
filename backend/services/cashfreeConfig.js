import pool, { sql } from '../config/db.js';
import logger from '../utils/logger.js';

let cachedConfig = null;
let cacheExpiresAt = 0;
const CACHE_TTL_MS = 60_000;

export async function getCashfreeConfig(forceRefresh = false) {
  if (!forceRefresh && cachedConfig && Date.now() < cacheExpiresAt) {
    return cachedConfig;
  }

  const environment = process.env.CASHFREE_ENV?.toLowerCase() === 'production' ? 'production' : 'sandbox';
  const baseUrl = process.env.CASHFREE_BASE_URL?.replace(/\/+$/, '');

  if (!baseUrl) {
    logger.error('CASHFREE_BASE_URL is not defined in .env');
  }

  if (!pool.connected) {
    await pool.connect();
  }

  const result = await pool
    .request()
    .input('GatewayName', sql.VarChar(50), 'CASHFREE')
    .input('Environment', sql.VarChar(20), environment)
    .execute('dbo.EV_GetPaymentGatewayConfig');

  const row = result.recordset[0];
  if (!row) {
    logger.error(`Active Cashfree (${environment}) configuration not found in database.`);
  }

  cachedConfig = {
    environment,
    baseUrl,
    appId: row.AppId,
    secretKey: row.SecretKey,
    webhookSecret: row.WebhookSecret || row.SecretKey,
    apiVersion: row.ApiVersion || '2026-01-01',
  };
  cacheExpiresAt = Date.now() + CACHE_TTL_MS;

  return cachedConfig;
}

export async function cashfreeRequest(endpoint, { method = 'GET', body } = {}) {
  const cfg = await getCashfreeConfig();
  const res = await fetch(`${cfg.baseUrl}${endpoint}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'x-client-id': cfg.appId,
      'x-client-secret': cfg.secretKey,
      'x-api-version': cfg.apiVersion,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  if (!res.ok) {
    logger.error(data.message || `Cashfree API error (${res.status})`);
  }
  return data;
}