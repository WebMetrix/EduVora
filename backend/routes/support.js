import express from 'express';
import { zohoRequest } from '../services/zohoDesk.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import logger from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// 1. GET /api/support/tickets?email=user@example.com
// Fetches all tickets raised by a specific user email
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
    logger.error('Zoho get tickets error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// 2. POST /api/support/tickets
// Creates a new ticket in Zoho Desk (reuses existing contact if found)
// router.post('/tickets', async (req, res) => {
//   try {
//     const { subject, description, category, priority } = req.body;
//     const email = req.user?.email || req.body.email || process.env.ZOHO_FALLBACK_EMAIL;
//     const name = req.user?.fullName || req.body.name || email?.split('@')[0];

//     if (!subject || !description || !email) {
//       return res
//         .status(400)
//         .json({ error: 'Subject, description, and email are required.' });
//     }

//     // Look up existing Zoho contact by email to avoid duplicate contacts
//     const existingContact = await zohoRequest(
//       `/contacts/search?email=${encodeURIComponent(email)}&limit=1`
//     );
//     const contactId = existingContact?.data?.[0]?.id;

//     const payload = {
//       departmentId: process.env.ZOHO_DEPARTMENT_ID,
//       subject,
//       description,
//       category: category || 'General',
//       priority: priority || 'Medium', // 'Low' | 'Medium' | 'High'
//       channel: 'Web',
//       ...(contactId
//         ? { contactId }
//         : { contact: { email, lastName: name } }),
//     };

//     const ticket = await zohoRequest('/tickets', {
//       method: 'POST',
//       body: JSON.stringify(payload),
//     });

//     res.status(201).json(ticket);
//   } catch (err) {
//     console.error('Zoho create ticket error:', err.message);
//     res.status(500).json({ error: err.message });
//   }
// });

router.post('/tickets', async (req, res) => {
  try {
    const { subject, description, category, priority } = req.body;
    const email = (
      req.user?.email ||
      req.body?.email ||
      process.env.SUPPORT_FALLBACK_EMAIL
    ).trim();
    const name = (
      req.user?.name ||
      req.body?.name ||
      process.env.SUPPORT_FALLBACK_NAME
    ).trim();

    if (!subject?.trim() || !description?.trim()) {
      return res.status(400).json({ error: 'Subject and description are required.' });
    }

    // 1. Find existing contact by email
    const contactSearch = await zohoRequest(
      `/contacts/search?email=${encodeURIComponent(email)}`
    );
    const contactId = contactSearch?.data?.[0]?.id;

    const safeCategory = (category || 'General').replace(/\s*&\s*/g, ' and ').trim();
    // 2. Create ticket with email explicitly at the top level
    const payload = {
      departmentId: process.env.ZOHO_DEPARTMENT_ID,
      subject: subject.trim(),
      description: description.trim(),
      email,
      category: safeCategory,
      priority: priority,
      channel: 'Web',
      ...(contactId
        ? { contactId: String(contactId) }
        : { contact: { email, lastName: name } }),
    };

    const created = await zohoRequest('/tickets', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    // 3. Fallback: if Zoho left email null on creation, PATCH it immediately
    if (created?.id && !created.email) {
      const patched = await zohoRequest(`/tickets/${created.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ email }),
      });
      created.email = patched?.email || email;
    }
    res.status(201).json(created);
  } catch (err) {
    logger.error('Create ticket error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// 3. GET /api/support/tickets/:ticketId/conversations
// Fetches all threads and public comments for a ticket
router.get('/tickets/:ticketId/conversations', async (req, res) => {
  try {
    const data = await zohoRequest(
      `/tickets/${req.params.ticketId}/conversations?limit=100`
    );
    res.json({ messages: data?.data || [] });
  } catch (err) {
    logger.error('Zoho get conversations error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// 4. POST /support/tickets/:ticketId/reply
// Posts a reply as the customer using Zoho's sendReply + impersonatedUserId header
router.post('/tickets/:ticketId/reply', async (req, res) => {
  try {
    const { content } = req.body;
    if (!content?.trim()) {
      return res.status(400).json({ error: 'Reply content is required.' });
    }

    if (!process.env.ZOHO_SUPPORT_EMAIL) {
      return res
        .status(500)
        .json({ error: 'ZOHO_SUPPORT_EMAIL is not configured in backend .env.' });
    }

    // 1. Fetch the ticket with its contact so contactId and email always match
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

    // 2. Call Zoho Desk sendReply impersonating the customer contact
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
          to: process.env.ZOHO_SUPPORT_EMAIL.trim(),
          content: content.trim(),
          contentType: 'plainText',
        }),
      }
    );

    res.status(201).json(reply);
  } catch (err) {
    logger.error('Zoho customer reply error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /support/faqs
router.get('/faqs', async (req, res) => {
  try {
    const faqPath = process.env.FAQ_CONFIG_PATH
      ? path.resolve(process.env.FAQ_CONFIG_PATH)
      : path.join(__dirname, '../App_Data/faqs.json');

    const raw = await fs.readFile(faqPath, 'utf-8');
    const parsed = JSON.parse(raw);

    res.json({
      categories: parsed.categories || ['All'],
      faqs: parsed.faqs || [],
      quickTopics: parsed.quickTopics || [],
    });
  } catch (err) {
    logger.error('Failed to load FAQs config:', err.message);
    res.status(500).json({ error: 'Unable to load FAQs.' });
  }
});

const FAQS_FILE_PATH = path.join(__dirname, '../App_Data/faqs.json');

// Soft-delete an FAQ by setting isActive = 0 (leaves everything else untouched)
router.delete('/faqs/:id', async (req, res) => {
  try {
    const faqId = Number(req.params.id);
    if (!Number.isInteger(faqId)) {
      return res.status(400).json({ error: 'Invalid FAQ id.' });
    }

    const raw = await fs.readFile(FAQS_FILE_PATH, 'utf-8');
    const data = JSON.parse(raw);

    if (!Array.isArray(data.faqs)) {
      return res.status(500).json({ error: 'Invalid faqs.json structure.' });
    }

    const targetIndex = data.faqs.findIndex((f) => Number(f.id) === faqId);
    if (targetIndex === -1) {
      return res.status(404).json({ error: 'FAQ not found.' });
    }

    data.faqs[targetIndex] = {
      ...data.faqs[targetIndex],
      isActive: 0,
    };

    await fs.writeFile(FAQS_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');

    res.json({
      success: true,
      id: faqId,
      isActive: 0,
    });
  } catch (err) {
    logger.error('Soft-delete FAQ error:', err.message);
    res.status(500).json({ error: 'Failed to delete FAQ.' });
  }
});

// Save updated categories, quickTopics, and faqs to config/faqs.json
router.put('/faqs', async (req, res) => {
  try {
    const { categories, quickTopics, faqs } = req.body;

    if (!Array.isArray(categories) || !Array.isArray(quickTopics) || !Array.isArray(faqs)) {
      return res.status(400).json({
        error: 'Invalid payload. Expected categories, quickTopics, and faqs arrays.',
      });
    }

    const updatedData = {
      categories,
      faqs,
      quickTopics,
    };

    await fs.writeFile(
      FAQS_FILE_PATH,
      JSON.stringify(updatedData, null, 2),
      'utf-8'
    );

    res.json({
      success: true,
      ...updatedData,
    });
  } catch (err) {
    logger.error('Update FAQs error:', err.message);
    res.status(500).json({ error: 'Failed to save FAQs.' });
  }
});

// Helper to read/write faqs.json
async function readFaqsConfig() {
  const raw = await fs.readFile(FAQS_FILE_PATH, 'utf-8');
  return JSON.parse(raw);
}

async function writeFaqsConfig(data) {
  await fs.writeFile(
    FAQS_FILE_PATH,
    JSON.stringify(data, null, 2),
    'utf-8'
  );
}

// 1. SAVE (Add) a new category — POST /support/categories
// router.post('/categories', async (req, res) => {
//   try {
//     const name = String(req.body?.name || '').trim();
//     if (!name) {
//       return res.status(400).json({ error: 'Category name is required.' });
//     }
//     if (name.toLowerCase() === 'all') {
//       return res.status(400).json({ error: '"All" is a reserved category.' });
//     }

//     const data = await readFaqsConfig();
//     if (!Array.isArray(data.categories)) data.categories = ['All'];

//     const exists = data.categories.some(
//       (c) => c.toLowerCase() === name.toLowerCase()
//     );
//     if (exists) {
//       return res.status(409).json({ error: 'Category already exists.' });
//     }

//     data.categories.push(name);
//     await writeFaqsConfig(data);

//     res.status(201).json({
//       success: true,
//       category: name,
//       categories: data.categories,
//     });
//   } catch (err) {
//     logger.error('Add category error:', err.message);
//     res.status(500).json({ error: 'Failed to add category.' });
//   }
// });

// Normalizes string or object entries so legacy data never breaks
function normalizeCategories(categories = []) {
  return categories.map((c) =>
    typeof c === 'string'
      ? { name: c, isActive: 1 }
      : { name: c.name, isActive: c.isActive === 0 || c.isActive === false ? 0 : 1 }
  );
}

// 1. SAVE (Add or Reactivate) a category — POST /support/categories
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
      // Reactivate soft-deleted category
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
    logger.error('Add category error:', err.message);
    res.status(500).json({ error: 'Failed to add category.' });
  }
});

// 2. EDIT (Rename) a category — PUT /support/categories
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

    // Cascade rename to linked FAQs and Quick Topics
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
    logger.error('Edit category error:', err.message);
    res.status(500).json({ error: 'Failed to update category.' });
  }
});

// 3. SOFT-DELETE a category (isActive = 0) — DELETE /support/categories/:name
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
    logger.error('Delete category error:', err.message);
    res.status(500).json({ error: 'Failed to delete category.' });
  }
});

// 2. EDIT (Rename) a category — PUT /support/categories
// Cascades the new name to matching faqs and quickTopics so nothing breaks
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
    if (!Array.isArray(data.categories)) {
      return res.status(500).json({ error: 'Invalid faqs.json structure.' });
    }

    const idx = data.categories.findIndex((c) => c === oldName);
    if (idx === -1) {
      return res.status(404).json({ error: 'Category not found.' });
    }

    const duplicate = data.categories.some(
      (c, i) => i !== idx && c.toLowerCase() === newName.toLowerCase()
    );
    if (duplicate) {
      return res.status(409).json({ error: 'A category with that name already exists.' });
    }

    // Update category list
    data.categories[idx] = newName;

    // Cascade rename to linked FAQs and Quick Topics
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
    logger.error('Edit category error:', err.message);
    res.status(500).json({ error: 'Failed to update category.' });
  }
});

// 3. DELETE a category — DELETE /support/categories/:name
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
    if (!Array.isArray(data.categories)) {
      return res.status(500).json({ error: 'Invalid faqs.json structure.' });
    }

    const exists = data.categories.includes(name);
    if (!exists) {
      return res.status(404).json({ error: 'Category not found.' });
    }

    data.categories = data.categories.filter((c) => c !== name);
    await writeFaqsConfig(data);

    res.json({
      success: true,
      deleted: name,
      categories: data.categories,
    });
  } catch (err) {
    logger.error('Delete category error:', err.message);
    res.status(500).json({ error: 'Failed to delete category.' });
  }
});

export default router;