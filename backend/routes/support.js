import express from 'express';
import { zohoRequest } from '../services/zohoDesk.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import logger from '../utils/logger.js';
import pool, { sql } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

const FAQS_FILE_PATH = path.join(__dirname, '../App_Data/faqs.json');
const SETTINGS_META_PATH = path.join(__dirname, '../App_Data/Settings.json');

let cachedZohoFromAddress = null;

async function getValidZohoFromAddress(departmentId) {
  const envEmail = String(process.env.ZOHO_SUPPORT_EMAIL || '').trim().toLowerCase();

  try {
    const dept = departmentId || process.env.ZOHO_DEPARTMENT_ID || 'allDepartment';
    const res = await zohoRequest(
      `/mailReplyAddress?departmentId=${encodeURIComponent(dept)}&isActive=true`
    );
    const list = res?.data || [];

    const getAddr = (item) =>
      String(item?.address || item?.replyAddress || '').trim();

    // 1. Prefer ZOHO_SUPPORT_EMAIL if it matches an active Zoho From address
    const exactMatch = list.find((a) => getAddr(a).toLowerCase() === envEmail);
    if (exactMatch) {
      const addr = getAddr(exactMatch);
      cachedZohoFromAddress = addr;
      return addr;
    }

    // 2. Otherwise use Zoho's default active From address for the department
    const fallback = list.find((a) => a.isDefault) || list[0];
    if (fallback) {
      const addr = getAddr(fallback);
      cachedZohoFromAddress = addr;
      return addr;
    }
  } catch (err) {
    logger.error(`Failed to fetch Zoho mailReplyAddress: ${err?.message || err}`);
  }

  return cachedZohoFromAddress || String(process.env.ZOHO_SUPPORT_EMAIL || '').trim();
}

// ============================================================================
// TICKETS
// ============================================================================

// 1. GET /support/tickets?email=user@example.com
router.get('/tickets', async (req, res) => {
  try {
    const email = req.user?.email || req.query.email || process.env.ZOHO_FALLBACK_EMAIL;
    if (!email) {
      return res.status(400).json({ error: 'Email is required to fetch tickets.' });
    }

    const data = await zohoRequest(
      `/tickets/search?email=${encodeURIComponent(email)}&limit=25&sortBy=-modifiedTime`
    );

    res.json({ tickets: data?.data || [] });
  } catch (err) {
    logger.error(`Zoho get tickets error: ${err?.message || err}`);
    res.status(500).json({ error: err.message });
  }
});

// 2. POST /support/tickets
router.post('/tickets', async (req, res) => {
  try {
    const { subject, description, category, priority } = req.body;
    const email = String(
      req.user?.email || req.body?.email || process.env.SUPPORT_FALLBACK_EMAIL || ''
    ).trim();
    const name = String(
      req.user?.name || req.body?.name || process.env.SUPPORT_FALLBACK_NAME || ''
    ).trim();

    if (!subject?.trim() || !description?.trim()) {
      return res.status(400).json({ error: 'Subject and description are required.' });
    }

    const contactSearch = await zohoRequest(
      `/contacts/search?email=${encodeURIComponent(email)}`
    );
    const contactId = contactSearch?.data?.[0]?.id;

    const safeCategory = (category || 'General').replace(/\s*&\s*/g, ' and ').trim();

    const payload = {
      departmentId: process.env.ZOHO_DEPARTMENT_ID,
      subject: subject.trim(),
      description: description.trim(),
      email,
      category: safeCategory,
      priority,
      channel: 'Web',
      ...(contactId
        ? { contactId: String(contactId) }
        : { contact: { email, lastName: name } }),
    };

    const created = await zohoRequest('/tickets', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    if (created?.id && !created.email) {
      const patched = await zohoRequest(`/tickets/${created.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ email }),
      });
      created.email = patched?.email || email;
    }

    res.status(201).json(created);
  } catch (err) {
    logger.error(`Create ticket error: ${err?.message || err}`);
    res.status(500).json({ error: err.message });
  }
});

// 3. PATCH /support/tickets/:ticketId (Update status, priority, category, assignee)
router.patch('/tickets/:ticketId', async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { status, priority, category, assigneeId } = req.body || {};

    const payload = {};
    if (status) payload.status = String(status).trim();
    if (priority) payload.priority = String(priority).trim();
    if (category) {
      payload.category = String(category).replace(/\s*&\s*/g, ' and ').trim();
    }

    // Zoho Desk requires a numeric int64 assigneeId (skip EduVora UUIDs unless mapped)
    if (assigneeId) {
      const candidate = /^\d+$/.test(String(assigneeId).trim())
        ? String(assigneeId).trim()
        : String(process.env.ZOHO_DEFAULT_AGENT_ID || '').trim();
      if (/^\d+$/.test(candidate)) {
        payload.assigneeId = candidate;
      }
    }

    if (Object.keys(payload).length === 0) {
      return res.json({ skipped: true });
    }

    const updated = await zohoRequest(`/tickets/${ticketId}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });

    res.json(updated);
  } catch (err) {
    logger.error(`Zoho update ticket error: ${err?.message || err}`);
    res.status(500).json({ error: err?.message || 'Failed to update ticket.' });
  }
});

// 4. GET /support/tickets/:ticketId/conversations
router.get('/tickets/:ticketId/conversations', async (req, res) => {
  try {
    const { ticketId } = req.params;
    const data = await zohoRequest(
      `/tickets/${ticketId}/conversations?limit=100`
    );
    const items = data?.data || [];

    // Hydrate full HTML content for email threads (conversations list only returns truncated summary)
    const hydrated = await Promise.all(
      items.map(async (item) => {
        if (String(item?.type || '').toLowerCase() !== 'thread' || !item.id) {
          return item;
        }
        try {
          const thread = await zohoRequest(
            `/tickets/${ticketId}/threads/${item.id}`
          );
          return {
            ...item,
            content: thread?.content || item.content || item.summary || '',
            contentType: thread?.contentType || item.contentType || 'plainText',
          };
        } catch (threadErr) {
          logger.error(
            `Failed to hydrate thread ${item.id}: ${threadErr?.message || threadErr}`
          );
          return item;
        }
      })
    );

    res.json({ messages: hydrated });
  } catch (err) {
    logger.error(`Zoho get conversations error: ${err?.message || err}`);
    res.status(500).json({ error: err.message });
  }
});

// 5. POST /support/tickets/:ticketId/reply (Customer reply)
router.post('/tickets/:ticketId/reply', async (req, res) => {
  try {
    const { content } = req.body;
    if (!content?.trim()) {
      return res.status(400).json({ error: 'Reply content is required.' });
    }

    const ticket = await zohoRequest(
      `/tickets/${req.params.ticketId}?include=contacts`
    );
    const contactId = ticket?.contactId;
    const customerEmail = ticket?.contact?.email || ticket?.email;

    if (!contactId || !customerEmail) {
      return res
        .status(400)
        .json({ error: 'Could not resolve the ticket contactId or email.' });
    }

    const supportEmail = await getValidZohoFromAddress(ticket?.departmentId);
    if (!supportEmail) {
      return res
        .status(500)
        .json({ error: 'No active From address is configured in Zoho Desk.' });
    }

    const reply = await zohoRequest(
      `/tickets/${req.params.ticketId}/sendReply`,
      {
        method: 'POST',
        headers: {
          impersonatedUserId: String(contactId),
        },
        body: JSON.stringify({
          channel: 'EMAIL',
          fromEmailAddress: customerEmail,
          to: supportEmail,
          content: content.trim(),
          contentType: 'plainText',
        }),
      }
    );

    res.status(201).json(reply);
  } catch (err) {
    logger.error(`Zoho customer reply error: ${err?.message || err}`);
    res.status(500).json({ error: err.message });
  }
});

// 6. POST /support/tickets/:ticketId/agent-reply (Agent public reply or internal note)
router.post('/tickets/:ticketId/agent-reply', async (req, res) => {
  try {
    const { ticketId } = req.params;
    const {
      content,
      isInternal = false,
      to,
      toEmail,
      customerEmail,
    } = req.body || {};

    const trimmedContent = String(content || '').trim();
    if (!trimmedContent) {
      return res.status(400).json({ error: 'Reply content is required.' });
    }

    // Internal Note -> Zoho Desk private comment
    if (isInternal) {
      const comment = await zohoRequest(`/tickets/${ticketId}/comments`, {
        method: 'POST',
        body: JSON.stringify({
          content: trimmedContent,
          contentType: 'plainText',
          isPublic: false,
        }),
      });
      return res.status(201).json(comment);
    }

    // Public Reply -> resolve ticket department, valid From address, and customer email
    const ticket = await zohoRequest(`/tickets/${ticketId}?include=contacts`);
    const recipientEmail = String(
      to || toEmail || customerEmail || ticket?.contact?.email || ticket?.email || ''
    ).trim();

    if (!recipientEmail) {
      return res
        .status(400)
        .json({ error: 'Could not resolve recipient email for this ticket.' });
    }

    const fromEmailAddress = await getValidZohoFromAddress(ticket?.departmentId);
    if (!fromEmailAddress) {
      return res
        .status(500)
        .json({ error: 'No active From address is configured in Zoho Desk.' });
    }

    if (fromEmailAddress.toLowerCase() === recipientEmail.toLowerCase()) {
      return res.status(400).json({
        error: 'Recipient email cannot be the same as the support From address.',
      });
    }

    const isHtml = /<[a-z][\s\S]*>/i.test(trimmedContent);

    const reply = await zohoRequest(`/tickets/${ticketId}/sendReply`, {
      method: 'POST',
      body: JSON.stringify({
        channel: 'EMAIL',
        fromEmailAddress,
        to: recipientEmail,
        content: trimmedContent,
        contentType: isHtml ? 'html' : 'plainText',
      }),
    });

    res.status(201).json(reply);
  } catch (err) {
    logger.error(`Zoho agent reply error: ${err?.message || err}`);
    res.status(500).json({ error: err?.message || 'Failed to send agent reply.' });
  }
});

// ============================================================================
// FAQS & CATEGORIES
// ============================================================================

async function readFaqsConfig() {
  const raw = await fs.readFile(FAQS_FILE_PATH, 'utf-8');
  return JSON.parse(raw);
}

async function writeFaqsConfig(data) {
  await fs.writeFile(FAQS_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

function normalizeCategories(categories = []) {
  return categories.map((c) =>
    typeof c === 'string'
      ? { name: c, isActive: 1 }
      : { name: c.name, isActive: c.isActive === 0 || c.isActive === false ? 0 : 1 }
  );
}

// GET /support/faqs
router.get('/faqs', async (_req, res) => {
  try {
    const faqPath = process.env.FAQ_CONFIG_PATH
      ? path.resolve(process.env.FAQ_CONFIG_PATH)
      : FAQS_FILE_PATH;

    const raw = await fs.readFile(faqPath, 'utf-8');
    const parsed = JSON.parse(raw);

    res.json({
      categories: parsed.categories || ['All'],
      faqs: parsed.faqs || [],
      quickTopics: parsed.quickTopics || [],
    });
  } catch (err) {
    logger.error(`Failed to load FAQs config: ${err?.message || err}`);
    res.status(500).json({ error: 'Unable to load FAQs.' });
  }
});

// DELETE /support/faqs/:id (Soft-delete)
router.delete('/faqs/:id', async (req, res) => {
  try {
    const faqId = Number(req.params.id);
    if (!Number.isInteger(faqId)) {
      return res.status(400).json({ error: 'Invalid FAQ id.' });
    }

    const data = await readFaqsConfig();
    if (!Array.isArray(data.faqs)) {
      return res.status(500).json({ error: 'Invalid faqs.json structure.' });
    }

    const targetIndex = data.faqs.findIndex((f) => Number(f.id) === faqId);
    if (targetIndex === -1) {
      return res.status(404).json({ error: 'FAQ not found.' });
    }

    data.faqs[targetIndex] = { ...data.faqs[targetIndex], isActive: 0 };
    await writeFaqsConfig(data);

    res.json({ success: true, id: faqId, isActive: 0 });
  } catch (err) {
    logger.error(`Soft-delete FAQ error: ${err?.message || err}`);
    res.status(500).json({ error: 'Failed to delete FAQ.' });
  }
});

// PUT /support/faqs
router.put('/faqs', async (req, res) => {
  try {
    const { categories, quickTopics, faqs } = req.body;

    if (!Array.isArray(categories) || !Array.isArray(quickTopics) || !Array.isArray(faqs)) {
      return res.status(400).json({
        error: 'Invalid payload. Expected categories, quickTopics, and faqs arrays.',
      });
    }

    const updatedData = { categories, faqs, quickTopics };
    await writeFaqsConfig(updatedData);

    res.json({ success: true, ...updatedData });
  } catch (err) {
    logger.error(`Update FAQs error: ${err?.message || err}`);
    res.status(500).json({ error: 'Failed to save FAQs.' });
  }
});

// POST /support/categories (Add or reactivate)
router.post('/categories', async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim();
    if (!name) {
      return res.status(400).json({ error: 'Category name is required.' });
    }
    if (name.toLowerCase() === 'all') {
      return res.status(400).json({ error: '"All" is a reserved category.' });
    }

    const data = await readFaqsConfig();
    data.categories = normalizeCategories(data.categories);

    const existingIdx = data.categories.findIndex(
      (c) => c.name.toLowerCase() === name.toLowerCase()
    );

    if (existingIdx !== -1) {
      if (data.categories[existingIdx].isActive === 1) {
        return res.status(409).json({ error: 'Category already exists.' });
      }
      data.categories[existingIdx] = { name, isActive: 1 };
    } else {
      data.categories.push({ name, isActive: 1 });
    }

    await writeFaqsConfig(data);

    res.status(201).json({
      success: true,
      category: { name, isActive: 1 },
      categories: data.categories,
    });
  } catch (err) {
    logger.error(`Add category error: ${err?.message || err}`);
    res.status(500).json({ error: 'Failed to add category.' });
  }
});

// PUT /support/categories (Rename + cascade)
router.put('/categories', async (req, res) => {
  try {
    const oldName = String(req.body?.oldName || '').trim();
    const newName = String(req.body?.newName || '').trim();

    if (!oldName || !newName) {
      return res
        .status(400)
        .json({ error: 'Both oldName and newName are required.' });
    }
    if (oldName.toLowerCase() === 'all' || newName.toLowerCase() === 'all') {
      return res.status(400).json({ error: '"All" cannot be renamed.' });
    }

    const data = await readFaqsConfig();
    data.categories = normalizeCategories(data.categories);

    const idx = data.categories.findIndex((c) => c.name === oldName);
    if (idx === -1) {
      return res.status(404).json({ error: 'Category not found.' });
    }

    const duplicate = data.categories.some(
      (c, i) => i !== idx && c.isActive === 1 && c.name.toLowerCase() === newName.toLowerCase()
    );
    if (duplicate) {
      return res.status(409).json({ error: 'A category with that name already exists.' });
    }

    data.categories[idx] = { ...data.categories[idx], name: newName };

    if (Array.isArray(data.faqs)) {
      data.faqs = data.faqs.map((f) =>
        f.category === oldName ? { ...f, category: newName } : f
      );
    }
    if (Array.isArray(data.quickTopics)) {
      data.quickTopics = data.quickTopics.map((t) =>
        t.category === oldName ? { ...t, category: newName } : t
      );
    }

    await writeFaqsConfig(data);

    res.json({
      success: true,
      categories: data.categories,
      faqs: data.faqs,
      quickTopics: data.quickTopics,
    });
  } catch (err) {
    logger.error(`Edit category error: ${err?.message || err}`);
    res.status(500).json({ error: 'Failed to update category.' });
  }
});

// DELETE /support/categories/:name (Soft-delete)
router.delete('/categories/:name', async (req, res) => {
  try {
    const name = decodeURIComponent(req.params.name || '').trim();
    if (!name) {
      return res.status(400).json({ error: 'Category name is required.' });
    }
    if (name.toLowerCase() === 'all') {
      return res.status(400).json({ error: '"All" cannot be deleted.' });
    }

    const data = await readFaqsConfig();
    data.categories = normalizeCategories(data.categories);

    const idx = data.categories.findIndex((c) => c.name === name);
    if (idx === -1) {
      return res.status(404).json({ error: 'Category not found.' });
    }

    data.categories[idx] = { ...data.categories[idx], isActive: 0 };
    await writeFaqsConfig(data);

    res.json({
      success: true,
      deleted: name,
      isActive: 0,
      categories: data.categories,
    });
  } catch (err) {
    logger.error(`Delete category error: ${err?.message || err}`);
    res.status(500).json({ error: 'Failed to delete category.' });
  }
});

// ============================================================================
// AGENT SETTINGS & METADATA
// ============================================================================

function mapSettingsRow(row) {
  if (!row) return null;
  let notifications = null;
  let macros = [];
  try {
    if (row.NotificationsJson) notifications = JSON.parse(row.NotificationsJson);
  } catch {}
  try {
    if (row.MacrosJson) macros = JSON.parse(row.MacrosJson);
  } catch {}

  return {
    agentId: row.AgentId,
    displayName: row.DisplayName,
    roleTitle: row.RoleTitle || '',
    email: row.Email || '',
    availability: row.Availability,
    oooEnabled: Boolean(row.OooEnabled),
    oooMessage: row.OooMessage,
    signature: row.Signature,
    enterToSend: row.EnterToSend === null ? null : Boolean(row.EnterToSend),
    autoAssignOnReply:
      row.AutoAssignOnReply === null ? null : Boolean(row.AutoAssignOnReply),
    includeSignatureByDefault:
      row.IncludeSignatureByDefault === null
        ? null
        : Boolean(row.IncludeSignatureByDefault),
    defaultTab: row.DefaultTab,
    ticketSort: row.TicketSort,
    autoRefreshSec:
      row.AutoRefreshSec === null ? null : String(row.AutoRefreshSec),
    compactQueue: row.CompactQueue === null ? null : Boolean(row.CompactQueue),
    language: row.Language,
    notifications,
    macros: Array.isArray(macros) ? macros : [],
    updatedAt: row.UpdatedAt,
  };
}

async function loadSettingsMeta() {
  try {
    const raw = await fs.readFile(SETTINGS_META_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    logger.error(`Load settings meta error (${SETTINGS_META_PATH}): ${err?.message || err}`);
    return {
      toneStyles: {},
      availabilityOptions: [],
      shortcuts: [],
      navSections: [],
      notifRows: [],
    };
  }
}

// GET /support/settings/meta
router.get('/settings/meta', async (_req, res) => {
  try {
    const meta = await loadSettingsMeta();
    res.json(meta);
  } catch (err) {
    logger.error(`Load settings meta error: ${err?.message || err}`);
    res.status(500).json({ error: 'Failed to load settings metadata.' });
  }
});

// GET /support/settings
router.get('/settings', async (req, res) => {
  try {
    const agentId = String(
      req.user?.agentId ||
        req.user?.id ||
        req.query.agentId ||
        process.env.DEFAULT_SUPPORT_AGENT_ID ||
        ''
    ).trim();

    if (!agentId) {
      return res.status(400).json({ error: 'agentId is required.' });
    }

    const [result, meta] = await Promise.all([
      pool
        .request()
        .input('AgentId', sql.NVarChar(50), agentId)
        .execute('EV_GetSupportAgentSettings'),
      loadSettingsMeta(),
    ]);

    const row = result.recordset?.[0];

    if (!row) {
      return res.json({
        isCustomized: false,
        meta,
        settings: {
          agentId,
          displayName: req.user?.fullName || req.user?.name || '',
          roleTitle: req.user?.role || '',
          email: req.user?.email || '',
        },
      });
    }

    res.json({
      isCustomized: true,
      meta,
      settings: mapSettingsRow(row),
    });
  } catch (err) {
    logger.error(`Get agent settings error: ${err?.message || err}`);
    res.status(500).json({ error: 'Failed to load agent settings.' });
  }
});

// PUT /support/settings
router.put('/settings', async (req, res) => {
  try {
    const body = req.body || {};
    const agentId = String(
      req.user?.agentId ||
        req.user?.id ||
        body.agentId ||
        process.env.DEFAULT_SUPPORT_AGENT_ID ||
        ''
    ).trim();

    if (!agentId) {
      return res.status(400).json({ error: 'agentId is required.' });
    }
    if (!String(body.displayName || '').trim()) {
      return res.status(400).json({ error: 'Display name is required.' });
    }

    const result = await pool
      .request()
      .input('AgentId', sql.NVarChar(50), agentId)
      .input('DisplayName', sql.NVarChar(120), String(body.displayName).trim())
      .input('RoleTitle', sql.NVarChar(100), String(body.roleTitle || '').trim())
      .input('Email', sql.NVarChar(150), body.email ? String(body.email).trim() : null)
      .input('Availability', sql.NVarChar(20), body.availability || 'online')
      .input('OooEnabled', sql.Bit, body.oooEnabled ? 1 : 0)
      .input('OooMessage', sql.NVarChar(500), body.oooMessage ?? null)
      .input('Signature', sql.NVarChar(sql.MAX), body.signature ?? null)
      .input('EnterToSend', sql.Bit, body.enterToSend ? 1 : 0)
      .input('AutoAssignOnReply', sql.Bit, body.autoAssignOnReply ? 1 : 0)
      .input('IncludeSignatureByDefault', sql.Bit, body.includeSignatureByDefault ? 1 : 0)
      .input('DefaultTab', sql.NVarChar(30), body.defaultTab || null)
      .input('TicketSort', sql.NVarChar(30), body.ticketSort || null)
      .input('AutoRefreshSec', sql.Int, Number(body.autoRefreshSec) || 0)
      .input('CompactQueue', sql.Bit, body.compactQueue ? 1 : 0)
      .input('Language', sql.NVarChar(10), body.language || 'en')
      .input(
        'NotificationsJson',
        sql.NVarChar(sql.MAX),
        body.notifications ? JSON.stringify(body.notifications) : null
      )
      .input(
        'MacrosJson',
        sql.NVarChar(sql.MAX),
        Array.isArray(body.macros) ? JSON.stringify(body.macros) : '[]'
      )
      .execute('EV_UpdateSupportAgentSettings');

    res.json({
      success: true,
      settings: mapSettingsRow(result.recordset?.[0]),
    });
  } catch (err) {
    logger.error(`Save agent settings error: ${err?.message || err}`);
    res.status(500).json({ error: 'Failed to save agent settings.' });
  }
});

const SHORTCUTS_FILE_PATH = path.join(__dirname, '../App_Data/Shortcuts.json');

function isActiveFlag(val) {
  return val === 1 || val === true || String(val).toLowerCase() === 'true';
}

async function loadActiveShortcutsFromJson() {
  try {
    const raw = await fs.readFile(SHORTCUTS_FILE_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed) ? parsed : parsed?.shortcuts || [];

    return list
      .filter((item) => item && isActiveFlag(item.isActive))
      .sort((a, b) => (Number(a.sortOrder) || 999) - (Number(b.sortOrder) || 999))
      .map((item, idx) => ({
        id: item.id || `sc_${idx}`,
        desc: item.desc || '',
        keys: Array.isArray(item.keys) ? item.keys : [],
        action: item.action || '',
        isActive: 1,
      }));
  } catch (err) {
    logger.error(`Load shortcuts JSON error: ${err?.message || err}`);
    return [];
  }
}

// GET /support/shortcuts
router.get('/shortcuts', async (_req, res) => {
  try {
    const shortcuts = await loadActiveShortcutsFromJson();
    res.json({ shortcuts });
  } catch (err) {
    logger.error(`GET /shortcuts error: ${err?.message || err}`);
    res.status(500).json({ error: 'Failed to load shortcuts.' });
  }
});

export default router;