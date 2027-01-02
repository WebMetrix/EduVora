import express from 'express';
import path from 'path';
import multer from 'multer';
import {
    resolvePackageUploadDir,
    getPackagesList,
    getPackageDetails,
    savePackage,
    togglePackageField,
    duplicatePackage,
    deletePackage,
    getEbooksList,
    saveEbook,
    toggleEbookField,
    duplicateEbook,
    deleteEbook,
    convertEbookToAudio,
    getAudioBooksList,
    saveAudioBook,
    toggleAudioBookField,
    duplicateAudioBook,
    deleteAudioBook,
    convertChapterAudio,
    getPackageMappings,
    savePackageMappings,
    toggleMappingStatus,
    bulkToggleMappings,
    deleteMapping,
    getPricingAndOffers,
    updatePackagePricing,
    togglePackagePricingStatus,
    resetPackagePricing,
    saveOffer,
    toggleOfferStatus,
    deleteOffer,
    getContentAccess,
    saveContentAccess,
    toggleContentAccessStatus,
    deleteContentAccess,
    toggleAccessMatrixPermission,
    streamPackageMedia,
} from '../../controllers/admin/packageController.js';
import { isLoggedIn, isAdmin } from '../../middlewares/authMiddleware.js';
import { scanStorage } from '../../middlewares/scanStorage.js';
import logger from '../../utils/logger.js';

const router = express.Router();

// Protect all admin package management routes with JWT auth + RoleID 1 check
router.use(isLoggedIn, isAdmin);

const buildStorage = (subFolder, prefix) =>
    multer.diskStorage({
        destination: async (req, file, cb) => {
            try {
                const dir = await resolvePackageUploadDir(subFolder);
                cb(null, dir);
            } catch (err) {
                cb(err);
            }
        },
        filename: (req, file, cb) => {
            const ext = path.extname(file.originalname || '') || '';
            const safeBase = path
                .basename(file.originalname || prefix, ext)
                .replace(/[^a-zA-Z0-9_-]+/g, '_')
                .slice(0, 48);
            cb(null, `${prefix}_${Date.now()}_${safeBase}${ext}`);
        },
    });

const uploadCover = multer({
    storage: scanStorage({
        storage: buildStorage('covers', 'pkg_cover'),
        allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
        maxBytes: 2 * 1024 * 1024,
    }),
    limits: { fileSize: 2 * 1024 * 1024 },
});

const uploadPdf = multer({
    storage: scanStorage({
        storage: buildStorage('ebooks', 'ebook'),
        allowedTypes: ['application/pdf'],
        maxBytes: 50 * 1024 * 1024,
    }),
    limits: { fileSize: 50 * 1024 * 1024 },
});

const uploadAudio = multer({
    storage: scanStorage({
        storage: buildStorage('AudioBooks', 'audiobook'),
        allowedTypes: ['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/wav', 'audio/vnd.wave'],
        maxBytes: 200 * 1024 * 1024,
    }),
    limits: { fileSize: 200 * 1024 * 1024 },
});

const optionalUpload = (uploader, fieldName) => (req, res, next) => {
    const contentType = req.headers['content-type'] || '';
    if (contentType.includes('multipart/form-data')) {
        return uploader.single(fieldName)(req, res, (err) => {
            if (err) {
                logger.error(`[PackageUpload] Upload failed for "${fieldName}": ${err.message}`, { error: err });
                return res.status(400).json({ success: false, message: err.message || 'File upload failed' });
            }
            return next();
        });
    }
    return next();
};

// Media preview / streaming endpoints
router.get('/media/:kind/:id', streamPackageMedia);

// Tab 2: EBook Management
router.get('/ebooks/list', getEbooksList);
router.post('/ebooks', optionalUpload(uploadPdf, 'pdfFile'), saveEbook);
router.put('/ebooks/:ebookId', optionalUpload(uploadPdf, 'pdfFile'), saveEbook);
router.patch('/ebooks/:ebookId/toggle', toggleEbookField);
router.post('/ebooks/:ebookId/duplicate', duplicateEbook);
router.post('/ebooks/:ebookId/convert-audio', convertEbookToAudio);
router.delete('/ebooks/:ebookId', deleteEbook);

// Tab 3: Audio Book Management
router.get('/audiobooks/list', getAudioBooksList);
router.post('/audiobooks', optionalUpload(uploadAudio, 'audioFile'), saveAudioBook);
router.put('/audiobooks/:chapterId', optionalUpload(uploadAudio, 'audioFile'), saveAudioBook);
router.patch('/audiobooks/:chapterId/toggle', toggleAudioBookField);
router.post('/audiobooks/:chapterId/duplicate', duplicateAudioBook);
router.post('/audiobooks/:chapterId/convert', convertChapterAudio);
router.delete('/audiobooks/:chapterId', deleteAudioBook);

// Tab 4: Package Product Mapping
router.get('/mappings/list', getPackageMappings);
router.post('/mappings', savePackageMappings);
router.patch('/mappings/bulk-toggle', bulkToggleMappings);
router.patch('/mappings/:mappingId/toggle', toggleMappingStatus);
router.delete('/mappings/:mappingId', deleteMapping);

// Tab 5: Pricing & Offers
router.get('/pricing/list', getPricingAndOffers);
router.put('/pricing/:packageId', updatePackagePricing);
router.patch('/pricing/:packageId/toggle', togglePackagePricingStatus);
router.delete('/pricing/:packageId', resetPackagePricing);
router.post('/offers', saveOffer);
router.put('/offers/:offerId', saveOffer);
router.patch('/offers/:offerId/toggle', toggleOfferStatus);
router.delete('/offers/:offerId', deleteOffer);

// Tab 6: Content Access Management
router.get('/access/list', getContentAccess);
router.post('/access', saveContentAccess);
router.patch('/access/matrix', toggleAccessMatrixPermission);
router.patch('/access/:packageId/toggle', toggleContentAccessStatus);
router.delete('/access/:packageId', deleteContentAccess);

// Tab 1: Packages CRUD (keep parameterized /:packageId routes at the end)
router.get('/', getPackagesList);
router.post('/', optionalUpload(uploadCover, 'coverImage'), savePackage);
router.get('/:packageId', getPackageDetails);
router.put('/:packageId', optionalUpload(uploadCover, 'coverImage'), savePackage);
router.patch('/:packageId/toggle', togglePackageField);
router.post('/:packageId/duplicate', duplicatePackage);
router.delete('/:packageId', deletePackage);

export default router;
