import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool, { sql } from "../config/db.js";
import "dotenv/config"
import { OAuth2Client } from 'google-auth-library';
import crypto from 'crypto';
import logger from '../utils/logger.js';
import { t } from '../utils/translation.js';
import { decryptUserId } from '../utils/encryption.js';
import { sendEmail } from '../services/emailService.js';
import EmailEvents from '../utils/emailEvents.js';
import CryptoJS from "crypto-js"; // Import CryptoJS for decryption
import "dotenv/config"; // Load environment variables from .env file

// Resolve portal redirect URL from env by RoleID (1 = Admin, 2 = Support, 3 = User)
const getPortalRedirectUrl = (roleId) => {
    const numericRole = Number(roleId);
    if (numericRole === 1) return (process.env.ADMIN_PORTAL_URL || '').trim();
    if (numericRole === 2) return (process.env.SUPPORT_PORTAL_URL || '').trim();
    return (process.env.FRONTEND_URL || '').trim();
};

// Initialize the Google Client
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Helper to generate a unique username from email (bounded safely to VARCHAR(50))
const generateUniqueUsername = async (emailAddress) => {
    const rawPrefix = String(emailAddress || 'user').split('@')[0];
    const sanitized = rawPrefix.replace(/[^a-zA-Z0-9._-]/g, '');
    const baseUsername = (sanitized || 'user').slice(0, 38);
    let username = baseUsername;

    for (let attempt = 0; attempt < 15; attempt += 1) {
        const request = pool.request();
        request.input('Username', sql.VarChar(50), username);
        request.output('IsAvailable', sql.Bit);

        const result = await request.execute('dbo.EV_CheckUsernameAvailability');
        const isAvailable = result.output.IsAvailable;

        if (isAvailable === true || isAvailable === 1) {
            return username;
        }
        username = `${baseUsername}${Math.floor(1000 + Math.random() * 9000)}`;
    }

    return `${baseUsername.slice(0, 34)}${Date.now().toString().slice(-6)}`;
};

// Register User
export const registerUser = async (req, res) => {
    // #swagger.tags = ['Auth']
    let { fullName, emailAddress, mobileNumber, password, referralCode } = req.body;

    try {
        // 1. Generate core identifiers
        const userUUID = crypto.randomUUID();
        const derivedUsername = await generateUniqueUsername(emailAddress);
        // const derivedUserID = 'USR-' + crypto.randomBytes(4).toString('hex').toUpperCase();
        const year = new Date().getFullYear();
        const random = Math.floor(1000 + Math.random() * 9000); // Random 4-digit number
        const derivedUserID = `EV-${year}-${random}`;

        // NEW: decode the referal code 
        let sponsorUserId = null;
        if (referralCode) {
            sponsorUserId = decryptUserId(referralCode);
        }

        // 2. Hash Password
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);

        // 3. Pre-sign JWT (since we already generated the UUID)
        let token = jwt.sign({ id: userUUID, email: emailAddress, role: 3 }, process.env.JWT_SECRET, { expiresIn: '1d' });
        // let dbSessionId = crypto.randomUUID();
        const sessionId = token.slice(-30);

        // 4. Execute Stored Procedure
        const request = pool.request();
        request.input('UUID', sql.VarChar(36), userUUID);
        request.input('FullName', sql.VarChar(100), fullName);
        request.input('EmailAddress', sql.VarChar(150), emailAddress);
        request.input('MobileNumber', sql.VarChar(20), mobileNumber || null);
        request.input('Password', sql.VarChar(255), hash);
        request.input('ReferralCode', sql.VarChar(50), sponsorUserId);
        request.input('SessionId', sql.VarChar(255), sessionId);
        request.input('SignupMethod', sql.VarChar(50), '1');    // 1 = Standard
        request.input('UserID', sql.VarChar(100), derivedUserID);
        request.input('Username', sql.VarChar(50), derivedUsername);
        request.input('RoleID', sql.Int, 3); // 3 = User (Tb_RoleTypeDesc)

        request.output('Result', sql.Int);

        const result = await request.execute('dbo.EV_CreateUser');
        const procResult = result.output.Result;

        // 5. Handle SP Outputs
        if (procResult === -1) {
            logger.warn(`REGISTER REJECTED (duplicate email/mobile): ${emailAddress}`);
            return res.status(400).send({ message: t('api.auth.userExists') });
        }
        if (procResult === -2) {
            logger.warn(`REGISTER REJECTED (username/userId taken): ${derivedUsername} / ${derivedUserID}`);
            return res.status(400).send({ message: t('api.auth.usernameTaken') });
        }
        if (procResult === -3) {
            logger.warn(`REGISTER REJECTED (invalid/missing referral): ${emailAddress}`);
            return res.status(400).send({ message: t('api.auth.invalidReferral') });
        }
        if (procResult === 0) {
            logger.error(`REGISTER FAILED (SP returned 0): ${emailAddress}`);
            return res.status(500).send({ message: t('api.auth.systemError') });
        }

        logger.info(`User registered: ${derivedUserID} (${emailAddress}), sponsor=${sponsorUserId || 'NONE'}`);

        // 6. Respond on Success (Result === 1)
        res.status(200).send({ message: t('api.auth.registerSuccess') });

        // 7. Send Welcome Email asynchronously
        sendEmail({
            eventId: EmailEvents.WELCOME,
            to: emailAddress,
            replacements: { FullName: fullName }
        }).catch(err => logger.error(`Failed to send Welcome Email to ${emailAddress}: ${err.message}`));

        // 8. If registered under a sponsor, notify the sponsor
        if (sponsorUserId) {
            (async () => {
                try {
                    const spReq = pool.request();
                    spReq.input('UserID', sql.VarChar(100), sponsorUserId);
                    const spRes = await spReq.execute('dbo.EV_GetSponsorDetails');

                    if (spRes.recordset && spRes.recordset.length > 0) {
                        const sponsor = spRes.recordset[0];
                        if (sponsor.EmailAddress) {
                            sendEmail({
                                eventId: EmailEvents.REFERRAL_REGISTERED,
                                to: sponsor.EmailAddress,
                                replacements: {
                                    FullName: sponsor.FullName,
                                    ReferralName: fullName,
                                    ReferralUserId: derivedUserID,
                                    ReferralRegistrationDate: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
                                    ReferralLevel: 'Level 1 (Direct)',
                                    ReferralStatus: 'Active'
                                }
                            }).catch(err => logger.error(`Failed to send Referral Registered email to sponsor ${sponsor.EmailAddress}: ${err.message}`));
                        }
                    }
                } catch (spErr) {
                    logger.warn(`Could not lookup sponsor to send referral notification: ${spErr.message}`);
                }
            })();
        }

    } catch (err) {
        logger.error(`REGISTER ERROR: ${err.message}`, { stack: err.stack });
        res.status(400).send({ message: t('api.auth.generalError') });
    }
};

// Logout User
export const logoutUser = async (req, res) => {
    // #swagger.tags = ['Auth']
    try {
        if (req.user && req.user.id) {

            // 1. Fetch current SessionId to pass to the Audit Log
            const sessionReq = pool.request();
            sessionReq.input('UUID', sql.VarChar(36), req.user.id);

            // 2. Update Audit Log (ActionType '2' = Logout)
            if (req.body.sessionId) {
                const auditReq = pool.request();
                auditReq.input('UUID', sql.VarChar(36), req.user.id);
                auditReq.input('SessionId', sql.VarChar(255), req.body.sessionId);
                auditReq.input('MacID', sql.VarChar(255), req.socket.remoteAddress);
                auditReq.input('ActionType', sql.VarChar(10), '2');
                await auditReq.execute('dbo.EV_InsertLogUserSession');
            }
        }
        // res.clearCookie('token', { sameSite: 'lax', secure: process.env.NODE_ENV === 'production' });
        // res.clearCookie('token', { sameSite: 'none', secure: true });
        // res.redirect('/login');
        const isProduction = process.env.NODE_ENV === 'production';
        res.clearCookie('token', {
            sameSite: isProduction ? 'none' : 'lax',
            secure: isProduction
        });
        res.status(200).send({ message: t('api.auth.logoutSuccess') });
    } catch (err) {
        logger.error(`LOGOUT ERROR: ${err.message}`, { stack: err.stack });
        res.status(500).send({ message: t('api.auth.logoutError') });
    }
};

// Login User
export const loginUser = async (req, res) => {
    // #swagger.tags = ['Auth']
    let { emailAddress, password } = req.body;

    try {
        // 1. Execute Login Stored Procedure
        const request = pool.request();
        request.input('Email', sql.VarChar(150), emailAddress);
        request.output('Result', sql.Int);

        const result = await request.execute('dbo.EV_LogIn');
        const procResult = result.output.Result;

        // 2. Handle SP Outputs
        if (procResult === -1) {
            logger.warn(`LOGIN FAILED (user not found): ${emailAddress}`);
            return res.status(400).send({ message: t('api.auth.userNotFound') });
        }
        if (procResult === -2) {
            logger.warn(`LOGIN BLOCKED (inactive account): ${emailAddress}`);
            return res.status(403).send({ message: t('api.auth.inactiveAccount') });
        }

        // 3. User found, validate password
        const user = result.recordset[0];

        // Decrypt the password received from the frontend
        const bytes = CryptoJS.AES.decrypt(req.body.password, process.env.CRYPTO_SECRET);
        const decryptedPassword = bytes.toString(CryptoJS.enc.Utf8);

        const isMatch = await bcrypt.compare(decryptedPassword, user.Password); // Compare decrypted password with hashed password in DB

        if (!isMatch) {
            logger.warn(`LOGIN FAILED (invalid credentials): ${emailAddress}`);
            return res.status(400).send({ message: t('api.auth.invalidCredentials') });
        }

        // 4. Sign JWT 
        let token = jwt.sign({ id: user.UUID, email: user.EmailAddress, role: user.RoleID }, process.env.JWT_SECRET, { expiresIn: '1d' });
        const sessionId = token.slice(-30);
        const macId = req.socket.remoteAddress;
        // let dbSessionId = crypto.randomUUID();

        // 5. Insert Audit Log (ActionType '1' = Login)
        const auditReq = pool.request();
        auditReq.input('UUID', sql.VarChar(36), user.UUID);
        auditReq.input('SessionId', sql.VarChar(255), sessionId);
        auditReq.input('MacID', sql.VarChar(255), macId);
        auditReq.input('ActionType', sql.VarChar(10), '1');
        await auditReq.execute("EV_InsertLogUserSession");

        // 7. Set Cookie & Respond
        const isProduction = process.env.NODE_ENV === 'production';
        res.cookie('token', token, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? 'none' : 'lax',
            // secure: true,
            // sameSite: 'none',
            // secure: false,            
            // secure: process.env.NODE_ENV === 'production',
            // sameSite: 'lax',
            maxAge: 24 * 60 * 60 * 1000
        });

        const redirectUrl = getPortalRedirectUrl(user.RoleID);
        logger.info(`User logged in: ${user.UserID} (${user.EmailAddress}), role=${user.RoleID}`);

        res.send({
            message: t('api.auth.loginSuccess'), token, sessionId, redirectUrl, user: {
                id: user.UUID, name: user.FullName, email: user.EmailAddress, username: user.Username, role: user.RoleID
            }
        });

    } catch (err) {
        logger.error(`LOGIN ERROR: ${err.message}`, { stack: err.stack });
        res.status(500).send({ message: t('api.auth.loginError') });
    }
};

// Google Auth (Handles both Login & Register via Stored Procedures)
export const googleAuthUser = async (req, res) => {
    // #swagger.tags = ['Auth']
    const { credential, referralCode, mode } = req.body || {}; // The token string from Google, optional referral code, and auth mode ('login' | 'register')

    if (!credential) {
        return res.status(400).send({ message: t('api.auth.googleError') });
    }

    try {
        // 1. Verify the Google Token
        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        const emailAddress = payload?.email ? String(payload.email).trim() : '';

        if (!emailAddress) {
            return res.status(400).send({ message: t('api.auth.googleNoEmail') });
        }

        const fullName = String(payload?.name || emailAddress.split('@')[0] || 'EduVora User')
            .trim()
            .slice(0, 100);

        // 2. Try to Log the user in using the SP
        const loginReq = pool.request();
        loginReq.input('Email', sql.VarChar(150), emailAddress);
        loginReq.output('Result', sql.Int);

        const loginResult = await loginReq.execute('dbo.EV_LogIn');
        const loginStatus = loginResult.output.Result;

        let user;
        // let dbSessionId = crypto.randomUUID(); // Generate session ID for Google user

        if (loginStatus === 1) {
            // USER EXISTS: Set user data from the login SP result
            user = loginResult.recordset[0];

        } else if (loginStatus === -1) {
            // USER DOES NOT EXIST: Referral is strictly mandatory for registration
            const cleanReferralCode = typeof referralCode === 'string' ? referralCode.trim() : '';

            if (!cleanReferralCode) {
                logger.warn(`GOOGLE AUTH BLOCKED (unregistered without referral): ${emailAddress}, mode=${mode || 'login'}`);
                if (mode === 'register') {
                    return res.status(400).send({
                        code: t('api.auth.googleCodes.referralRequired'),
                        message: t('api.auth.referralRequired'),
                    });
                }
                return res.status(404).send({
                    code: t('api.auth.googleCodes.userNotRegistered'),
                    message: t('api.auth.googleNotRegistered'),
                });
            }

            const sponsorUserId = decryptUserId(cleanReferralCode);
            if (!sponsorUserId) {
                logger.warn(`GOOGLE AUTH REJECTED (invalid referral decryption): ${emailAddress}`);
                return res.status(400).send({
                    code: t('api.auth.googleCodes.invalidReferral'),
                    message: t('api.auth.invalidReferral'),
                });
            }

            // Create user using the EV_CreateUser SP with verified referral sponsor
            const userUUID = crypto.randomUUID();
            const derivedUsername = await generateUniqueUsername(emailAddress);
            const year = new Date().getFullYear();
            const random = Math.floor(1000 + Math.random() * 9000); // Random 4-digit number
            const derivedUserID = `EV-${year}-${random}`;
            // Generate a random dummy password for Google users so they can't login via standard form
            const dummyPassword = crypto.randomBytes(16).toString('hex');
            const salt = await bcrypt.genSalt(10);
            const hash = await bcrypt.hash(dummyPassword, salt);

            const createReq = pool.request();
            createReq.input('UUID', sql.VarChar(36), userUUID);
            createReq.input('FullName', sql.VarChar(100), fullName);
            createReq.input('EmailAddress', sql.VarChar(150), emailAddress);
            createReq.input('MobileNumber', sql.VarChar(20), null);
            createReq.input('Password', sql.VarChar(255), hash);
            createReq.input('ReferralCode', sql.VarChar(50), sponsorUserId);
            createReq.input('SessionId', sql.VarChar(255), null);
            createReq.input('SignupMethod', sql.VarChar(50), '2'); // 2 = Google
            createReq.input('UserID', sql.VarChar(100), derivedUserID);
            createReq.input('Username', sql.VarChar(50), derivedUsername);
            createReq.input('RoleID', sql.Int, 3); // 3 = User (Tb_RoleTypeDesc)
            createReq.output('Result', sql.Int);

            const createResult = await createReq.execute('dbo.EV_CreateUser');
            const createStatus = createResult.output.Result;

            if (createStatus === -1) return res.status(400).send({ message: t('api.auth.userExists') });
            if (createStatus === -2) return res.status(400).send({ message: t('api.auth.usernameTaken') });
            if (createStatus === -3) {
                return res.status(400).send({
                    code: t('api.auth.googleCodes.invalidReferral'),
                    message: t('api.auth.invalidReferral'),
                });
            }
            if (createStatus !== 1) {
                return res.status(500).send({ message: t('api.auth.googleError') });
            }

            // Set user object structure to match what login requires downstream
            user = {
                UUID: userUUID,
                FullName: fullName,
                EmailAddress: emailAddress,
                Username: derivedUsername,
                RoleID: 3
            };
        } else if (loginStatus === -2) {
            return res.status(403).send({ message: t('api.auth.inactiveAccount') });
        } else {
            return res.status(500).send({ message: t('api.auth.googleError') });
        }

        // 3. Sign JWT for the user (whether newly created or existing)
        let token = jwt.sign({ id: user.UUID, email: user.EmailAddress, role: user.RoleID }, process.env.JWT_SECRET, { expiresIn: '1d' });
        const sessionId = token.slice(-30);
        const macId = req.socket.remoteAddress;
        logger.info(`Google auth login: ${user.EmailAddress}, role=${user.RoleID}, ip=${macId || 'unknown'}`);
        // 5. Insert Audit Log (ActionType '1' = Login)
        const auditReq = pool.request();
        auditReq.input('UUID', sql.VarChar(36), user.UUID);
        auditReq.input('SessionId', sql.VarChar(255), sessionId);
        auditReq.input('MacID', sql.VarChar(255), macId);
        auditReq.input('ActionType', sql.VarChar(10), '1');
        await auditReq.execute("EV_InsertLogUserSession");

        // 6. Set Cookie & Respond
        const isProduction = process.env.NODE_ENV === 'production';
        res.cookie('token', token, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? 'none' : 'lax',
            // secure: true,
            // sameSite: 'none',
            // secure: process.env.NODE_ENV === 'production',
            // sameSite: 'lax',
            maxAge: 24 * 60 * 60 * 1000
        });

        const redirectUrl = getPortalRedirectUrl(user.RoleID);

        res.status(200).send({
            message: t('api.auth.googleSuccess'), token, sessionId, redirectUrl, user: {
                id: user.UUID,
                name: user.FullName,
                email: user.EmailAddress,
                username: user.Username,
                role: user.RoleID
            }
        });

    } catch (err) {
        logger.error(`GOOGLE AUTH ERROR: ${err.message}`, { stack: err.stack });
        res.status(500).send({ message: t('api.auth.googleAuthFailed') });
    }
}