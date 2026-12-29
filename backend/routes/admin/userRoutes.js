import express from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import pool, { sql } from '../../config/db.js';
import {
    getUsersList,
    getUserLookups,
    getUserDetails,
    createUser,
    updateUser,
    updateUserPicture,
    getKycSubmissions,
    updateKycStatus,
    getKycDocumentFile,
    exportUsersOrKyc,
} from '../../controllers/admin/userController.js';
import { isLoggedIn, isAdmin } from '../../middlewares/authMiddleware.js';
import { canReachUncHost } from '../../utils/invoicePathResolver.js';
import { scanStorage } from '../../middlewares/scanStorage.js';

const router = express.Router();

// Protect all admin user management routes with JWT auth + RoleID 1 check
router.use(isLoggedIn, isAdmin);

// Multer configuration for admin avatar upload (resolves target user UUID cleanly)
const avatarStorage = multer.diskStorage({
    destination: async (req, file, cb) => {
        try {
            const pathReq = pool.request();
            pathReq.input('DocumentType', sql.VarChar(100), 'Profile');
            const pathRes = await pathReq.execute('dbo.EV_GetFileRepositoryPath');
            const baseUploadPath = pathRes.recordset?.[0]?.path || process.env.PROFILE_AVATAR_PATH;

            if (!baseUploadPath) {
                return cb(new Error('Profile repository path not configured in DB'));
            }

            // Fail fast if UNC host is unreachable from the current server
            const uncMatch = String(baseUploadPath).match(/^\\\\([^\\]+)\\/);
            if (uncMatch && !(await canReachUncHost(uncMatch[1]))) {
                return cb(new Error('File repository share is currently unreachable'));
            }

            const detailReq = pool.request();
            detailReq.input('ActionType', sql.Int, 2);
            detailReq.input('UserIdentifier', sql.NVarChar(150), req.params.identifier);
            const detailRes = await detailReq.execute('dbo.EV_AdminManageUsers');
            const userUuid = detailRes.recordsets?.[0]?.[0]?.UUID;

            if (!userUuid) {
                return cb(new Error('Target user not found'));
            }

            const finalUploadPath = path.join(baseUploadPath, userUuid);
            if (!fs.existsSync(finalUploadPath)) {
                fs.mkdirSync(finalUploadPath, { recursive: true });
            } else {
                for (const existing of fs.readdirSync(finalUploadPath)) {
                    if (existing.startsWith('Display_Picture')) {
                        fs.unlinkSync(path.join(finalUploadPath, existing));
                    }
                }
            }
            cb(null, finalUploadPath);
        } catch (err) {
            cb(err);
        }
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname || '.jpg') || '.jpg';
        cb(null, `Display_Picture${ext}`);
    },
});

// const uploadAvatar = multer({
//     storage: avatarStorage,
//     limits: { fileSize: 2 * 1024 * 1024 },
//     fileFilter: (req, file, cb) => {
//         if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') {
//             cb(null, true);
//         } else {
//             cb(new Error('Only JPG and PNG images are allowed'), false);
//         }
//     },
// });

const uploadAvatar = multer({
    storage: scanStorage({
        storage: avatarStorage,
        allowedTypes: ['image/jpeg', 'image/png'],
        maxBytes: 2 * 1024 * 1024,
    }),
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') {
            cb(null, true);
        } else {
            cb(new Error('Only JPG and PNG images are allowed'), false);
        }
    },
});

const optionalAvatarUpload = (req, res, next) => {
    const contentType = req.headers['content-type'] || '';
    if (contentType.includes('multipart/form-data')) {
        return uploadAvatar.single('profileImage')(req, res, (err) => {
            if (err) {
                return res.status(400).json({ message: err.message || 'Avatar upload failed' });
            }
            return next();
        });
    }
    return next();
};

// Reference lookup masters (Roles, Genders, Packages, AccountTypes, KYC Masters, Directory)
router.get('/lookups', getUserLookups);

// Export filtered or selected Users (tabMode=1) / KYC Submissions (tabMode=2)
router.get('/export', exportUsersOrKyc);

// KYC Verification endpoints (registered before /:identifier param routes)
router.get('/kyc', getKycSubmissions);
router.patch('/kyc/:uuid/status', updateKycStatus);
router.get('/kyc/:uuid/document/:docType', getKycDocumentFile);

// Users CRUD endpoints
router.get('/', getUsersList);
router.post('/', createUser);
router.get('/:identifier', getUserDetails);
router.put('/:identifier/picture', (req, res, next) => {
    uploadAvatar.single('profileImage')(req, res, (err) => {
        if (err) {
            return res.status(400).json({ message: err.message || 'Avatar upload failed' });
        }
        return next();
    });
}, updateUserPicture);
router.put('/:identifier', optionalAvatarUpload, updateUser);

export default router;
