import jwt from 'jsonwebtoken';
import logger from '../utils/logger.js';
import { t } from '../utils/translation.js';
import "dotenv/config";

export const isLoggedIn = (req, res, next) => {
    const authHeader = req.headers?.authorization || '';
    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    const cookieToken = req.cookies?.token;
    const token =
        (cookieToken && cookieToken !== 'null' && cookieToken !== 'undefined' ? cookieToken : null) ||
        (bearerToken && bearerToken !== 'null' && bearerToken !== 'undefined' ? bearerToken : null);

    if (!token) {
        return res.status(401).send({ message: t('api.auth.missingToken') });
    }

    try {
        let data = jwt.verify(token, process.env.JWT_SECRET);
        req.user = data;
        next();
    } catch (err) {
        return res.status(401).send({ message: t('api.auth.generalError') });
    }
};

// Restrict admin routes to RoleID = 1 (Admin)
export const isAdmin = (req, res, next) => {
    if (!req.user || Number(req.user.role) !== 1) {
        return res.status(403).send({ message: 'Forbidden: Admin access required' });
    }
    next();
};
