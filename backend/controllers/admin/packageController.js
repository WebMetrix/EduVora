import fs from 'fs';
import path from 'path';
import pool, { sql } from '../../config/db.js';
import logger from '../../utils/logger.js';
import { enqueueChapterAudioJob } from '../../utils/audiobookQueue.js';
import { canAccessPathQuickly, canReachUncHost } from '../../utils/invoicePathResolver.js';

let dbReconnectPromise = null;
const ensurePackageDbConnected = async (force = false) => {
    if (!force && pool.connected) return pool;
    if (dbReconnectPromise) return dbReconnectPromise;

    dbReconnectPromise = (async () => {
        try {
            if (force && pool.connected) {
                await pool.close().catch(() => {});
            }
            if (!pool.connected) {
                await pool.connect();
                logger.info('[PackageDB] SQL Server connected cleanly.');
            }
            return pool;
        } finally {
            dbReconnectPromise = null;
        }
    })();

    return dbReconnectPromise;
};

const createConnectedRequest = async () => {
    await ensurePackageDbConnected();
    const req = pool.request();
    const origExecute = req.execute.bind(req);
    req.execute = async (spName) => {
        await ensurePackageDbConnected();
        try {
            return await origExecute(spName);
        } catch (err) {
            const msg = String(err?.message || '');
            if (err?.code === 'ECONNCLOSED' || /Connection is closed|Connection lost/i.test(msg)) {
                await ensurePackageDbConnected(true);
                return await origExecute(spName);
            }
            throw err;
        }
    };
    return req;
};

const toNumericId = (val) => (val !== null && val !== undefined && /^\d+$/.test(String(val)) ? Number(val) : val);
const sameId = (a, b) => a !== null && a !== undefined && b !== null && b !== undefined && String(a) === String(b);

const toNullableInt = (val) => {
    if (val === undefined || val === null || val === '' || val === 'all') return null;
    const parsed = parseInt(val, 10);
    return Number.isNaN(parsed) ? null : parsed;
};

const toNullableDecimal = (val) => {
    if (val === undefined || val === null || val === '') return null;
    const parsed = Number(val);
    return Number.isFinite(parsed) ? parsed : null;
};

const toNullableBit = (val) => {
    if (val === undefined || val === null || val === '') return null;
    if (typeof val === 'boolean') return val ? 1 : 0;
    const s = String(val).trim().toLowerCase();
    if (s === 'true' || s === '1') return 1;
    if (s === 'false' || s === '0') return 0;
    return null;
};

const formatDateTime = (dateVal) => {
    if (!dateVal) return '-';
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return '-';
    const datePart = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const timePart = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    return `${datePart}, ${timePart}`;
};

const formatDurationHMS = (totalSeconds) => {
    const secs = Math.max(0, Math.round(Number(totalSeconds) || 0));
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const parseDurationToSeconds = (raw) => {
    if (raw === undefined || raw === null || raw === '') return null;
    if (/^\d+$/.test(String(raw).trim())) return parseInt(raw, 10);
    const parts = String(raw).trim().split(':').map((n) => parseInt(n, 10));
    if (parts.some((n) => Number.isNaN(n))) return null;
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    return null;
};

const formatFileSizeMB = (bytes) => {
    if (!bytes || bytes <= 0) return null;
    return `${Math.max(0.1, bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const stripHtmlText = (html = '') => {
    if (!html) return '';
    return String(html)
        .replace(/<\/li>/gi, ' • ')
        .replace(/<br\s*\/?>/gi, ' • ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/\s+/g, ' ')
        .replace(/(?:\s*•\s*)+/g, ' • ')
        .replace(/^[\s•]+|[\s•]+$/g, '')
        .trim();
};

const parseCsvIds = (csv) => {
    if (!csv) return [];
    return String(csv)
        .split(',')
        .map((x) => parseInt(x.trim(), 10))
        .filter((n) => !Number.isNaN(n));
};

const parseTagsList = (rawTags) => {
    if (rawTags && String(rawTags).trim()) {
        return String(rawTags)
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);
    }
    return [];
};

// Resolve writable directory strictly from Tb_FileRepositoryMaster (dbo.EV_GetFileRepositoryPath).
// Fails closed with clear logging and error if missing or unreachable (never falls back to .env or local storage).
export const resolvePackageUploadDir = async (subFolder = 'ebooks') => {
    const rawSub = String(subFolder || 'ebooks').trim().toLowerCase();
    let normalizedFolder = subFolder;
    let docTypes = ['PackageContent'];

    if (rawSub === 'ebooks' || rawSub === 'ebook') {
        normalizedFolder = 'ebooks';
        docTypes = ['EBooks', 'PackageContent'];
    } else if (rawSub === 'audiobooks' || rawSub === 'audiobook' || rawSub === 'audio') {
        normalizedFolder = 'AudioBooks';
        docTypes = ['AudioBooks', 'PackageContent'];
    } else if (rawSub === 'covers' || rawSub === 'cover') {
        normalizedFolder = 'covers';
        docTypes = ['PackageContent'];
    }

    let lastReason = '';

    for (const docType of docTypes) {
        try {
            const pathReq = (await createConnectedRequest());
            pathReq.input('DocumentType', sql.VarChar(100), docType);
            const pathRes = await pathReq.execute('dbo.EV_GetFileRepositoryPath');
            const repoPath = String(pathRes.recordset?.[0]?.path || '').trim();
            if (!repoPath) {
                lastReason = `Active repository path for "${docType}" is not configured in Tb_FileRepositoryMaster.`;
                logger.warn(`[PackageStorage] ${lastReason}`);
                continue;
            }

            const target = docType === 'PackageContent'
                ? path.join(repoPath, normalizedFolder)
                : repoPath;

            const uncMatch = String(target).match(/^\\\\([^\\]+)\\/);
            const reachable = uncMatch ? await canReachUncHost(uncMatch[1]) : true;
            if (!reachable) {
                lastReason = `Storage server "${uncMatch[1]}" (${target}) is unreachable.`;
                logger.error(`[PackageStorage] RepoMaster (${docType}) unreachable: ${target}`);
                continue;
            }

            if (!fs.existsSync(target)) {
                fs.mkdirSync(target, { recursive: true });
            }
            await fs.promises.access(target, fs.constants.W_OK);
            return target;
        } catch (err) {
            lastReason = err.message;
            logger.error(`[PackageStorage] RepoMaster lookup/write check (${docType}) failed: ${err.message}`);
        }
    }

    const finalError = lastReason || `Storage path for "${normalizedFolder}" is not configured or unreachable in Tb_FileRepositoryMaster.`;
    logger.error(`[PackageStorage] Failing upload for "${normalizedFolder}": ${finalError}`);
    throw new Error(finalError);
};

const normalizeStoragePathKey = (filePath) => String(filePath || '').trim().toLowerCase();

const deleteUnreferencedMediaFiles = async (candidatePaths = []) => {
    const uniqueCandidates = [];
    const seen = new Set();

    for (const rawPath of candidatePaths) {
        const clean = String(rawPath || '').trim();
        const key = clean.toLowerCase();
        if (!clean || seen.has(key)) continue;
        seen.add(key);
        uniqueCandidates.push(clean);
    }

    if (uniqueCandidates.length === 0) {
        return;
    }

    logger.info(`[PackageStorage] Deleting ${uniqueCandidates.length} unreferenced file(s): ${uniqueCandidates.join(' | ')}`);

    const uncReachableCache = new Map();
    const isHostReachable = async (host) => {
        const key = String(host || '').toLowerCase();
        if (!uncReachableCache.has(key)) {
            uncReachableCache.set(key, await canReachUncHost(host, 3000));
        }
        return uncReachableCache.get(key);
    };

    for (const filePath of uniqueCandidates) {
        try {
            const uncMatch = String(filePath).match(/^\\\\([^\\]+)\\/);
            if (uncMatch && !(await isHostReachable(uncMatch[1]))) {
                logger.warn(`[PackageStorage] UNC host "${uncMatch[1]}" unreachable; cannot delete "${filePath}"`);
                continue;
            }

            try {
                await fs.promises.unlink(filePath);
            } catch (unlinkErr) {
                if (unlinkErr.code === 'ENOENT') {
                    logger.info(`[PackageStorage] File already absent: ${filePath}`);
                    continue;
                }
                if (['EBUSY', 'EPERM', 'EACCES'].includes(unlinkErr.code)) {
                    await new Promise((r) => setTimeout(r, 350));
                    await fs.promises.unlink(filePath);
                } else {
                    throw unlinkErr;
                }
            }

            logger.info(`[PackageStorage] Deleted unreferenced file from storage: ${filePath}`);

            const parentDir = path.dirname(filePath);
            if (/^course_\d+$/i.test(path.basename(parentDir))) {
                const leftover = await fs.promises.readdir(parentDir).catch(() => null);
                if (Array.isArray(leftover) && leftover.length === 0) {
                    await fs.promises.rmdir(parentDir).catch(() => {});
                }
            }
        } catch (err) {
            logger.warn(`[PackageStorage] Failed deleting file "${filePath}": ${err.message}`);
        }
    }
};

const deleteFilesReturnedBySp = async (spResult) => {
    const filePaths = (spResult?.recordsets?.[1] || []).map((r) => r.FilePath).filter(Boolean);
    if (filePaths.length > 0) {
        await deleteUnreferencedMediaFiles(filePaths);
    }
};

const mapPackageRow = (row, catalogEbooks = [], catalogAudio = []) => {
    const packageId = toNumericId(row.PackageId);
    const price = Number(row.Price || 0);
    const mrp = Number(row.OriginalPrice || price);
    const discountPct = mrp > price && mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;
    const allTags = parseTagsList(row.Tags);
    const coursesList = parseTagsList(row.CourseNamesCsv);
    const mappedEbookIds = parseCsvIds(row.MappedEBookIdsCsv);
    const mappedChapterIds = parseCsvIds(row.MappedChapterIdsCsv);

    const matchedEbookTitles = (catalogEbooks || [])
        .filter((e) => mappedEbookIds.some((id) => sameId(id, e.EBookId)) || sameId(e.PackageId, packageId))
        .map((e) => e.Title)
        .filter(Boolean);
    const matchedAudioTitles = (catalogAudio || [])
        .filter((a) => mappedChapterIds.some((id) => sameId(id, a.ChapterId)) || sameId(a.PackageId, packageId))
        .map((a) => a.Title)
        .filter(Boolean);
    const includedProducts = Array.from(new Set([...matchedEbookTitles, ...matchedAudioTitles]));

    return {
        id: packageId,
        packageId,
        code: row.PackageCode || `PKG${String(packageId).padStart(3, '0')}`,
        name: row.PackageName || 'Package',
        shortLabel: row.PackageName || 'Package',
        description: row.ShortDescription || stripHtmlText(row.Description) || '-',
        detailedDescription: stripHtmlText(row.DescriptionDialog) || row.ShortDescription || stripHtmlText(row.Description) || '',
        rawDescriptionHtml: row.Description || '',
        category: row.Category || 'Skill Development',
        difficulty: row.Difficulty || 'Intermediate',
        ebooksCount: Number(row.EBooksCount || 0),
        audiobooksCount: Number(row.AudioBooksCount || 0),
        coursesCount: Number(row.CoursesCount || 0),
        coursesList,
        allTags,
        tags: allTags.slice(0, 2),
        extraCount: Math.max(0, allTags.length - 2),
        includedProducts,
        productPills: includedProducts.slice(0, 2),
        extraProductsCount: Math.max(0, includedProducts.length - 2),
        mrp,
        price,
        discountPct,
        sales: Number(row.SalesCount || 0),
        active: Boolean(row.IsActive),
        visible: row.IsVisible === undefined ? true : Boolean(row.IsVisible),
        featured: Boolean(row.IsFeatured),
        bestseller: Boolean(row.IsBestseller),
        theme: row.Theme || 'purple',
        coverImagePath: row.CoverImagePath || null,
        imagePreview: row.CoverImagePath ? `/admin/packages/media/cover/${packageId}?t=${Date.now()}` : '',
        accessDuration: row.AccessDuration || 'Lifetime Access',
        allowPdfDownload: row.AllowPdfDownload === undefined ? true : Boolean(row.AllowPdfDownload),
        allowAudioOffline: row.AllowAudioOffline === undefined ? true : Boolean(row.AllowAudioOffline),
        mappedEbookIds,
        mappedChapterIds,
        updatedOn: formatDateTime(row.UpdatedDate),
    };
};

const mapEbookRow = (row) => {
    const ebookId = toNumericId(row.EBookId);
    return {
        id: ebookId,
        ebookId,
        courseId: toNumericId(row.CourseId),
        courseName: row.CourseName || '-',
        packageId: toNumericId(row.PackageId) || null,
        packageName: row.PackageName || '-',
        code: row.EBookCode || `EBK${String(ebookId).padStart(3, '0')}`,
        number: row.EBookNumber || `EBook ${ebookId}`,
        title: row.Title || 'Untitled EBook',
        description: row.Summary || '',
        category: row.Category || 'Technology',
        pages: Number(row.TotalPages || 1),
        fileSize: row.FileSizeText || '-',
        language: row.Language || 'English',
        createdOn: formatDateTime(row.CreatedDate),
        timestamp: row.CreatedDate ? new Date(row.CreatedDate).getTime() : 0,
        active: Boolean(row.IsActive),
        visible: row.IsVisible === undefined ? true : Boolean(row.IsVisible),
        allowDownload: row.AllowDownload === undefined ? true : Boolean(row.AllowDownload),
        downloads: Number(row.DownloadCount || 0),
        coverTheme: row.CoverTheme || 'tech',
        pdfFilePath: row.PdfFilePath || null,
        fileName: row.PdfFilePath ? path.basename(row.PdfFilePath) : '',
        durationText: row.DurationText || '-',
        chapterCount: Number(row.ChapterCount || 0),
        latestJobId: row.LatestJobId || null,
        conversionStatus: row.ConversionStatus || (row.ConvertedAudioPath ? 'COMPLETED' : null),
        conversionError: row.ConversionError || null,
        hasPdf: Boolean(row.PdfFilePath),
    };
};

const mapAudioRow = (row) => {
    const chapterId = toNumericId(row.ChapterId);
    return {
        id: chapterId,
        chapterId,
        ebookId: toNumericId(row.EBookId),
        ebookTitle: row.EBookTitle || '-',
        courseId: toNumericId(row.CourseId) || null,
        courseName: row.CourseName || '-',
        packageId: toNumericId(row.PackageId) || null,
        packageName: row.PackageName || '-',
        code: row.AudioCode || `ABK${String(chapterId).padStart(3, '0')}`,
        title: row.Title || 'Untitled Audio Book',
        description: row.Description || '',
        category: row.Category || 'Productivity',
        language: row.Language || 'English',
        duration: formatDurationHMS(row.AudioDurationSeconds),
        durationSeconds: Number(row.AudioDurationSeconds || 0),
        fileSize: row.FileSizeText || '-',
        visible: row.IsVisible === undefined ? true : Boolean(row.IsVisible),
        featured: Boolean(row.IsFeatured),
        active: Boolean(row.IsActive),
        allowOffline: row.AllowOffline === undefined ? true : Boolean(row.AllowOffline),
        coverTheme: row.CoverTheme || 'amber',
        audioUrlPath: row.AudioUrlPath || null,
        scriptFilePath: row.ScriptFilePath || null,
        pdfFilePath: row.PdfFilePath || null,
        fileName: row.AudioUrlPath ? path.basename(row.AudioUrlPath) : '',
        streamUrl: row.AudioUrlPath ? `/admin/packages/media/audio/${chapterId}` : '',
        conversionStatus: row.ConversionStatus || (row.AudioUrlPath ? 'COMPLETED' : 'PENDING'),
        conversionError: row.ConversionError || null,
    };
};

// Helper to dispatch RabbitMQ Celery task if SP queued a ChapterAudioJobs row
const dispatchWorkerIfQueued = async (spRow) => {
    if (!spRow?.JobId || !spRow?.PdfFilePath) {
        return { enqueued: false };
    }
    return enqueueChapterAudioJob({
        job_id: spRow.JobId,
        course_id: toNumericId(spRow.CourseId) || 1,
        course_title: spRow.CourseName || 'EduVora Course',
        chapter_number: Number(spRow.ChapterNumber) || 1,
        chapter_title: spRow.Title || 'Chapter 1',
        source_pdf_path: spRow.PdfFilePath,
    });
};

// =========================================================================================
// TAB 1: PACKAGES CRUD
// =========================================================================================

export const getPackagesList = async (req, res) => {
    try {
        const page = toNullableInt(req.query.page) || 1;
        const limit = toNullableInt(req.query.limit) || 8;

        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 1);
        request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);
        request.input('StatusFilter', sql.VarChar(50), req.query.status || null);
        request.input('VisibilityFilter', sql.VarChar(50), req.query.visibility || null);
        request.input('PriceRangeFilter', sql.VarChar(50), req.query.priceRange || null);
        request.input('PageNumber', sql.Int, page);
        request.input('PageSize', sql.Int, limit);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        const statsRow = result.recordsets[0]?.[0] || {};
        const rawPackages = result.recordsets[1] || [];
        const rawEbooks = result.recordsets[2] || [];
        const rawAudio = result.recordsets[3] || [];

        const filteredTotal = Number(statsRow.FilteredCount || 0);

        res.status(200).json({
            success: true,
            stats: {
                total: Number(statsRow.TotalPackages || 0),
                active: Number(statsRow.ActivePackages || 0),
                inactive: Number(statsRow.InactivePackages || 0),
                totalPurchases: Number(statsRow.TotalPurchases || 0),
            },
            packages: rawPackages.map((pkgRow) => mapPackageRow(pkgRow, rawEbooks, rawAudio)),
            catalog: {
                ebooks: rawEbooks.map((e) => {
                    const id = toNumericId(e.EBookId);
                    return {
                        id,
                        code: e.EBookCode || `EBK${String(id).padStart(3, '0')}`,
                        title: e.Title,
                        packageId: toNumericId(e.PackageId),
                        courseId: toNumericId(e.CourseId),
                        courseName: e.CourseName,
                    };
                }),
                audiobooks: rawAudio.map((a) => {
                    const id = toNumericId(a.ChapterId);
                    return {
                        id,
                        code: a.AudioCode || `ABK${String(id).padStart(3, '0')}`,
                        title: a.Title,
                        ebookId: toNumericId(a.EBookId),
                        packageId: toNumericId(a.PackageId),
                    };
                }),
            },
            pagination: {
                page,
                limit,
                total: filteredTotal,
                totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
            },
        });
    } catch (error) {
        logger.error(`Error fetching admin packages: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to fetch packages' });
    }
};

export const getPackageDetails = async (req, res) => {
    try {
        const packageId = toNullableInt(req.params.packageId);
        if (!packageId) {
            return res.status(400).json({ success: false, message: 'Valid PackageId is required.' });
        }

        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 2);
        request.input('PackageId', sql.Int, packageId);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        const pkg = result.recordsets[0]?.[0];
        if (!pkg) {
            return res.status(404).json({ success: false, message: 'Package not found.' });
        }

        const courses = (result.recordsets[1] || []).map((c) => ({
            courseId: toNumericId(c.CourseId),
            courseName: c.CourseName,
            description: c.CourseDescr,
            active: Boolean(c.IsActive),
        }));
        const ebooks = (result.recordsets[2] || []).map((e) => ({
            id: toNumericId(e.EBookId),
            code: e.EBookCode,
            title: e.Title,
            category: e.Category || 'Technology',
            pages: Number(e.TotalPages) || 1,
            active: Boolean(e.IsActive),
        }));
        const audiobooks = (result.recordsets[3] || []).map((a) => ({
            id: toNumericId(a.ChapterId),
            code: a.AudioCode,
            title: a.Title,
            duration: formatDurationHMS(a.AudioDurationSeconds),
            hasAudio: Boolean(a.AudioUrlPath),
            active: Boolean(a.IsActive),
        }));
        const basePkg = mapPackageRow(pkg);
        const includedProducts = Array.from(
            new Set([...ebooks.map((e) => e.title), ...audiobooks.map((a) => a.title)].filter(Boolean))
        );

        res.status(200).json({
            success: true,
            package: {
                ...basePkg,
                coursesCount: courses.length,
                ebooksCount: ebooks.length,
                audiobooksCount: audiobooks.length,
                includedProducts,
                productPills: includedProducts.slice(0, 2),
                extraProductsCount: Math.max(0, includedProducts.length - 2),
                mappedEbookIds: ebooks.map((e) => e.id),
                mappedChapterIds: audiobooks.map((a) => a.id),
                courses,
                ebooks,
                audiobooks,
                activity: (result.recordsets[4] || []).map((log) => ({
                    date: formatDateTime(log.CreatedDate),
                    actor: log.ActorName || 'Admin User',
                    action: log.ChangeSummary,
                })),
            },
        });
    } catch (error) {
        logger.error(`Error fetching package details: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to fetch package details' });
    }
};

export const savePackage = async (req, res) => {
    try {
        const packageId = toNullableInt(req.params.packageId);
        const subAction = packageId ? 2 : 1;
        const body = req.body || {};

        if (!String(body.name || '').trim()) {
            return res.status(400).json({ success: false, message: 'Package Name is required.' });
        }

        const coverPath = req.file ? req.file.path : null;
        const tagsStr = Array.isArray(body.tags)
            ? body.tags.join(',')
            : typeof body.tags === 'string'
                ? body.tags
                : null;
        const ebookIdsCsv = Array.isArray(body.ebookIds)
            ? body.ebookIds.join(',')
            : typeof body.ebookIds === 'string'
                ? body.ebookIds
                : null;
        const chapterIdsCsv = Array.isArray(body.chapterIds)
            ? body.chapterIds.join(',')
            : typeof body.chapterIds === 'string'
                ? body.chapterIds
                : null;

        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 3);
        request.input('SubAction', sql.Int, subAction);
        request.input('PackageId', sql.Int, packageId);
        request.input('PackageCode', sql.VarChar(30), body.code?.trim()?.toUpperCase() || null);
        request.input('PackageName', sql.NVarChar(150), body.name.trim());
        request.input('ShortDescription', sql.NVarChar(500), body.shortDescription?.trim() || body.description?.trim() || null);
        request.input('DetailedDescr', sql.NVarChar(sql.MAX), body.detailedDescription?.trim() || null);
        request.input('Price', sql.Decimal(18, 2), toNullableDecimal(body.price));
        request.input('OriginalPrice', sql.Decimal(18, 2), toNullableDecimal(body.mrp ?? body.originalPrice));
        request.input('Category', sql.NVarChar(100), body.category || null);
        request.input('Difficulty', sql.VarChar(50), body.difficulty || null);
        request.input('Tags', sql.NVarChar(500), tagsStr);
        request.input('Theme', sql.VarChar(30), body.theme || null);
        request.input('CoverImagePath', sql.NVarChar(500), coverPath);
        request.input('AccessDuration', sql.NVarChar(100), body.accessDuration || null);
        request.input('IsActive', sql.Bit, toNullableBit(body.active));
        request.input('IsVisible', sql.Bit, toNullableBit(body.visible));
        request.input('IsFeatured', sql.Bit, toNullableBit(body.featured));
        request.input('IsBestseller', sql.Bit, toNullableBit(body.bestseller));
        request.input('AllowDownload', sql.Bit, toNullableBit(body.allowPdfDownload));
        request.input('AllowOffline', sql.Bit, toNullableBit(body.allowAudioOffline));
        request.input('EBookIdsCsv', sql.VarChar(sql.MAX), ebookIdsCsv);
        request.input('ChapterIdsCsv', sql.VarChar(sql.MAX), chapterIdsCsv);
        request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        const row = result.recordset?.[0];
        if (!row?.Success) {
            if (coverPath) await deleteUnreferencedMediaFiles([coverPath]);
            return res.status(400).json({ success: false, message: row?.Message || 'Failed to save package.' });
        }

        await deleteFilesReturnedBySp(result);

        res.status(packageId ? 200 : 201).json({
            success: true,
            packageId: row.PackageId,
            message: packageId ? `Updated package "${body.name.trim()}".` : `Created new package "${body.name.trim()}".`,
        });
    } catch (error) {
        if (req.file?.path) {
            await deleteUnreferencedMediaFiles([req.file.path]);
        }
        logger.error(`Error saving package: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to save package' });
    }
};

export const togglePackageField = async (req, res) => {
    try {
        const packageId = toNullableInt(req.params.packageId);
        const field = String(req.body?.field || 'active').toLowerCase();
        const subAction = field === 'visible' ? 4 : 3;

        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 3);
        request.input('SubAction', sql.Int, subAction);
        request.input('PackageId', sql.Int, packageId);
        request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        const row = result.recordset?.[0];
        res.status(200).json({ success: Boolean(row?.Success), message: row?.Message || 'Updated.' });
    } catch (error) {
        logger.error(`Error toggling package: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to toggle package' });
    }
};

export const duplicatePackage = async (req, res) => {
    try {
        const packageId = toNullableInt(req.params.packageId);
        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 3);
        request.input('SubAction', sql.Int, 5);
        request.input('PackageId', sql.Int, packageId);
        request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        const row = result.recordset?.[0];
        res.status(201).json({ success: Boolean(row?.Success), packageId: row?.PackageId, message: 'Package duplicated.' });
    } catch (error) {
        logger.error(`Error duplicating package: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to duplicate package' });
    }
};

export const deletePackage = async (req, res) => {
    try {
        const packageId = toNullableInt(req.params.packageId);
        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 3);
        request.input('SubAction', sql.Int, 6);
        request.input('PackageId', sql.Int, packageId);
        request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        const row = result.recordset?.[0];
        if (row?.Success) {
            await deleteFilesReturnedBySp(result);
        }

        res.status(200).json({ success: Boolean(row?.Success), message: row?.Message || 'Package deleted.' });
    } catch (error) {
        logger.error(`Error deleting package: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to delete package' });
    }
};

// =========================================================================================
// TAB 2: EBOOK MANAGEMENT (+ AUDIOBOOK WORKER AUTO-ENQUEUE ON PDF UPLOAD)
// =========================================================================================

export const getEbooksList = async (req, res) => {
    try {
        const page = toNullableInt(req.query.page) || 1;
        const limit = toNullableInt(req.query.limit) || 5;

        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 4);
        request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);
        request.input('CategoryFilter', sql.NVarChar(100), req.query.category || null);
        request.input('VisibilityFilter', sql.VarChar(50), req.query.visibility || null);
        request.input('StatusFilter', sql.VarChar(50), req.query.status || null);
        request.input('PackageId', sql.Int, toNullableInt(req.query.packageId));
        request.input('SortDir', sql.VarChar(10), req.query.sortDir === 'asc' ? 'asc' : 'desc');
        request.input('PageNumber', sql.Int, page);
        request.input('PageSize', sql.Int, limit);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        const statsRow = result.recordsets[0]?.[0] || {};
        const rawEbooks = result.recordsets[1] || [];
        const rawCourses = result.recordsets[2] || [];
        const filteredTotal = Number(statsRow.FilteredCount || 0);

        res.status(200).json({
            success: true,
            stats: {
                total: Number(statsRow.TotalEBooks || 0),
                active: Number(statsRow.ActiveEBooks || 0),
                inactive: Number(statsRow.InactiveEBooks || 0),
                totalDownloads: Number(statsRow.TotalDownloads || 0),
            },
            ebooks: rawEbooks.map(mapEbookRow),
            courses: rawCourses.map((c) => ({
                courseId: toNumericId(c.CourseId),
                courseName: c.CourseName,
                packageId: toNumericId(c.PackageId),
                packageName: c.PackageName,
            })),
            pagination: {
                page,
                limit,
                total: filteredTotal,
                totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
            },
        });
    } catch (error) {
        logger.error(`Error fetching admin ebooks: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to fetch EBooks' });
    }
};

export const saveEbook = async (req, res) => {
    try {
        const ebookId = toNullableInt(req.params.ebookId);
        const subAction = ebookId ? 2 : 1;
        const body = req.body || {};

        if (!String(body.title || '').trim()) {
            return res.status(400).json({ success: false, message: 'EBook Title is required.' });
        }

        const uploadedPdfPath = req.file ? req.file.path : null;
        const fileSizeText = req.file ? formatFileSizeMB(req.file.size) : body.fileSize?.trim() || null;

        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 5);
        request.input('SubAction', sql.Int, subAction);
        request.input('EBookId', sql.Int, ebookId);
        request.input('CourseId', sql.Int, toNullableInt(body.courseId));
        request.input('Code', sql.VarChar(30), body.code?.trim()?.toUpperCase() || null);
        request.input('Title', sql.NVarChar(255), body.title.trim());
        request.input('ShortDescription', sql.NVarChar(500), body.description?.trim() || null);
        request.input('Category', sql.NVarChar(100), body.category || 'Technology');
        request.input('Language', sql.NVarChar(50), body.language || 'English');
        request.input('TotalPages', sql.Int, toNullableInt(body.pages) || 1);
        request.input('FileSizeText', sql.VarChar(50), fileSizeText);
        request.input('Theme', sql.VarChar(30), body.coverTheme || 'tech');
        request.input('PdfFilePath', sql.NVarChar(500), uploadedPdfPath);
        request.input('IsActive', sql.Bit, toNullableBit(body.active));
        request.input('IsVisible', sql.Bit, toNullableBit(body.visible));
        request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        const row = result.recordset?.[0];
        if (!row?.Success) {
            if (uploadedPdfPath) await deleteUnreferencedMediaFiles([uploadedPdfPath]);
            return res.status(400).json({ success: false, message: row?.Message || 'Failed to save EBook.' });
        }

        await deleteFilesReturnedBySp(result);

        const queueRes = await dispatchWorkerIfQueued(row);

        res.status(ebookId ? 200 : 201).json({
            success: true,
            ebookId: row.EBookId,
            jobId: row.JobId || null,
            workerEnqueued: queueRes.enqueued,
            message: row.JobId
                ? queueRes.enqueued
                    ? `EBook "${body.title.trim()}" saved and queued for AI Audiobook conversion.`
                    : `EBook saved, but RabbitMQ enqueue failed (${queueRes.error}). Job recorded in DB.`
                : `${ebookId ? 'Updated' : 'Saved'} EBook "${body.title.trim()}".`,
        });
    } catch (error) {
        if (req.file?.path) {
            await deleteUnreferencedMediaFiles([req.file.path]);
        }
        logger.error(`Error saving ebook: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to save EBook' });
    }
};

export const toggleEbookField = async (req, res) => {
    try {
        const ebookId = toNullableInt(req.params.ebookId);
        const field = String(req.body?.field || 'active').toLowerCase();
        const subAction = field === 'visible' ? 4 : 3;

        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 5);
        request.input('SubAction', sql.Int, subAction);
        request.input('EBookId', sql.Int, ebookId);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        res.status(200).json({ success: Boolean(result.recordset?.[0]?.Success), message: 'EBook status updated.' });
    } catch (error) {
        logger.error(`Error toggling ebook: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to update EBook status' });
    }
};

export const duplicateEbook = async (req, res) => {
    try {
        const ebookId = toNullableInt(req.params.ebookId);
        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 5);
        request.input('SubAction', sql.Int, 5);
        request.input('EBookId', sql.Int, ebookId);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        res.status(201).json({ success: Boolean(result.recordset?.[0]?.Success), ebookId: result.recordset?.[0]?.EBookId, message: 'EBook duplicated.' });
    } catch (error) {
        logger.error(`Error duplicating ebook: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to duplicate EBook' });
    }
};

export const deleteEbook = async (req, res) => {
    try {
        const ebookId = toNullableInt(req.params.ebookId);
        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 5);
        request.input('SubAction', sql.Int, 6);
        request.input('EBookId', sql.Int, ebookId);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        const ok = Boolean(result.recordset?.[0]?.Success);
        if (ok) {
            await deleteFilesReturnedBySp(result);
        }

        res.status(200).json({ success: ok, message: 'EBook and associated files deleted.' });
    } catch (error) {
        logger.error(`Error deleting ebook: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to delete EBook' });
    }
};

export const convertEbookToAudio = async (req, res) => {
    try {
        const ebookId = toNullableInt(req.params.ebookId);
        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 7);
        request.input('SubAction', sql.Int, 8);
        request.input('EBookId', sql.Int, ebookId);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        const row = result.recordset?.[0];
        if (!row?.Success) {
            return res.status(400).json({ success: false, message: row?.Message || 'Unable to queue conversion.' });
        }

        const queueRes = await dispatchWorkerIfQueued(row);
        res.status(200).json({
            success: true,
            jobId: row.JobId,
            workerEnqueued: queueRes.enqueued,
            message: queueRes.enqueued
                ? 'Audiobook conversion job dispatched to worker.'
                : `Job saved in DB, RabbitMQ unavailable (${queueRes.error}).`,
        });
    } catch (error) {
        logger.error(`Error queueing audio conversion: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to queue audio conversion' });
    }
};

// =========================================================================================
// TAB 3: AUDIO BOOK MANAGEMENT
// =========================================================================================

export const getAudioBooksList = async (req, res) => {
    try {
        const page = toNullableInt(req.query.page) || 1;
        const limit = toNullableInt(req.query.limit) || 8;

        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 6);
        request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);
        request.input('CategoryFilter', sql.NVarChar(100), req.query.category || null);
        request.input('LanguageFilter', sql.NVarChar(50), req.query.language || null);
        request.input('StatusFilter', sql.VarChar(50), req.query.status || null);
        request.input('PageNumber', sql.Int, page);
        request.input('PageSize', sql.Int, limit);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        const statsRow = result.recordsets[0]?.[0] || {};
        const rawAudio = result.recordsets[1] || [];
        const rawEbooks = result.recordsets[2] || [];
        const filteredTotal = Number(statsRow.FilteredCount || 0);

        const uncHostCache = new Map();
        const checkHostReachable = async (filePath) => {
            const uncMatch = String(filePath || '').match(/^\\\\([^\\]+)\\/);
            if (!uncMatch) return true;
            const key = uncMatch[1].toLowerCase();
            if (!uncHostCache.has(key)) {
                uncHostCache.set(key, await canReachUncHost(uncMatch[1]));
            }
            return uncHostCache.get(key);
        };

        const audiobooks = await Promise.all(
            rawAudio.map(async (row) => {
                const mapped = mapAudioRow(row);
                if ((!mapped.fileSize || mapped.fileSize === '-' || mapped.fileSize === '12.0 MB' || mapped.fileSize === '24.0 MB') && mapped.audioUrlPath) {
                    try {
                        if (await checkHostReachable(mapped.audioUrlPath)) {
                            const stat = await fs.promises.stat(mapped.audioUrlPath);
                            mapped.fileSize = formatFileSizeMB(stat.size) || mapped.fileSize;
                        }
                    } catch {
                        // keep existing fileSize fallback
                    }
                }
                return mapped;
            })
        );

        res.status(200).json({
            success: true,
            stats: {
                total: Number(statsRow.TotalAudioBooks || 0),
                active: Number(statsRow.ActiveAudioBooks || 0),
                inactive: Number(statsRow.InactiveAudioBooks || 0),
                featured: Number(statsRow.FeaturedAudioBooks || 0),
            },
            audiobooks,
            ebooks: rawEbooks.map((e) => ({
                ebookId: toNumericId(e.EBookId),
                title: e.Title,
                courseId: toNumericId(e.CourseId),
                courseName: e.CourseName,
                hasPdf: Boolean(e.PdfFilePath),
            })),
            pagination: {
                page,
                limit,
                total: filteredTotal,
                totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
            },
        });
    } catch (error) {
        logger.error(`Error fetching audio books: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to fetch Audio Books' });
    }
};

export const saveAudioBook = async (req, res) => {
    try {
        const chapterId = toNullableInt(req.params.chapterId);
        const subAction = chapterId ? 2 : 1;
        const body = req.body || {};

        if (!String(body.title || '').trim()) {
            return res.status(400).json({ success: false, message: 'Audio Book Title is required.' });
        }

        const audioPath = req.file ? req.file.path : null;
        const fileSizeText = req.file ? formatFileSizeMB(req.file.size) : body.fileSize?.trim() || null;

        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 7);
        request.input('SubAction', sql.Int, subAction);
        request.input('ChapterId', sql.Int, chapterId);
        request.input('EBookId', sql.Int, toNullableInt(body.ebookId));
        request.input('Code', sql.VarChar(30), body.code?.trim()?.toUpperCase() || null);
        request.input('Title', sql.NVarChar(255), body.title.trim());
        request.input('ShortDescription', sql.NVarChar(500), body.description?.trim() || null);
        request.input('Category', sql.NVarChar(100), body.category || 'Productivity');
        request.input('Language', sql.NVarChar(50), body.language || 'English');
        request.input('AudioDurationSec', sql.Int, parseDurationToSeconds(body.duration));
        request.input('FileSizeText', sql.VarChar(50), fileSizeText);
        request.input('Theme', sql.VarChar(30), body.coverTheme || 'amber');
        request.input('AudioUrlPath', sql.NVarChar(500), audioPath);
        request.input('IsVisible', sql.Bit, toNullableBit(body.visible));
        request.input('IsFeatured', sql.Bit, toNullableBit(body.featured));
        request.input('IsActive', sql.Bit, toNullableBit(body.active));

        const result = await request.execute('dbo.EV_AdminManagePackages');
        const row = result.recordset?.[0];
        if (!row?.Success) {
            if (audioPath) await deleteUnreferencedMediaFiles([audioPath]);
            return res.status(400).json({ success: false, message: row?.Message || 'Failed to save Audio Book.' });
        }

        await deleteFilesReturnedBySp(result);

        res.status(chapterId ? 200 : 201).json({
            success: true,
            chapterId: row.ChapterId,
            message: `${chapterId ? 'Updated' : 'Created'} audio book "${body.title.trim()}".`,
        });
    } catch (error) {
        if (req.file?.path) {
            await deleteUnreferencedMediaFiles([req.file.path]);
        }
        logger.error(`Error saving audio book: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to save Audio Book' });
    }
};

export const toggleAudioBookField = async (req, res) => {
    try {
        const chapterId = toNullableInt(req.params.chapterId);
        const field = String(req.body?.field || 'active').toLowerCase();
        const subAction = field === 'visible' ? 4 : field === 'featured' ? 5 : 3;

        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 7);
        request.input('SubAction', sql.Int, subAction);
        request.input('ChapterId', sql.Int, chapterId);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        res.status(200).json({ success: Boolean(result.recordset?.[0]?.Success), message: 'Audio book updated.' });
    } catch (error) {
        logger.error(`Error toggling audio book: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to update audio book' });
    }
};

export const duplicateAudioBook = async (req, res) => {
    try {
        const chapterId = toNullableInt(req.params.chapterId);
        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 7);
        request.input('SubAction', sql.Int, 6);
        request.input('ChapterId', sql.Int, chapterId);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        res.status(201).json({ success: Boolean(result.recordset?.[0]?.Success), chapterId: result.recordset?.[0]?.ChapterId, message: 'Audio book duplicated.' });
    } catch (error) {
        logger.error(`Error duplicating audio book: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to duplicate audio book' });
    }
};

export const deleteAudioBook = async (req, res) => {
    try {
        const chapterId = toNullableInt(req.params.chapterId);
        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 7);
        request.input('SubAction', sql.Int, 7);
        request.input('ChapterId', sql.Int, chapterId);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        const ok = Boolean(result.recordset?.[0]?.Success);
        if (ok) {
            await deleteFilesReturnedBySp(result);
        }

        res.status(200).json({ success: ok, message: 'Audio book and associated files deleted.' });
    } catch (error) {
        logger.error(`Error deleting audio book: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to delete audio book' });
    }
};

export const convertChapterAudio = async (req, res) => {
    try {
        const chapterId = toNullableInt(req.params.chapterId);
        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 7);
        request.input('SubAction', sql.Int, 8);
        request.input('ChapterId', sql.Int, chapterId);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        const row = result.recordset?.[0];
        if (!row?.Success) {
            return res.status(400).json({ success: false, message: row?.Message || 'Unable to queue conversion.' });
        }

        const queueRes = await dispatchWorkerIfQueued(row);
        res.status(200).json({
            success: true,
            jobId: row.JobId,
            workerEnqueued: queueRes.enqueued,
            message: queueRes.enqueued
                ? 'AI audio conversion queued with audiobook-worker.'
                : `Job saved in DB, RabbitMQ unavailable (${queueRes.error}).`,
        });
    } catch (error) {
        logger.error(`Error converting chapter audio: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to trigger AI conversion' });
    }
};

// =========================================================================================
// TAB 4: PACKAGE PRODUCT MAPPING
// =========================================================================================

export const getPackageMappings = async (req, res) => {
    try {
        const page = toNullableInt(req.query.page) || 1;
        const limit = toNullableInt(req.query.limit) || 8;

        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 8);
        request.input('PackageId', sql.Int, toNullableInt(req.query.packageId));
        request.input('ProductTypeFilter', sql.VarChar(50), req.query.productType || null);
        request.input('StatusFilter', sql.VarChar(50), req.query.status || null);
        request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);
        request.input('PageNumber', sql.Int, page);
        request.input('PageSize', sql.Int, limit);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        const statsRow = result.recordsets[0]?.[0] || {};
        const rawMappings = result.recordsets[1] || [];
        const rawPackages = result.recordsets[2] || [];
        const rawPairs = result.recordsets[3] || [];
        const filteredTotal = Number(statsRow.FilteredCount || 0);

        res.status(200).json({
            success: true,
            stats: {
                total: Number(statsRow.TotalMappings || 0),
                packages: Number(statsRow.PackagesCount || 0),
                ebooks: Number(statsRow.EBooksCount || 0),
                audiobooks: Number(statsRow.AudioBooksCount || 0),
            },
            mappings: rawMappings.map((m) => {
                const mappingId = toNumericId(m.MappingId);
                return {
                    id: mappingId,
                    mappingId,
                    packageId: toNumericId(m.PackageId),
                    packageName: m.PackageName,
                    packageCode: m.PackageCode,
                    productType: m.ProductType,
                    ebookId: toNumericId(m.EBookId),
                    chapterId: toNumericId(m.ChapterId),
                    productTitle: m.ProductTitle,
                    accessType: m.AccessType || 'Full Access',
                    active: Boolean(m.IsActive),
                };
            }),
            packages: rawPackages.map((p) => ({
                packageId: toNumericId(p.PackageId),
                code: p.PackageCode,
                name: p.PackageName,
                subtitle: p.Subtitle || 'Learning bundle',
                theme: p.Theme || 'purple',
            })),
            pairedProducts: rawPairs.map((pair) => {
                const ebookId = toNumericId(pair.EBookId);
                const chapterId = toNumericId(pair.ChapterId) || null;
                return {
                    id: `pair-${ebookId}-${chapterId || 0}`,
                    ebookId,
                    chapterId,
                    ebookTitle: pair.EBookTitle,
                    audioTitle: pair.AudioTitle,
                    ebookMeta: `PDF • ${pair.EBookMeta || 'PDF'}`,
                    audioMeta: pair.AudioDurationSeconds
                        ? `${formatDurationHMS(pair.AudioDurationSeconds)} • ${pair.AudioMeta || 'MP3'}`
                        : pair.AudioMeta || 'MP3',
                    shortBadge: String(pair.EBookTitle || 'BK').slice(0, 4).toUpperCase(),
                    coverTheme: pair.CoverTheme || 'tech',
                };
            }),
            pagination: {
                page,
                limit,
                total: filteredTotal,
                totalPages: Math.max(1, Math.ceil(filteredTotal / limit)),
            },
        });
    } catch (error) {
        logger.error(`Error fetching package mappings: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to fetch package mappings' });
    }
};

export const savePackageMappings = async (req, res) => {
    try {
        const body = req.body || {};
        const packageId = toNullableInt(body.packageId);
        if (!packageId) {
            return res.status(400).json({ success: false, message: 'Package selection is required.' });
        }

        const ebookIdsCsv = Array.isArray(body.ebookIds) ? body.ebookIds.join(',') : body.ebookIds || '';
        const chapterIdsCsv = Array.isArray(body.chapterIds) ? body.chapterIds.join(',') : body.chapterIds || '';

        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 9);
        request.input('SubAction', sql.Int, 1);
        request.input('PackageId', sql.Int, packageId);
        request.input('EBookIdsCsv', sql.VarChar(sql.MAX), ebookIdsCsv);
        request.input('ChapterIdsCsv', sql.VarChar(sql.MAX), chapterIdsCsv);
        request.input('AccessType', sql.VarChar(50), body.accessType || 'Full Access');

        const result = await request.execute('dbo.EV_AdminManagePackages');
        res.status(200).json({ success: Boolean(result.recordset?.[0]?.Success), message: result.recordset?.[0]?.Message || 'Mappings saved.' });
    } catch (error) {
        logger.error(`Error saving package mappings: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to save package mappings' });
    }
};

export const toggleMappingStatus = async (req, res) => {
    try {
        const mappingId = toNullableInt(req.params.mappingId);
        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 9);
        request.input('SubAction', sql.Int, 2);
        request.input('MappingId', sql.Int, mappingId);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        res.status(200).json({ success: Boolean(result.recordset?.[0]?.Success), message: 'Mapping status updated.' });
    } catch (error) {
        logger.error(`Error toggling mapping status: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to toggle mapping status' });
    }
};

export const bulkToggleMappings = async (req, res) => {
    try {
        const ids = Array.isArray(req.body?.ids) ? req.body.ids.join(',') : '';
        const active = toNullableBit(req.body?.active) ?? 1;

        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 9);
        request.input('SubAction', sql.Int, 3);
        request.input('TargetIds', sql.VarChar(sql.MAX), ids);
        request.input('IsActive', sql.Bit, active);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        res.status(200).json({ success: Boolean(result.recordset?.[0]?.Success), message: 'Selected mappings updated.' });
    } catch (error) {
        logger.error(`Error bulk toggling mappings: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to update selected mappings' });
    }
};

export const deleteMapping = async (req, res) => {
    try {
        const mappingId = toNullableInt(req.params.mappingId);
        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 9);
        request.input('SubAction', sql.Int, 4);
        request.input('MappingId', sql.Int, mappingId);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        res.status(200).json({ success: Boolean(result.recordset?.[0]?.Success), message: 'Mapping removed.' });
    } catch (error) {
        logger.error(`Error deleting mapping: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to remove mapping' });
    }
};

// =========================================================================================
// TAB 5: PRICING & OFFERS
// =========================================================================================

export const getPricingAndOffers = async (req, res) => {
    try {
        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 10);
        request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        const rawPricing = result.recordsets[0] || [];
        const rawOffers = result.recordsets[1] || [];
        const rawHistory = result.recordsets[2] || [];
        const rawPackages = result.recordsets[3] || [];

        res.status(200).json({
            success: true,
            packagePricing: rawPricing.map((row) => {
                const orig = Number(row.OriginalPrice || row.OfferPrice || 0);
                const offer = Number(row.OfferPrice || 0);
                const pct = orig > offer && orig > 0 ? Math.round(((orig - offer) / orig) * 100) : 0;
                const packageId = toNumericId(row.PackageId);
                return {
                    id: packageId,
                    packageId,
                    packageName: row.PackageName,
                    originalPrice: orig,
                    offerPrice: offer,
                    discountLabel: `${pct}% OFF`,
                    validity: row.Validity || '-',
                    active: Boolean(row.IsActive),
                };
            }),
            offers: rawOffers.map((o) => {
                const offerId = toNumericId(o.OfferId);
                return {
                    id: offerId,
                    offerId,
                    title: o.Title,
                    offerType: o.OfferType || 'Percentage',
                    discountValue: Number(o.DiscountValue || 0),
                    discount:
                        o.OfferType === 'Fixed Amount'
                            ? `₹${Number(o.DiscountValue || 0).toLocaleString('en-IN')}`
                            : `${Number(o.DiscountValue || 0)}%`,
                    applicablePackages: o.ApplicablePackages || 'All Packages',
                    validityPeriod: o.ValidityPeriod || '-',
                    themeId: o.ThemeId || 'diwali',
                    active: Boolean(o.IsActive),
                };
            }),
            history: rawHistory.map((h) => ({
                id: `HIS-${h.AuditId}`,
                auditId: toNumericId(h.AuditId),
                date: formatDateTime(h.CreatedDate),
                target: h.TargetName,
                change: h.ChangeSummary,
                actor: h.ActorName || 'Admin',
                status: h.StatusLabel || 'Applied',
            })),
            packages: rawPackages.map((p) => ({ packageId: toNumericId(p.PackageId), packageName: p.PackageName })),
        });
    } catch (error) {
        logger.error(`Error fetching pricing & offers: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to fetch pricing & offers' });
    }
};

export const updatePackagePricing = async (req, res) => {
    try {
        const packageId = toNullableInt(req.params.packageId);
        const body = req.body || {};

        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 11);
        request.input('SubAction', sql.Int, 1);
        request.input('PackageId', sql.Int, packageId);
        request.input('OriginalPrice', sql.Decimal(18, 2), toNullableDecimal(body.originalPrice));
        request.input('Price', sql.Decimal(18, 2), toNullableDecimal(body.offerPrice));
        request.input('PricingValidity', sql.NVarChar(120), body.validity && body.validity !== '-' ? body.validity : null);
        request.input('IsActive', sql.Bit, toNullableBit(body.active));
        request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        res.status(200).json({ success: Boolean(result.recordset?.[0]?.Success), message: 'Package pricing updated.' });
    } catch (error) {
        logger.error(`Error updating package pricing: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to update package pricing' });
    }
};

export const togglePackagePricingStatus = async (req, res) => {
    try {
        const packageId = toNullableInt(req.params.packageId);
        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 11);
        request.input('SubAction', sql.Int, 2);
        request.input('PackageId', sql.Int, packageId);
        request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        res.status(200).json({ success: Boolean(result.recordset?.[0]?.Success), message: 'Package pricing status toggled.' });
    } catch (error) {
        logger.error(`Error toggling package pricing: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to toggle pricing status' });
    }
};

export const resetPackagePricing = async (req, res) => {
    try {
        const packageId = toNullableInt(req.params.packageId);
        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 11);
        request.input('SubAction', sql.Int, 3);
        request.input('PackageId', sql.Int, packageId);
        request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        res.status(200).json({ success: Boolean(result.recordset?.[0]?.Success), message: 'Package discount reset to original price.' });
    } catch (error) {
        logger.error(`Error resetting package pricing: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to reset package pricing' });
    }
};

export const saveOffer = async (req, res) => {
    try {
        const offerId = toNullableInt(req.params.offerId);
        const subAction = offerId ? 5 : 4;
        const body = req.body || {};

        if (!String(body.title || '').trim()) {
            return res.status(400).json({ success: false, message: 'Offer Title is required.' });
        }

        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 11);
        request.input('SubAction', sql.Int, subAction);
        request.input('OfferId', sql.Int, offerId);
        request.input('Title', sql.NVarChar(255), body.title.trim());
        request.input('OfferType', sql.VarChar(30), body.offerType || 'Percentage');
        request.input('DiscountValue', sql.Decimal(18, 2), toNullableDecimal(body.discountValue));
        request.input('ApplicablePackages', sql.NVarChar(255), body.applicablePackages || 'All Packages');
        request.input('PricingValidity', sql.NVarChar(120), body.validityPeriod && body.validityPeriod !== '-' ? body.validityPeriod : null);
        request.input('Theme', sql.VarChar(30), body.themeId || 'diwali');
        request.input('IsActive', sql.Bit, toNullableBit(body.active) ?? 1);
        request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        res.status(offerId ? 200 : 201).json({
            success: Boolean(result.recordset?.[0]?.Success),
            offerId: result.recordset?.[0]?.OfferId,
            message: `${offerId ? 'Updated' : 'Created'} offer "${body.title.trim()}".`,
        });
    } catch (error) {
        logger.error(`Error saving offer: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to save offer' });
    }
};

export const toggleOfferStatus = async (req, res) => {
    try {
        const offerId = toNullableInt(req.params.offerId);
        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 11);
        request.input('SubAction', sql.Int, 6);
        request.input('OfferId', sql.Int, offerId);
        request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        res.status(200).json({ success: Boolean(result.recordset?.[0]?.Success), message: 'Offer status updated.' });
    } catch (error) {
        logger.error(`Error toggling offer: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to toggle offer' });
    }
};

export const deleteOffer = async (req, res) => {
    try {
        const offerId = toNullableInt(req.params.offerId);
        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 11);
        request.input('SubAction', sql.Int, 7);
        request.input('OfferId', sql.Int, offerId);
        request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        res.status(200).json({ success: Boolean(result.recordset?.[0]?.Success), message: 'Offer deleted.' });
    } catch (error) {
        logger.error(`Error deleting offer: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to delete offer' });
    }
};

// =========================================================================================
// TAB 6: CONTENT ACCESS MANAGEMENT
// =========================================================================================

export const getContentAccess = async (req, res) => {
    try {
        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 12);
        request.input('PackageId', sql.Int, toNullableInt(req.query.packageId));
        request.input('StatusFilter', sql.VarChar(50), req.query.status || null);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        const rawMappings = result.recordsets[0] || [];
        const rawEbookMatrix = result.recordsets[1] || [];
        const rawAudioMatrix = result.recordsets[2] || [];
        const rawPackages = result.recordsets[3] || [];

        res.status(200).json({
            success: true,
            mappings: rawMappings.map((m) => {
                const accessId = toNumericId(m.AccessId);
                return {
                    id: accessId,
                    accessId,
                    packageId: toNumericId(m.PackageId),
                    packageName: m.PackageName,
                    accessLevel: m.AccessLevel || 'Full Access',
                    ebooksMapped: Number(m.EBooksMapped || 0),
                    audiobooksMapped: Number(m.AudioBooksMapped || 0),
                    totalContent: Number(m.TotalContent || 0),
                    active: Boolean(m.IsActive),
                    lastUpdated: formatDateTime(m.LastUpdated),
                };
            }),
            ebookPermissions: rawEbookMatrix.map((e) => {
                const ebookId = toNumericId(e.EBookId);
                return {
                    id: ebookId,
                    ebookId,
                    code: e.Code,
                    title: e.Title,
                    download: Boolean(e.AllowDownload),
                    packageIds: parseCsvIds(e.PackageIdsCsv),
                };
            }),
            audioPermissions: rawAudioMatrix.map((a) => {
                const chapterId = toNumericId(a.ChapterId);
                return {
                    id: chapterId,
                    chapterId,
                    code: a.Code,
                    title: a.Title,
                    offline: Boolean(a.AllowOffline),
                    packageIds: parseCsvIds(a.PackageIdsCsv),
                };
            }),
            packages: rawPackages.map((p) => ({
                packageId: toNumericId(p.PackageId),
                packageName: p.PackageName,
                shortName: String(p.PackageName || '').replace(/\s*Package$/i, ''),
                theme: p.Theme || 'purple',
            })),
        });
    } catch (error) {
        logger.error(`Error fetching content access: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to fetch content access mappings' });
    }
};

export const saveContentAccess = async (req, res) => {
    try {
        const body = req.body || {};
        const packageId = toNullableInt(body.packageId);
        if (!packageId) {
            return res.status(400).json({ success: false, message: 'Package selection is required.' });
        }

        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 13);
        request.input('SubAction', sql.Int, 1);
        request.input('PackageId', sql.Int, packageId);
        request.input('AccessType', sql.VarChar(50), body.accessLevel || 'Full Access');
        request.input('EBookCountOverride', sql.Int, toNullableInt(body.ebooksMapped));
        request.input('AudioCountOverride', sql.Int, toNullableInt(body.audiobooksMapped));
        request.input('IsActive', sql.Bit, toNullableBit(body.active) ?? 1);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        res.status(200).json({ success: Boolean(result.recordset?.[0]?.Success), message: 'Content access mapping saved.' });
    } catch (error) {
        logger.error(`Error saving content access: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to save content access' });
    }
};

export const toggleContentAccessStatus = async (req, res) => {
    try {
        const packageId = toNullableInt(req.params.packageId);
        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 13);
        request.input('SubAction', sql.Int, 2);
        request.input('PackageId', sql.Int, packageId);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        res.status(200).json({ success: Boolean(result.recordset?.[0]?.Success), message: 'Content access toggled.' });
    } catch (error) {
        logger.error(`Error toggling content access: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to toggle content access' });
    }
};

export const deleteContentAccess = async (req, res) => {
    try {
        const packageId = toNullableInt(req.params.packageId);
        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 13);
        request.input('SubAction', sql.Int, 3);
        request.input('PackageId', sql.Int, packageId);

        const result = await request.execute('dbo.EV_AdminManagePackages');
        res.status(200).json({ success: Boolean(result.recordset?.[0]?.Success), message: 'Content access mapping deactivated.' });
    } catch (error) {
        logger.error(`Error deleting content access: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to remove content access' });
    }
};

export const toggleAccessMatrixPermission = async (req, res) => {
    try {
        const { kind, itemId, packageId, allowFlag } = req.body || {};
        const isEbook = kind === 'ebook';

        const request = (await createConnectedRequest());
        request.input('ActionType', sql.Int, 13);
        request.input('SubAction', sql.Int, isEbook ? 4 : 5);
        request.input('PackageId', sql.Int, toNullableInt(packageId));
        if (isEbook) {
            request.input('EBookId', sql.Int, toNullableInt(itemId));
            request.input('AllowDownload', sql.Bit, toNullableBit(allowFlag));
        } else {
            request.input('ChapterId', sql.Int, toNullableInt(itemId));
            request.input('AllowOffline', sql.Bit, toNullableBit(allowFlag));
        }

        const result = await request.execute('dbo.EV_AdminManagePackages');
        res.status(200).json({ success: Boolean(result.recordset?.[0]?.Success), message: 'Permission matrix updated.' });
    } catch (error) {
        logger.error(`Error updating matrix permission: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to update matrix permission' });
    }
};

// =========================================================================================
// MEDIA STREAMING / PREVIEW (PDFs, MP3 Audio, Cover Images)
// =========================================================================================

export const streamPackageMedia = async (req, res) => {
    try {
        const kind = String(req.params.kind || '').toLowerCase();
        const targetId = toNullableInt(req.params.id);
        if (!targetId) {
            return res.status(400).json({ success: false, message: 'Invalid media ID' });
        }

        let filePath = null;
        if (kind === 'cover') {
            const r = await (await createConnectedRequest()).input('ActionType', sql.Int, 2).input('PackageId', sql.Int, targetId).execute('dbo.EV_AdminManagePackages');
            filePath = r.recordsets?.[0]?.[0]?.CoverImagePath;
        } else if (kind === 'ebook') {
            const r = await (await createConnectedRequest()).input('ActionType', sql.Int, 4).input('PageNumber', sql.Int, 1).input('PageSize', sql.Int, 1000).execute('dbo.EV_AdminManagePackages');
            const match = (r.recordsets?.[1] || []).find((x) => sameId(x.EBookId, targetId));
            filePath = match?.PdfFilePath;
        } else if (kind === 'audio') {
            const r = await (await createConnectedRequest()).input('ActionType', sql.Int, 6).input('PageNumber', sql.Int, 1).input('PageSize', sql.Int, 1000).execute('dbo.EV_AdminManagePackages');
            const match = (r.recordsets?.[1] || []).find((x) => sameId(x.ChapterId, targetId));
            filePath = match?.AudioUrlPath;
        }

        if (!filePath || !(await canAccessPathQuickly(filePath))) {
            return res.status(404).json({ success: false, message: 'Media file not found on storage.' });
        }

        res.sendFile(path.resolve(filePath));
    } catch (error) {
        logger.error(`Error streaming package media: ${error.message}`, { error });
        res.status(500).json({ success: false, message: 'Failed to load media file' });
    }
};
