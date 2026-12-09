import fs from 'fs';
import net from 'net';
import path from 'path';
import logger from './logger.js';
import { getInvoicesRepositoryPath } from '../services/invoiceService.js';

// Fast UNC SMB port 445 pre-check so unreachable \\server\share paths fail in <500ms without blocking libuv threads
export const canReachUncHost = (host, timeoutMs = 500) =>
    new Promise((resolve) => {
        const socket = new net.Socket();
        let settled = false;
        const done = (ok) => {
            if (settled) return;
            settled = true;
            socket.destroy();
            resolve(ok);
        };
        socket.setTimeout(timeoutMs);
        socket.once('connect', () => done(true));
        socket.once('timeout', () => done(false));
        socket.once('error', () => done(false));
        socket.connect(445, host);
    });

// Non-blocking access check so unreachable UNC shares fail fast
export const canAccessPathQuickly = async (targetPath) => {
    if (!targetPath) return false;
    const uncMatch = String(targetPath).match(/^\\\\([^\\]+)\\/);
    if (uncMatch && !(await canReachUncHost(uncMatch[1]))) {
        return false;
    }
    try {
        await fs.promises.access(targetPath, fs.constants.R_OK);
        return true;
    } catch {
        return false;
    }
};

// Resolve invoice PDF path strictly from Tb_Invoice.InvoicePath or configured repository directory
export const resolveInvoicePdfPath = async (raw) => {
    if (await canAccessPathQuickly(raw?.InvoicePath)) {
        return raw.InvoicePath;
    }

    const candidateBases = [];
    if (process.env.INVOICE_REPOSITORY_PATH) {
        candidateBases.push(process.env.INVOICE_REPOSITORY_PATH);
    }
    try {
        const dbRepoPath = await getInvoicesRepositoryPath();
        if (dbRepoPath && !candidateBases.includes(dbRepoPath)) {
            candidateBases.push(dbRepoPath);
        }
    } catch (err) {
        logger.warn(`Failed looking up invoice repository path: ${err.message}`);
    }

    const expectedFileName = raw?.InvoicePath ? path.basename(raw.InvoicePath) : null;
    for (const baseRepoPath of candidateBases) {
        const userFolder = raw?.CustomerUUID ? path.join(baseRepoPath, raw.CustomerUUID) : baseRepoPath;
        if (!(await canAccessPathQuickly(userFolder))) continue;

        try {
            if (expectedFileName) {
                const exactPath = path.join(userFolder, expectedFileName);
                if (await canAccessPathQuickly(exactPath)) return exactPath;
            }
            const files = await fs.promises.readdir(userFolder);
            const byInv = raw?.InvoiceNumber
                ? files.find((f) => f.includes(raw.InvoiceNumber) && f.endsWith('.pdf'))
                : null;
            if (byInv) return path.join(userFolder, byInv);
            const byOrder = raw?.OrderNumber
                ? files.find((f) => f.includes(raw.OrderNumber) && f.endsWith('.pdf'))
                : null;
            if (byOrder) return path.join(userFolder, byOrder);
        } catch (err) {
            logger.warn(`Failed reading invoice folder ${userFolder}: ${err.message}`);
        }
    }

    return null;
};
