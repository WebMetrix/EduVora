import nodemailer from "nodemailer";
import pool, { sql } from "../config/db.js";
import logger from "../utils/logger.js";

// SMTP configuration - AWS SES or any other SMTP provider
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

export const sendEmail = async ({
    eventId,
    to,
    replacements = {},
    attachments = []
}) => {
    try {
        if (!to) {
            throw new Error(
                `Cannot send email for EventId ${eventId}: recipient 'to' address is missing.`
            );
        }

        // Fetch template from dbo.Tb_EventMaster via stored procedure
        const request = pool.request();
        request.input("EventId", sql.Int, eventId);

        const result = await request.execute("dbo.EV_GetEmailTemplate");

        if (!result.recordset || !result.recordset.length) {
            throw new Error(`Email template not found for EventId ${eventId}.`);
        }

        const {
            EmailSubject,
            EmailTemplate
        } = result.recordset[0];

        let html = EmailTemplate || "";
        let subject = EmailSubject || "";

        const baseUrl = process.env.LOGIN_URL
            ? process.env.LOGIN_URL.replace(/\/login\/?$/, "")
            : process.env.APP_BASE_URL || "http://localhost:5173";

        // Common variables available across all email templates
        const common = {
            LogoUrl: process.env.COMPANY_LOGO_PATH || `${baseUrl}/assets/images/Eduvora.png`,
            CompanyName: process.env.COMPANY_NAME || "Eduvora",
            LoginUrl: process.env.LOGIN_URL || `${baseUrl}/login`,
            TermsUrl: process.env.TERMS_URL || `${baseUrl}/terms`,
            PrivacyUrl: process.env.PRIVACY_URL || `${baseUrl}/privacy`,
            SupportEmail: process.env.SUPPORT_EMAIL || "support@eduvora.co.in",
            CurrentYear: new Date().getFullYear(),

            // Feature Deep Links
            KycUrl: `${baseUrl}/kyc`,
            KycStatusUrl: `${baseUrl}/kyc`,
            WalletUrl: `${baseUrl}/earnings`,
            WithdrawalUrl: `${baseUrl}/payouts`,
            CommissionStatementUrl: `${baseUrl}/payouts`,
            ReferralDashboardUrl: `${baseUrl}/myreferrals`,
            GenealogyUrl: `${baseUrl}/mynetwork`,
            OrderUrl: `${baseUrl}/orders`,
            PackageUrl: `${baseUrl}/courses`,
            PaymentUrl: `${baseUrl}/orders`,
            PaymentStatusUrl: `${baseUrl}/orders`,
            InvoiceUrl: `${baseUrl}/orders`
        };

        const values = {
            ...common,
            ...replacements
        };

        // Replace both {{key}} and {key} in HTML template and Subject
        Object.keys(values).forEach(key => {
            const val =
                values[key] !== undefined && values[key] !== null
                    ? String(values[key])
                    : "";
            // Escape special RegExp characters in placeholder keys
            const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

            // Replace in HTML body
            html = html
                .replace(new RegExp(`\\{\\{${escapedKey}\\}\\}`, "g"), val)
                .replace(new RegExp(`\\{${escapedKey}\\}`, "g"), val);

            // Replace in Subject line
            subject = subject
                .replace(new RegExp(`\\{\\{${escapedKey}\\}\\}`, "g"), val)
                .replace(new RegExp(`\\{${escapedKey}\\}`, "g"), val);
        });

        // Clean up any remaining unreplaced placeholders
        html = html
            .replace(/\{\{[a-zA-Z0-9_]+\}\}/g, "")
            .replace(/\{[a-zA-Z0-9_]+\}/g, "");

        subject = subject
            .replace(/\{\{[a-zA-Z0-9_]+\}\}/g, "")
            .replace(/\{[a-zA-Z0-9_]+\}/g, "");

        // Configurable sender identity
        const fromName = process.env.EMAIL_FROM_NAME || process.env.COMPANY_NAME || "Eduvora";
        const fromAddress = process.env.EMAIL_FROM || process.env.SMTP_USER;

        if (!fromAddress) {
            throw new Error("EMAIL_FROM or SMTP_USER must be configured.");
        }
        const mailOptions = {
            from: `"${fromName}" <${fromAddress}>`,
            to,
            subject,
            html
        };

        // Optional attachments
        if (attachments && attachments.length > 0) {
            mailOptions.attachments = attachments;
        }

        const info = await transporter.sendMail(mailOptions);

        logger.info(
            `[EMAIL SENT] EventId: ${eventId} | To: ${to} | Subject: "${subject}" | MessageId: ${info.messageId}`
        );

        return info;

    } catch (err) {
        logger.error(
            `[EMAIL ERROR] EventId ${eventId} to ${to}: ${err.message}`
        );
        throw err;
    }
};