import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import bcrypt from 'bcrypt';
import pool, { sql } from '../../config/db.js';
import logger from '../../utils/logger.js';
import { sendEmail } from '../../services/emailService.js';
import EmailEvents from '../../utils/emailEvents.js';
import { encryptUserId, decryptUserId, decryptData } from '../../utils/encryption.js';
import { canAccessPathQuickly } from '../../utils/invoicePathResolver.js';
import { buildAvatarUrl } from '../../utils/avatarUrl.js';

const toNullableInt = (val) => {
    if (val === undefined || val === null || val === '' || val === 'all') return null;
    const parsed = parseInt(val, 10);
    return Number.isNaN(parsed) ? null : parsed;
};

const toNullableDate = (val) => {
    if (!val) return null;
    const str = String(val).trim();
    const ddmmyyyy = str.match(/^(\d{2})[/-](\d{2})[/-](\d{4})$/);
    if (ddmmyyyy) {
        const [, dd, mm, yyyy] = ddmmyyyy;
        const parsed = new Date(`${yyyy}-${mm}-${dd}T00:00:00.000Z`);
        return Number.isNaN(parsed.getTime()) ? null : parsed;
    }
    const parsed = new Date(str);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const formatDateOnly = (dateVal) => {
    if (!dateVal) return '';
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const formatDateInput = (dateVal) => {
    if (!dateVal) return '';
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return '';
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const yyyy = d.getUTCFullYear();
    return `${dd}/${mm}/${yyyy}`;
};

const formatTimeOnly = (dateVal) => {
    if (!dateVal) return '';
    const d = new Date(dateVal);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
};

const formatDateTime = (dateVal) => {
    if (!dateVal) return '-';
    const d = formatDateOnly(dateVal);
    const t = formatTimeOnly(dateVal);
    return d ? `${d}, ${t}` : '-';
};

const safeDecrypt = (val) => {
    if (!val) return '';
    try {
        const dec = decryptData(val);
        return dec || String(val);
    } catch {
        return String(val);
    }
};

const buildReferralLink = (userId) => {
    if (!userId) return '';
    const refCode = encryptUserId(userId);
    const base = String(process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/+$/, '');
    return `${base}/register?ref=${encodeURIComponent(refCode)}`;
};

const deriveInitials = (name = '') => {
    const parts = String(name || 'U').trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return (parts[0]?.slice(0, 2) || 'U').toUpperCase();
};

const generateUniqueUsername = async (emailAddress) => {
    let base = String(emailAddress || 'user').split('@')[0].replace(/[^a-zA-Z0-9._-]/g, '') || 'user';
    base = base.slice(0, 38);
    let candidate = base;
    for (let attempt = 0; attempt < 10; attempt += 1) {
        const reqPool = pool.request();
        reqPool.input('Username', sql.VarChar(50), candidate);
        reqPool.output('IsAvailable', sql.Bit);
        const res = await reqPool.execute('dbo.EV_CheckUsernameAvailability');
        if (res.output?.IsAvailable === true || res.output?.IsAvailable === 1) {
            return candidate;
        }
        candidate = `${base}${Math.floor(1000 + Math.random() * 9000)}`;
    }
    return `${base}${Date.now().toString().slice(-4)}`;
};

const formatAddressText = (row) =>
    [row.AddressLine1, row.AddressLine2, row.CityName, row.StateName, row.Pincode, row.Country]
        .filter((v) => v && String(v).trim())
        .join(', ');

const mapUserRow = (row) => {
    const fullName = row.FullName || row.UserID || 'User';
    const isActive = row.IsActive === true || row.IsActive === 1;
    const isEmailVerified = row.IsEmailVerified === true || row.IsEmailVerified === 1;
    const kycCode = Number(row.IsKYCVerified || 0);
    const referralCode = row.UserID ? encryptUserId(row.UserID) : '';

    return {
        uuid: row.UUID,
        id: row.UserID || row.UUID,
        userId: row.UserID || row.UUID,
        username: row.Username || '',
        name: fullName,
        fullName,
        initials: deriveInitials(fullName),
        email: row.EmailAddress || '',
        mobile: row.MobileNumber || '-',
        rawMobile: row.MobileNumber || '',
        roleId: Number(row.RoleID || 3),
        role: row.RoleName || 'User',
        statusCode: isActive ? 1 : 0,
        status: isActive ? 'Active' : 'Inactive',
        emailVerified: isEmailVerified,
        kycStatusCode: kycCode,
        packageId: row.ActivePackageId || null,
        package: row.ActivePackageName || '-',
        packagePrice: row.ActivePackagePrice ? Number(row.ActivePackagePrice) : 0,
        packagePurchaseDate: formatDateTime(row.PackagePurchaseDate),
        packageStatus: row.ActivePackageId
            ? (row.PackageIsActive === true || row.PackageIsActive === 1 ? 'Active' : 'Inactive')
            : '-',
        packageStatusCode: row.PackageIsActive === true || row.PackageIsActive === 1 ? 1 : 0,
        registrationDate: row.CreatedDate,
        date: formatDateOnly(row.CreatedDate),
        time: formatTimeOnly(row.CreatedDate),
        joinedDate: formatDateTime(row.CreatedDate),
        dob: formatDateOnly(row.DateOfBirth) || '-',
        dobInput: formatDateInput(row.DateOfBirth),
        gender: row.Gender || '-',
        rawGender: row.Gender || '',
        addressLine1: row.AddressLine1 || '',
        addressLine2: row.AddressLine2 || '',
        city: row.CityName || '',
        state: row.StateName || '',
        country: row.Country || '',
        pincode: row.Pincode || '',
        address: formatAddressText(row) || '-',
        notes: row.AboutNotes || '',
        referralId: row.SponsorUserID || '-',
        referredBy: row.SponsorUserID
            ? `${row.SponsorUserID}${row.SponsorName ? ` (${row.SponsorName})` : ''}`
            : 'Direct / System',
        referralCode,
        referralLink: buildReferralLink(row.UserID),
        referralCount: Number(row.ReferralCount ?? row.DirectReferralsCount ?? 0),
        avatar: buildAvatarUrl(row.ProfilePicturePath, fullName),
        rawAvatarPath: row.ProfilePicturePath || null,
    };
};

const getDocExtensionType = (filePath) => {
    if (!filePath) return null;
    const ext = path.extname(String(filePath)).toLowerCase();
    return ext === '.pdf' ? 'pdf' : 'image';
};

const mapKycRow = (row) => {
    const fullName = row.FullName || row.UserID || 'User';
    const statusId = Number(row.KYCStatusId || 1);
    const statusLabel = statusId === 2 ? 'Approved' : statusId === 3 ? 'Rejected' : 'Pending';
    const targetDate = row.ModifiedDate || row.SubmittedDate;

    return {
        id: row.KYCId,
        kycId: row.KYCId,
        uuid: row.UUID,
        userId: row.UserID || row.UUID,
        applicationId: row.ApplicationId || `KYC-${row.KYCId}`,
        name: fullName,
        initials: deriveInitials(fullName),
        email: row.EmailAddress || '',
        mobile: row.MobileNumber || '-',
        avatar: buildAvatarUrl(row.ProfilePicturePath, fullName),
        proofTypeId: row.IdentityTypeId,
        proofType: row.IdentityTypeName || 'Identity Proof',
        kycStatusId: statusId,
        status: statusLabel,
        rejectionReasonId: row.RejectionReasonId || null,
        rejectionReason: row.RejectionReason || '',
        remarks: row.RejectionReason || '-',
        documentNumber: safeDecrypt(row.IdentityProofNumber) || '-',
        panNumber: safeDecrypt(row.PanNumber) || '-',
        hasFrontDoc: Boolean(row.IdentityProofFrontPath),
        hasBackDoc: Boolean(row.IdentityProofBackPath),
        hasPanDoc: Boolean(row.PanCardPath),
        frontDocType: getDocExtensionType(row.IdentityProofFrontPath),
        backDocType: getDocExtensionType(row.IdentityProofBackPath),
        panDocType: getDocExtensionType(row.PanCardPath),
        registeredOn: formatDateTime(row.UserCreatedDate),
        submittedAt: targetDate,
        submissionDate: formatDateTime(targetDate),
        date: formatDateOnly(targetDate),
        time: formatTimeOnly(targetDate),
        dob: formatDateOnly(row.DateOfBirth) || '-',
        gender: row.Gender || '-',
        address: formatAddressText(row) || '-',
    };
};

// Action 1: View Users paginated list, global KPIs, Role & Package filters
export const getUsersList = async (req, res) => {
    try {
        const request = pool.request();
        request.input('ActionType', sql.Int, 1);
        request.input('StartDate', sql.DateTime, toNullableDate(req.query.startDate));
        request.input('EndDate', sql.DateTime, toNullableDate(req.query.endDate));
        request.input('RoleId', sql.Int, toNullableInt(req.query.roleId));
        request.input('StatusCode', sql.Int, toNullableInt(req.query.statusCode));
        request.input('PackageId', sql.Int, toNullableInt(req.query.packageId));
        request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);
        request.input('PageNumber', sql.Int, parseInt(req.query.page, 10) || 1);
        request.input('PageSize', sql.Int, parseInt(req.query.limit, 10) || 10);

        const result = await request.execute('dbo.EV_AdminManageUsers');
        const sets = result.recordsets || [];
        const rawStats = sets[0]?.[0] || {};
        const total = Number(sets[1]?.[0]?.TotalFiltered || 0);
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        res.status(200).json({
            stats: {
                total: Number(rawStats.TotalUsers || 0),
                endUsers: Number(rawStats.EndUsersCount || 0),
                supportUsers: Number(rawStats.SupportUsersCount || 0),
                adminUsers: Number(rawStats.AdminUsersCount || 0),
                inactiveUsers: Number(rawStats.InactiveUsersCount || 0),
            },
            users: (sets[2] || []).map(mapUserRow),
            roles: (sets[3] || []).map((r) => ({ id: r.RoleID, name: r.RoleName })),
            packages: (sets[4] || []).map((p) => ({
                id: p.PackageId,
                name: p.PackageName,
                price: Number(p.Price || 0),
            })),
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.max(1, Math.ceil(total / limit)),
            },
        });
    } catch (err) {
        logger.error(`ADMIN GET USERS ERROR: ${err.message}`, { stack: err.stack });
        res.status(500).json({ message: 'Failed to load users list' });
    }
};

// Action 8: Lookup masters for Add User, Edit User & KYC dropdowns
export const getUserLookups = async (req, res) => {
    try {
        const request = pool.request();
        request.input('ActionType', sql.Int, 8);
        const result = await request.execute('dbo.EV_AdminManageUsers');
        const sets = result.recordsets || [];

        res.status(200).json({
            roles: (sets[0] || []).map((r) => ({ id: r.RoleID, name: r.RoleName })),
            genders: (sets[1] || []).map((g) => ({ id: g.GenderID, name: g.GenderName })),
            packages: (sets[2] || []).map((p) => ({
                id: p.PackageId,
                name: p.PackageName,
                price: Number(p.Price || 0),
            })),
            accountTypes: (sets[3] || []).map((a) => ({ id: a.AccountTypeID, name: a.AccountTypeName })),
            kycStatuses: (sets[4] || []).map((s) => ({ id: s.KYCStatusId, name: s.StatusName })),
            identityTypes: (sets[5] || []).map((t) => ({
                id: t.IdentityTypeId ?? t.value,
                name: t.IdentityTypeName ?? t.label,
            })),
            rejectionReasons: (sets[6] || []).map((rr) => ({
                id: rr.RejectionReasonId,
                text: rr.ReasonText,
                type: rr.Type,
            })),
            directory: (sets[7] || []).map((u) => ({
                uuid: u.UUID,
                userId: u.UserID,
                name: u.FullName,
                email: u.EmailAddress,
                roleId: Number(u.RoleID || 3),
                role: u.RoleName || 'User',
                isActive: u.IsActive === true || u.IsActive === 1,
            })),
        });
    } catch (err) {
        logger.error(`ADMIN USER LOOKUPS ERROR: ${err.message}`, { stack: err.stack });
        res.status(500).json({ message: 'Failed to load reference masters' });
    }
};

// Action 2: Full Single User Details
export const getUserDetails = async (req, res) => {
    try {
        const { identifier } = req.params;
        if (!identifier) {
            return res.status(400).json({ message: 'User identifier is required' });
        }

        const request = pool.request();
        request.input('ActionType', sql.Int, 2);
        request.input('UserIdentifier', sql.NVarChar(150), identifier.trim());

        const result = await request.execute('dbo.EV_AdminManageUsers');
        const profileRow = result.recordsets?.[0]?.[0];

        if (!profileRow) {
            return res.status(404).json({ message: 'User not found' });
        }

        const mapped = mapUserRow(profileRow);
        const directReferrals = (result.recordsets?.[1] || []).map((r) => ({
            uuid: r.UUID,
            userId: r.UserID,
            name: r.FullName,
            email: r.EmailAddress,
            status: r.IsActive === true || r.IsActive === 1 ? 'Active' : 'Inactive',
            joinedDate: formatDateTime(r.JoinedDate),
        }));

        res.status(200).json({
            user: {
                ...mapped,
                whatsappNumber: profileRow.WhatsAppNumber || '-',
                nationality: profileRow.Nationality || 'India',
                signupMethod: profileRow.SignupMethodName || 'Standard',
                walletNumber: profileRow.WalletNumber || null,
                walletBalance: Number(profileRow.WalletBalance || 0),
                totalEarned: Number(profileRow.TotalEarned || 0),
                bank: profileRow.AccountNumber
                    ? {
                        accountHolderName: profileRow.AccountHolderName,
                        accountNumber: profileRow.AccountNumber,
                        bankName: profileRow.BankName,
                        branchName: profileRow.BranchName,
                        ifscCode: profileRow.IFSCCode,
                        accountType: profileRow.AccountTypeName || profileRow.AccountType,
                    }
                    : null,
                kyc: profileRow.KYCId
                    ? {
                        kycId: profileRow.KYCId,
                        applicationId: profileRow.KycApplicationId,
                        statusId: profileRow.KYCStatusId,
                        statusName: profileRow.KycStatusName,
                        submittedDate: formatDateTime(profileRow.KycSubmittedDate),
                        modifiedDate: formatDateTime(profileRow.KycModifiedDate),
                        rejectionReason: profileRow.KycRejectionReason || null,
                    }
                    : null,
                directReferrals,
            },
        });
    } catch (err) {
        logger.error(`ADMIN GET USER DETAILS ERROR: ${err.message}`, { stack: err.stack });
        res.status(500).json({ message: 'Failed to load user details' });
    }
};

// Action 3: Create User (Admin Add User)
export const createUser = async (req, res) => {
    try {
        const {
            roleId,
            fullName,
            email,
            mobile,
            dob,
            gender,
            address,
            addressLine2,
            city,
            state,
            country,
            pincode,
            notes,
            packageId,
            referralId,
            tempPassword,
            sendWelcomeEmail,
        } = req.body;

        if (!fullName?.trim() || !email?.trim() || !mobile?.trim() || !tempPassword) {
            return res.status(400).json({ message: 'Full name, email, mobile number, and password are required' });
        }

        const numericRoleId = toNullableInt(roleId) || 3;
        const numericPackageId = toNullableInt(packageId);

        if (numericRoleId === 3 && !numericPackageId) {
            return res.status(400).json({ message: 'Please select a package for End User accounts' });
        }

        // Resolve SponsorUserID: supports raw UserID/Email or encrypted ReferralCode
        let sponsorLookup = referralId?.trim() || null;
        if (sponsorLookup && !/^EV-|^USR-|@/i.test(sponsorLookup)) {
            const decrypted = decryptUserId(sponsorLookup);
            if (decrypted) sponsorLookup = decrypted;
        }

        if (numericRoleId === 3 && !sponsorLookup) {
            return res.status(400).json({ message: 'Referral / Sponsor ID is required for End User accounts' });
        }

        const userUUID = crypto.randomUUID();
        const derivedUsername = await generateUniqueUsername(email.trim());
        const derivedUserID = `EV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(String(tempPassword), salt);

        const request = pool.request();
        request.input('ActionType', sql.Int, 3);
        request.input('TargetUUID', sql.VarChar(36), userUUID);
        request.input('UserID', sql.VarChar(100), derivedUserID);
        request.input('Username', sql.VarChar(50), derivedUsername);
        request.input('RoleId', sql.Int, numericRoleId);
        request.input('FullName', sql.VarChar(100), fullName.trim());
        request.input('EmailAddress', sql.VarChar(150), email.trim());
        request.input('MobileNumber', sql.VarChar(20), mobile.trim());
        request.input('PasswordHash', sql.VarChar(255), passwordHash);
        request.input('DateOfBirth', sql.Date, toNullableDate(dob));
        request.input('Gender', sql.VarChar(20), gender?.trim() || null);
        request.input('AddressLine1', sql.VarChar(255), address?.trim() || null);
        request.input('AddressLine2', sql.VarChar(255), addressLine2?.trim() || null);
        request.input('Country', sql.VarChar(100), country?.trim() || 'India');
        request.input('State', sql.VarChar(100), state?.trim() || null);
        request.input('City', sql.VarChar(100), city?.trim() || null);
        request.input('Pincode', sql.VarChar(20), pincode?.trim() || null);
        request.input('AboutNotes', sql.NVarChar(sql.MAX), notes?.trim() || null);
        request.input('SponsorUserID', sql.VarChar(100), sponsorLookup);
        request.input('PackageId', sql.Int, numericPackageId);
        request.input('IsActive', sql.Bit, 1);
        request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

        const result = await request.execute('dbo.EV_AdminManageUsers');
        const outcome = result.recordset?.[0] || { ResultCode: 0, Message: 'Unknown error' };
        const code = Number(outcome.ResultCode);

        if (code !== 1) {
            const status = code < 0 ? 400 : 500;
            logger.warn(`ADMIN CREATE USER REJECTED (code=${code}): email=${email.trim()}, admin=${req.user?.id || 'unknown'}, reason=${outcome.Message}`);
            return res.status(status).json({ message: outcome.Message || 'Failed to create user' });
        }

        logger.info(`ADMIN CREATED USER: userId=${outcome.UserID || derivedUserID}, email=${email.trim()}, roleId=${numericRoleId}, sponsor=${sponsorLookup || 'NONE'}, byAdmin=${req.user?.id || 'unknown'}`);

        if (sendWelcomeEmail !== false && sendWelcomeEmail !== 'false') {
            sendEmail({
                eventId: EmailEvents.WELCOME,
                to: email.trim(),
                replacements: {
                    FullName: fullName.trim(),
                    TempPassword: tempPassword,
                },
            }).catch((mailErr) =>
                logger.error(`ADMIN CREATE USER WELCOME EMAIL ERROR: ${mailErr.message}`)
            );
        }

        res.status(201).json({
            message: outcome.Message || 'User created successfully',
            uuid: outcome.UUID || userUUID,
            userId: outcome.UserID || derivedUserID,
        });
    } catch (err) {
        logger.error(`ADMIN CREATE USER ERROR: ${err.message}`, { stack: err.stack });
        res.status(500).json({ message: 'Failed to create user' });
    }
};

// Action 4: Update Existing User (Profile, Role, Status, Package, Password, Avatar)
export const updateUser = async (req, res) => {
    try {
        const { identifier } = req.params;
        if (!identifier) {
            return res.status(400).json({ message: 'User identifier is required' });
        }

        const {
            roleId,
            fullName,
            mobile,
            dob,
            gender,
            address,
            addressLine2,
            city,
            state,
            country,
            pincode,
            notes,
            statusCode,
            packageId,
            packageStatusCode,
            newPassword,
            clearAvatar,
        } = req.body;

        let passwordHash = null;
        if (newPassword && String(newPassword).trim().length >= 6) {
            const salt = await bcrypt.genSalt(10);
            passwordHash = await bcrypt.hash(String(newPassword).trim(), salt);
        }

        const parsedStatus = toNullableInt(statusCode);
        const profilePicturePath = req.file ? req.file.path : null;
        const isClearingAvatar = clearAvatar === true || clearAvatar === 'true' || clearAvatar === 1;

        const trimmedIdentifier = identifier.trim();
        const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmedIdentifier);

        const request = pool.request();
        request.input('ActionType', sql.Int, 4);
        request.input('TargetUUID', sql.VarChar(36), isUuid ? trimmedIdentifier : null);
        request.input('UserIdentifier', sql.NVarChar(150), trimmedIdentifier);
        request.input('RoleId', sql.Int, toNullableInt(roleId));
        request.input('FullName', sql.VarChar(100), fullName?.trim() || null);
        request.input('MobileNumber', sql.VarChar(20), mobile?.trim() || null);
        request.input('PasswordHash', sql.VarChar(255), passwordHash);
        request.input('DateOfBirth', sql.Date, toNullableDate(dob));
        request.input('Gender', sql.VarChar(20), gender?.trim() || null);
        request.input('AddressLine1', sql.VarChar(255), address !== undefined ? address.trim() : null);
        request.input('AddressLine2', sql.VarChar(255), addressLine2 !== undefined ? addressLine2.trim() : null);
        request.input('Country', sql.VarChar(100), country?.trim() || null);
        request.input('State', sql.VarChar(100), state?.trim() || null);
        request.input('City', sql.VarChar(100), city?.trim() || null);
        request.input('Pincode', sql.VarChar(20), pincode?.trim() || null);
        const parsedAboutNotes = notes !== undefined ? String(notes).trim().slice(0, 200) : null;
        request.input('AboutNotes', sql.VarChar(200), parsedAboutNotes);
        request.input('IsActive', sql.Bit, parsedStatus === null ? null : parsedStatus === 1 ? 1 : 0);
        request.input('PackageId', sql.Int, toNullableInt(packageId));
        request.input('PackageStatusCode', sql.Int, toNullableInt(packageStatusCode));
        request.input('ProfilePicturePath', sql.VarChar(500), profilePicturePath);
        request.input('ClearAvatar', sql.Bit, isClearingAvatar ? 1 : 0);
        request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

        const result = await request.execute('dbo.EV_AdminManageUsers');
        const outcome = result.recordset?.[0] || { ResultCode: 0, Message: 'Update failed' };
        const code = Number(outcome.ResultCode);

        if (code !== 1) {
            const status = code === -1 ? 404 : code < 0 ? 400 : 500;
            return res.status(status).json({ message: outcome.Message || 'Failed to update user' });
        }

        // Re-fetch updated details so UI state stays synchronized
        const detailReq = pool.request();
        detailReq.input('ActionType', sql.Int, 2);
        detailReq.input('TargetUUID', sql.VarChar(36), outcome.UUID);
        const detailRes = await detailReq.execute('dbo.EV_AdminManageUsers');
        const updatedRow = detailRes.recordsets?.[0]?.[0];

        if (passwordHash && updatedRow?.EmailAddress) {
            sendEmail({
                eventId: EmailEvents.PASSWORD_CHANGED_BY_ADMIN,
                to: updatedRow.EmailAddress,
                replacements: {
                    FullName: updatedRow.FullName || 'Member',
                    ChangedDateTime: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
                },
            }).catch((mailErr) =>
                logger.error(`ADMIN PASSWORD CHANGE EMAIL ERROR: ${mailErr.message}`)
            );
        }

        res.status(200).json({
            message: outcome.Message || 'User updated successfully',
            user: updatedRow ? mapUserRow(updatedRow) : null,
        });
    } catch (err) {
        logger.error(`ADMIN UPDATE USER ERROR: ${err.message}`, { stack: err.stack });
        res.status(500).json({ message: 'Failed to update user' });
    }
};

// Action 4b: Instant Profile Picture Scan & Update (mirrors user-side updateProfilePicture)
export const updateUserPicture = async (req, res) => {
    try {
        const { identifier } = req.params;
        if (!identifier) {
            return res.status(400).json({ message: 'User identifier is required' });
        }

        const profilePicturePath = req.file ? req.file.path : null;
        if (!profilePicturePath) {
            return res.status(400).json({ message: 'No image file uploaded' });
        }

        const detailReq = pool.request();
        detailReq.input('ActionType', sql.Int, 2);
        detailReq.input('UserIdentifier', sql.NVarChar(150), identifier.trim());
        const detailRes = await detailReq.execute('dbo.EV_AdminManageUsers');
        const userUuid = detailRes.recordsets?.[0]?.[0]?.UUID;

        if (!userUuid) {
            return res.status(404).json({ message: 'Target user not found' });
        }

        const picReq = pool.request();
        picReq.input('UUID', sql.VarChar(36), userUuid);
        picReq.input('ProfilePicturePath', sql.VarChar(500), profilePicturePath);
        await picReq.execute('dbo.EV_UpdateProfilePicture');

        const refreshReq = pool.request();
        refreshReq.input('ActionType', sql.Int, 2);
        refreshReq.input('UserIdentifier', sql.NVarChar(150), userUuid);
        const refreshRes = await refreshReq.execute('dbo.EV_AdminManageUsers');
        const updatedRow = refreshRes.recordsets?.[0]?.[0];

        res.status(200).json({
            message: 'Profile picture updated successfully',
            profilePicturePath,
            user: updatedRow ? mapUserRow(updatedRow) : null,
        });
    } catch (err) {
        logger.error(`ADMIN UPDATE PICTURE ERROR: ${err.message}`, { stack: err.stack });
        res.status(500).json({ message: 'Failed to update profile picture' });
    }
};

// Action 5: KYC Submissions List, Global Stats & Masters
export const getKycSubmissions = async (req, res) => {
    try {
        const request = pool.request();
        request.input('ActionType', sql.Int, 5);
        request.input('StartDate', sql.DateTime, toNullableDate(req.query.startDate));
        request.input('EndDate', sql.DateTime, toNullableDate(req.query.endDate));
        request.input('StatusCode', sql.Int, toNullableInt(req.query.statusId));
        request.input('IdentityTypeId', sql.Int, toNullableInt(req.query.proofTypeId));
        request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);
        request.input('PageNumber', sql.Int, parseInt(req.query.page, 10) || 1);
        request.input('PageSize', sql.Int, parseInt(req.query.limit, 10) || 10);

        const result = await request.execute('dbo.EV_AdminManageUsers');
        const sets = result.recordsets || [];
        const rawStats = sets[0]?.[0] || {};
        const total = Number(sets[1]?.[0]?.TotalFiltered || 0);
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;

        res.status(200).json({
            stats: {
                total: Number(rawStats.TotalSubmissions || 0),
                pending: Number(rawStats.PendingCount || 0),
                approved: Number(rawStats.ApprovedCount || 0),
                rejected: Number(rawStats.RejectedCount || 0),
            },
            submissions: (sets[2] || []).map(mapKycRow),
            kycStatuses: (sets[3] || []).map((s) => ({ id: s.KYCStatusId, name: s.StatusName })),
            identityTypes: (sets[4] || []).map((t) => ({
                id: t.IdentityTypeId ?? t.value,
                name: t.IdentityTypeName ?? t.label,
            })),
            rejectionReasons: (sets[5] || []).map((r) => ({
                id: r.RejectionReasonId,
                text: r.ReasonText,
                type: r.Type,
            })),
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.max(1, Math.ceil(total / limit)),
            },
        });
    } catch (err) {
        logger.error(`ADMIN GET KYC LIST ERROR: ${err.message}`, { stack: err.stack });
        res.status(500).json({ message: 'Failed to load KYC submissions' });
    }
};

// Action 6: Admin Review KYC Decision (1=Resubmit/Pending, 2=Approve/Verify, 3=Reject)
export const updateKycStatus = async (req, res) => {
    try {
        const { uuid } = req.params;
        const { kycStatusId, rejectionReasonId, remarks } = req.body;
        const statusInt = parseInt(kycStatusId, 10);

        if (!uuid || ![1, 2, 3].includes(statusInt)) {
            return res.status(400).json({ message: 'Valid user UUID and KYC status code (1, 2, or 3) are required' });
        }

        const request = pool.request();
        request.input('ActionType', sql.Int, 6);
        request.input('TargetUUID', sql.VarChar(36), uuid);
        request.input('KYCStatusId', sql.Int, statusInt);
        request.input('RejectionReasonId', sql.Int, toNullableInt(rejectionReasonId));
        request.input('Remarks', sql.NVarChar(500), remarks?.trim() || null);
        request.input('AdminUUID', sql.VarChar(36), req.user?.id || null);

        const result = await request.execute('dbo.EV_AdminManageUsers');
        const outcome = result.recordset?.[0] || { ResultCode: 0, Message: 'Update failed' };

        if (Number(outcome.ResultCode) !== 1) {
            return res.status(400).json({ message: outcome.Message || 'Failed to update KYC status' });
        }

        if (outcome.EmailAddress) {
            const formattedDate = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
            const kycRef = outcome.ApplicationId || 'N/A';

            if (statusInt === 2) {
                sendEmail({
                    eventId: EmailEvents.KYC_APPROVED,
                    to: outcome.EmailAddress,
                    replacements: {
                        FullName: outcome.FullName || 'Member',
                        KycReference: kycRef,
                        KycApprovedDateTime: formattedDate,
                    },
                }).catch((e) => logger.error(`KYC_APPROVED email error: ${e.message}`));
            } else if (statusInt === 3) {
                sendEmail({
                    eventId: EmailEvents.KYC_REJECTED,
                    to: outcome.EmailAddress,
                    replacements: {
                        FullName: outcome.FullName || 'Member',
                        KycReference: kycRef,
                        KycRejectedDateTime: formattedDate,
                        KycRejectionReason: outcome.ReasonText,
                    },
                }).catch((e) => logger.error(`KYC_REJECTED email error: ${e.message}`));
            } else {
                sendEmail({
                    eventId: EmailEvents.KYC_RESUBMISSION_REQUIRED,
                    to: outcome.EmailAddress,
                    replacements: {
                        FullName: outcome.FullName || 'Member',
                        KycReference: kycRef,
                        DocumentsRequiringResubmission: 'Identity Document / PAN',
                        KycResubmissionReason: outcome.ReasonText,
                        KycResubmissionDeadline: 'Within 7 business days',
                    },
                }).catch((e) => logger.error(`KYC_RESUBMISSION email error: ${e.message}`));
            }
        }

        res.status(200).json({ message: outcome.Message });
    } catch (err) {
        logger.error(`ADMIN UPDATE KYC STATUS ERROR: ${err.message}`, { stack: err.stack });
        res.status(500).json({ message: 'Failed to update KYC status' });
    }
};

// Stream stored KYC Document (front | back | pan) securely to Admin Modal preview
export const getKycDocumentFile = async (req, res) => {
    try {
        const { uuid, docType } = req.params;
        const request = pool.request();
        request.input('Action', sql.Int, 1);
        request.input('UUID', sql.VarChar(36), uuid);

        const result = await request.execute('dbo.EV_ManageUserKYC');
        const kyc = result.recordset?.[0];

        if (!kyc) {
            return res.status(404).json({ message: 'KYC record not found' });
        }

        const docPath =
            docType === 'front'
                ? kyc.IdentityProofFrontPath
                : docType === 'back'
                    ? kyc.IdentityProofBackPath
                    : kyc.PanCardPath;

        if (!docPath) {
            return res.status(404).json({ message: 'Document was not uploaded for this submission' });
        }

        if (!(await canAccessPathQuickly(docPath))) {
            return res.status(404).json({ message: 'Document file is unavailable on storage share' });
        }

        const ext = path.extname(docPath).toLowerCase();
        const mimeType =
            ext === '.pdf'
                ? 'application/pdf'
                : ext === '.png'
                    ? 'image/png'
                    : 'image/jpeg';

        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Disposition', `inline; filename="${path.basename(docPath)}"`);
        fs.createReadStream(docPath).pipe(res);
    } catch (err) {
        logger.error(`ADMIN KYC DOC PREVIEW ERROR: ${err.message}`, { stack: err.stack });
        res.status(500).json({ message: 'Failed to load KYC document preview' });
    }
};

// Action 7: Export Users (TabMode=1) or KYC Submissions (TabMode=2) CSV
export const exportUsersOrKyc = async (req, res) => {
    try {
        const tabMode = toNullableInt(req.query.tabMode) === 2 ? 2 : 1;
        const request = pool.request();
        request.input('ActionType', sql.Int, 7);
        request.input('TabMode', sql.Int, tabMode);
        request.input('TargetUUIDs', sql.VarChar(sql.MAX), req.query.uuids?.trim() || null);
        request.input('StartDate', sql.DateTime, toNullableDate(req.query.startDate));
        request.input('EndDate', sql.DateTime, toNullableDate(req.query.endDate));
        request.input('RoleId', sql.Int, toNullableInt(req.query.roleId));
        request.input('StatusCode', sql.Int, toNullableInt(req.query.statusId ?? req.query.statusCode));
        request.input('PackageId', sql.Int, toNullableInt(req.query.packageId));
        request.input('IdentityTypeId', sql.Int, toNullableInt(req.query.proofTypeId));
        request.input('SearchQuery', sql.NVarChar(150), req.query.search?.trim() || null);

        const result = await request.execute('dbo.EV_AdminManageUsers');
        const rows = result.recordset || [];

        const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

        let csvLines;
        if (tabMode === 2) {
            const headers = ['User ID', 'Name', 'Email', 'Mobile', 'Application ID', 'Identity Proof Type', 'Status', 'Remarks', 'Submitted Date', 'Last Modified'];
            csvLines = [
                headers.join(','),
                ...rows.map((r) =>
                    [
                        r.UserID,
                        r.FullName,
                        r.EmailAddress,
                        r.MobileNumber,
                        r.ApplicationId || '-',
                        r.IdentityTypeName || '-',
                        r.KYCStatusName || 'Pending',
                        r.RejectionReason || '-',
                        formatDateTime(r.SubmittedDate),
                        formatDateTime(r.ModifiedDate),
                    ]
                        .map(escapeCsv)
                        .join(',')
                ),
            ];
            res.setHeader('Content-Disposition', 'attachment; filename="kyc_submissions_export.csv"');
        } else {
            const headers = ['User ID', 'Name', 'Email', 'Mobile', 'Role', 'Package', 'Sponsor ID', 'Status', 'Registration Date'];
            csvLines = [
                headers.join(','),
                ...rows.map((r) =>
                    [
                        r.UserID,
                        r.FullName,
                        r.EmailAddress,
                        r.MobileNumber,
                        r.RoleName,
                        r.ActivePackageName || '-',
                        r.SponsorUserID || '-',
                        r.AccountStatus,
                        formatDateTime(r.CreatedDate),
                    ]
                        .map(escapeCsv)
                        .join(',')
                ),
            ];
            res.setHeader('Content-Disposition', 'attachment; filename="users_export.csv"');
        }

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.status(200).send(csvLines.join('\n'));
    } catch (err) {
        logger.error(`ADMIN USER EXPORT ERROR: ${err.message}`, { stack: err.stack });
        res.status(500).json({ message: 'Failed to export records' });
    }
};
