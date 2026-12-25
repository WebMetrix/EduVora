import sql from 'mssql';
import pool from '../config/db.js';
import { normalizeSlug, RESERVED_SLUGS } from '../utils/slug.js';

const mapRow = (row) => ({
  id: row.Id,
  code: row.Code,
  title: row.Title,
  documentType: row.DocumentType,
  category: 'Legal Document',
  status: row.Status,
  version: row.Version,
  slug: row.Slug,
  urlPath: row.UrlPath,
  summary: row.Summary,
  body: row.Body,
  author: row.Author || 'Admin User',
  isActive: Boolean(row.IsActive),
  createdOn: row.CreatedOn,
  lastUpdated: row.UpdatedAt,
});

async function ensurePool() {
  if (!pool.connected && !pool.connecting) {
    await pool.connect();
  }
  return pool;
}

export async function getPublicLegalBySlug(req, res, next) {
  try {
    const slug = normalizeSlug(req.params.slug);
    if (!slug) {
      return res.status(400).json({ message: 'Invalid slug.' });
    }

    const db = await ensurePool();
    const result = await db
      .request()
      .input('Slug', sql.NVarChar(255), slug)
      .execute('dbo.EV_GetLegalDocumentBySlug');

    const row = result.recordset?.[0];
    if (!row) {
      return res.status(404).json({ message: 'Document not found.' });
    }

    if (row.IsRedirect) {
      return res.json({ redirectTo: `/${normalizeSlug(row.ResolvedSlug)}` });
    }

    return res.json({ document: mapRow(row) });
  } catch (err) {
    next(err);
  }
}

export async function listAdminLegalDocuments(req, res, next) {
  try {
    const rawActive = req.query.isActive;
    const isActive =
      rawActive === undefined || rawActive === '' || rawActive === 'all'
        ? null
        : rawActive === '1' || rawActive === 'true'
          ? 1
          : 0;

    const db = await ensurePool();
    const result = await db
      .request()
      .input('Search', sql.NVarChar(255), String(req.query.search || '').trim() || null)
      .input('DocumentType', sql.NVarChar(64), String(req.query.documentType || 'all').trim())
      .input('Status', sql.NVarChar(32), String(req.query.status || 'all').trim())
      .input('IsActive', sql.Bit, isActive)
      .execute('dbo.EV_ListLegalDocuments');

    return res.json({
      documents: (result.recordset || []).map(mapRow),
    });
  } catch (err) {
    next(err);
  }
}

export async function upsertAdminLegalDocument(req, res, next) {
  try {
    const isUpdate = Boolean(req.params.id);
    const id = isUpdate ? String(req.params.id).trim() : `LEG-${Date.now()}`;
    const title = String(req.body.title || '').trim();
    const documentType = String(req.body.documentType || 'Terms').trim();
    const status = String(req.body.status || 'Draft').trim();
    const version = String(req.body.version || 'v1.0').trim();
    const body = String(req.body.body || req.body.content || '').trim();
    const author = String(req.body.author || req.user?.name || 'Admin User').trim();
    const isActive =
      req.body.isActive === undefined ? 1 : req.body.isActive ? 1 : 0;
    const slug = normalizeSlug(req.body.slug || req.body.urlPath || title);

    if (!title || !body || !slug) {
      return res.status(400).json({ message: 'Title, slug, and content are required.' });
    }
    if (RESERVED_SLUGS.has(slug)) {
      return res.status(409).json({ message: `Slug "${slug}" is reserved.` });
    }

    const urlPath = `/${slug}`;
    const summary = String(req.body.summary || body.split('\n')[0]).slice(0, 1000);

    const db = await ensurePool();
    const result = await db
      .request()
      .input('Id', sql.NVarChar(64), id)
      .input('Code', sql.NVarChar(32), req.body.code || null)
      .input('Title', sql.NVarChar(255), title)
      .input('DocumentType', sql.NVarChar(64), documentType)
      .input('Status', sql.NVarChar(32), status)
      .input('Version', sql.NVarChar(32), version)
      .input('Slug', sql.NVarChar(255), slug)
      .input('UrlPath', sql.NVarChar(260), urlPath)
      .input('Summary', sql.NVarChar(1000), summary)
      .input('Body', sql.NVarChar(sql.MAX), body)
      .input('Author', sql.NVarChar(128), author)
      .input('IsActive', sql.Bit, isActive)
      .input('IsUpdate', sql.Bit, isUpdate ? 1 : 0)
      .output('ResultCode', sql.Int)
      .output('ConflictTitle', sql.NVarChar(255))
      .execute('dbo.EV_UpsertLegalDocument');

    const code = result.output?.ResultCode ?? 0;
    if (code === 409) {
      return res.status(409).json({
        message: `Published slug "/${slug}" is already in use by "${result.output.ConflictTitle}".`,
      });
    }
    if (code === 404) {
      return res.status(404).json({ message: 'Document not found.' });
    }

    return res.status(isUpdate ? 200 : 201).json({
      document: {
        id,
        title,
        documentType,
        category: 'Legal Document',
        status,
        version,
        slug,
        urlPath,
        summary,
        body,
        author,
        isActive: Boolean(isActive),
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function setAdminLegalDocumentActive(req, res, next) {
  try {
    const id = String(req.params.id || '').trim();
    if (!id) {
      return res.status(400).json({ message: 'Document id is required.' });
    }

    const isActive =
      req.body?.isActive === undefined ? 0 : req.body.isActive ? 1 : 0;

    const db = await ensurePool();
    const result = await db
      .request()
      .input('Id', sql.NVarChar(64), id)
      .input('IsActive', sql.Bit, isActive)
      .output('Updated', sql.Bit)
      .execute('dbo.EV_SetLegalDocumentActive');

    if (!result.output?.Updated) {
      return res.status(404).json({ message: 'Document not found.' });
    }

    return res.json({ id, isActive: Boolean(isActive) });
  } catch (err) {
    next(err);
  }
}