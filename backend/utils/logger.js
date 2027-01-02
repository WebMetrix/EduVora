import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import winston from 'winston';
import 'winston-daily-rotate-file';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const logsDir = path.resolve(__dirname, '../logs');

if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
}

// Define the custom log format
const logFormat = winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.printf(({ timestamp, level, message, stack }) => {
        // If there's a stack trace, append it to the message. Otherwise, just print the message.
        return `[${timestamp}] ${level.toUpperCase()}: ${message}${stack ? '\n' + stack : ''}`;
    })
);

// 1. General Application Transport (Info level)
const infoTransport = new winston.transports.DailyRotateFile({
    dirname: logsDir,
    filename: 'application-%DATE%.log',
    datePattern: 'YYYY-MM-DD',
    level: 'info',        // Captures info and warnings (ignores debug)
    zippedArchive: true,
    maxSize: '20m',
    maxFiles: '14d'
});

// 2. Dedicated Error Transport (Error level only)
const errorTransport = new winston.transports.DailyRotateFile({
    dirname: logsDir,
    filename: 'error-%DATE%.log',
    datePattern: 'YYYY-MM-DD',
    level: 'error',      // Exclusively captures errors
    zippedArchive: true,
    maxSize: '20m',
    maxFiles: '14d'
});

infoTransport.on('error', (err) => {
    console.error('Logger infoTransport error:', err?.message || err);
});

errorTransport.on('error', (err) => {
    console.error('Logger errorTransport error:', err?.message || err);
});

// Create the logger instance
const logger = winston.createLogger({
    level: 'info', // Sets the minimum logging level to info (disabling debug entirely)
    format: logFormat,
    transports: [
        infoTransport,
        errorTransport,
        new winston.transports.Console() // Keeps console output active for local terminal viewing
    ]
});

export default logger;