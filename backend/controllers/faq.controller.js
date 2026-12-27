import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_FAQS_FILE_PATH = path.join(__dirname, '../App_Data/faqs.json');

let writeQueue = Promise.resolve();

function resolveFaqsPath() {
  return process.env.FAQ_CONFIG_PATH
    ? path.resolve(process.env.FAQ_CONFIG_PATH)
    : DEFAULT_FAQS_FILE_PATH;
}

function isTruthyFlag(val) {
  return val === 1 || val === true || String(val).toLowerCase() === 'true';
}

function normalizeCategories(categories = []) {
  return (Array.isArray(categories) ? categories : [])
    .map((c) => {
      if (typeof c === 'string') {
        const name = c.trim();
        return name ? { name, isActive: 1 } : null;
      }
      if (!c || typeof c !== 'object') return null;
      const name = String(c.name || '').trim();
      if (!name) return null;
      return {
        ...c,
        name,
        isActive: c.isActive === 0 || c.isActive === false ? 0 : 1,
      };
    })
    .filter(Boolean);
}

async function readFaqsJson() {
  const filePath = resolveFaqsPath();
  const raw = await fs.readFile(filePath, 'utf-8');
  const parsed = JSON.parse(raw);
  return {
    categories: normalizeCategories(parsed.categories),
    faqs: Array.isArray(parsed.faqs) ? parsed.faqs : [],
    quickTopics: Array.isArray(parsed.quickTopics) ? parsed.quickTopics : [],
  };
}

function writeFaqsJson(data) {
  const filePath = resolveFaqsPath();
  const payload = JSON.stringify(
    {
      categories: data.categories || [],
      faqs: data.faqs || [],
      quickTopics: data.quickTopics || [],
    },
    null,
    2
  );

  const task = writeQueue.then(() => fs.writeFile(filePath, payload, 'utf-8'));
  writeQueue = task.catch(() => {});
  return task;
}

function resolveStatus(item) {
  const explicit = String(item?.status || '').trim();
  if (explicit === 'Published' || explicit === 'Draft' || explicit === 'Archived') {
    return explicit;
  }
  return isTruthyFlag(item?.isActive) ? 'Published' : 'Archived';
}

function mapFaqItem(item) {
  const status = resolveStatus(item);
  return {
    id: item.id,
    code: item.code || null,
    question: item.question || '',
    answer: item.answer || '',
    category: item.category || 'Others',
    status,
    sortOrder: Number(item.sortOrder ?? 0),
    author: item.author || 'Admin User',
    isActive: isTruthyFlag(item.isActive),
    createdOn: item.createdOn || null,
    lastUpdated: item.updatedAt || item.lastUpdated || null,
  };
}

function collectCategoryNames(categories, faqs) {
  const seen = new Set();
  const names = [];

  for (const cat of categories) {
    if (!isTruthyFlag(cat.isActive)) continue;
    const name = String(cat.name || '').trim();
    if (!name || name.toLowerCase() === 'all') continue;
    const key = name.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      names.push(name);
    }
  }

  for (const faq of faqs) {
    if (isTruthyFlag(faq.isDeleted)) continue;
    const name = String(faq.category || '').trim();
    if (!name || name.toLowerCase() === 'all') continue;
    const key = name.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      names.push(name);
    }
  }

  return names;
}

export async function getPublicFaqs(req, res, next) {
  try {
    const category = String(req.query.category || 'all').trim();
    const data = await readFaqsJson();

    const activeCatSet = new Set(
      data.categories
        .filter((c) => isTruthyFlag(c.isActive) && c.name.toLowerCase() !== 'all')
        .map((c) => c.name.toLowerCase())
    );

    const faqs = data.faqs
      .filter((item) => {
        if (isTruthyFlag(item.isDeleted) || !isTruthyFlag(item.isActive)) return false;
        const status = resolveStatus(item);
        if (status !== 'Published') return false;
        const itemCat = String(item.category || '').trim().toLowerCase();
        if (activeCatSet.size > 0 && itemCat && !activeCatSet.has(itemCat)) return false;
        if (category && category.toLowerCase() !== 'all') {
          return itemCat === category.toLowerCase();
        }
        return true;
      })
      .map(mapFaqItem);

    return res.json({
      categories: collectCategoryNames(data.categories, data.faqs),
      faqs,
      quickTopics: data.quickTopics,
    });
  } catch (err) {
    next(err);
  }
}

export async function listAdminFaqs(req, res, next) {
  try {
    const search = String(req.query.search || '').trim().toLowerCase();
    const category = String(req.query.category || 'all').trim();
    const statusFilter = String(req.query.status || 'all').trim();
    const rawActive = req.query.isActive;

    const data = await readFaqsJson();
    const nonDeleted = data.faqs.filter((item) => !isTruthyFlag(item.isDeleted));

    const filtered = nonDeleted
      .filter((item) => {
        const mapped = mapFaqItem(item);
        if (rawActive !== undefined && rawActive !== '' && rawActive !== 'all') {
          const wantActive = rawActive === '1' || rawActive === 'true';
          if (wantActive && mapped.isActive === false && mapped.status === 'Archived' && !item.status) {
            // Soft-deleted legacy item without explicit status
            return false;
          }
        }
        if (search) {
          const hay = `${mapped.question} ${mapped.answer} ${mapped.category} ${mapped.id}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        if (category && category !== 'all' && mapped.category !== category) {
          return false;
        }
        if (statusFilter && statusFilter !== 'all' && mapped.status !== statusFilter) {
          return false;
        }
        return true;
      })
      .map(mapFaqItem);

    return res.json({
      categories: collectCategoryNames(data.categories, nonDeleted),
      faqs: filtered,
    });
  } catch (err) {
    next(err);
  }
}

export async function upsertAdminFaq(req, res, next) {
  try {
    const isUpdate = Boolean(req.params.id);
    const question = String(req.body.question || '').trim();
    const answer = String(req.body.answer || '').trim();
    const category = String(req.body.category || '').trim() || 'Others';
    const status = String(req.body.status || 'Published').trim();
    const author = String(req.body.author || req.user?.name || 'Admin User').trim();
    const sortOrder = Number.isFinite(Number(req.body.sortOrder))
      ? Number(req.body.sortOrder)
      : 0;

    if (!question || !answer) {
      return res.status(400).json({ message: 'Question and answer are required.' });
    }

    const data = await readFaqsJson();
    const now = new Date().toISOString();
    const isActive = status === 'Published' ? 1 : 0;

    // Ensure the chosen category exists and is active in faqs.json
    const catIdx = data.categories.findIndex(
      (c) => c.name.toLowerCase() === category.toLowerCase()
    );
    if (catIdx === -1) {
      data.categories.push({ name: category, isActive: 1 });
    } else if (!isTruthyFlag(data.categories[catIdx].isActive)) {
      data.categories[catIdx] = { ...data.categories[catIdx], isActive: 1 };
    }

    let savedItem;

    if (isUpdate) {
      const targetId = String(req.params.id).trim();
      const idx = data.faqs.findIndex((f) => String(f.id) === targetId);
      if (idx === -1) {
        return res.status(404).json({ message: 'FAQ not found.' });
      }

      const prev = data.faqs[idx];
      savedItem = {
        ...prev,
        category,
        question,
        answer,
        status,
        sortOrder,
        author: author || prev.author || 'Admin User',
        isActive,
        isDeleted: 0,
        updatedAt: now,
      };
      data.faqs[idx] = savedItem;
    } else {
      const nextId =
        data.faqs.reduce((max, f) => Math.max(max, Number(f.id) || 0), 0) + 1;
      savedItem = {
        id: nextId,
        category,
        question,
        answer,
        status,
        sortOrder,
        author: author || 'Admin User',
        isActive,
        isDeleted: 0,
        createdOn: now,
        updatedAt: now,
      };
      data.faqs.push(savedItem);
    }

    await writeFaqsJson(data);

    return res.status(isUpdate ? 200 : 201).json({
      faq: mapFaqItem(savedItem),
      categories: collectCategoryNames(
        data.categories,
        data.faqs.filter((f) => !isTruthyFlag(f.isDeleted))
      ),
    });
  } catch (err) {
    next(err);
  }
}

export async function setAdminFaqActive(req, res, next) {
  try {
    const targetId = String(req.params.id || '').trim();
    if (!targetId) {
      return res.status(400).json({ message: 'FAQ id is required.' });
    }

    const activeFlag =
      req.body?.isActive === undefined ? false : Boolean(req.body.isActive);

    const data = await readFaqsJson();
    const idx = data.faqs.findIndex((f) => String(f.id) === targetId);
    if (idx === -1) {
      return res.status(404).json({ message: 'FAQ not found.' });
    }

    const prev = data.faqs[idx];
    const now = new Date().toISOString();
    data.faqs[idx] = activeFlag
      ? {
          ...prev,
          isDeleted: 0,
          isActive: resolveStatus(prev) === 'Published' ? 1 : 0,
          updatedAt: now,
        }
      : {
          ...prev,
          isDeleted: 1,
          isActive: 0,
          updatedAt: now,
        };

    await writeFaqsJson(data);

    return res.json({
      id: prev.id,
      isActive: Boolean(data.faqs[idx].isActive),
    });
  } catch (err) {
    next(err);
  }
}
