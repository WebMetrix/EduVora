import multer from 'multer';
import { Readable } from 'stream';
import { fileTypeFromBuffer } from 'file-type';
import { scanFile } from '../services/scanFile.js';
import logger from '../utils/logger.js';

/**
 * Multer storage engine that scans every file BEFORE handing it to the
 * real storage (your existing diskStorage). Because the inner storage's
 * destination() / filename() only run after a clean scan, nothing is
 * created, deleted or overwritten in the repository path for a bad file.
 *
 * @param {object}   opts
 * @param {object}   opts.storage       - the multer.diskStorage(...) you already have
 * @param {string[]} opts.allowedTypes  - real (magic-byte) MIME types, e.g. ['image/jpeg','image/png']
 * @param {number}   [opts.maxBytes]    - hard cap while buffering (default 5 MB)
 */
export function scanStorage({ storage, allowedTypes, maxBytes = 5 * 1024 * 1024 }) {
  return {
    _handleFile(req, file, cb) {
      const chunks = [];
      let size = 0;
      let failed = false;

      const fail = (err) => {
        if (failed) return;
        failed = true;
        file.stream.resume(); // drain so the request doesn't hang
        cb(err);
      };

      file.stream.on('data', (chunk) => {
        size += chunk.length;
        if (size > maxBytes) {
          const err = new multer.MulterError('LIMIT_FILE_SIZE', file.fieldname);
          return fail(err);
        }
        chunks.push(chunk);
      });

      file.stream.on('error', fail);

      file.stream.on('end', async () => {
        if (failed) return;
        try {
          const buffer = Buffer.concat(chunks);

          // 1) Real type from magic bytes (not the client-sent mimetype / extension)
          const type = await fileTypeFromBuffer(buffer);
          if (!type || !allowedTypes.includes(type.mime)) {
            return fail(new Error('Invalid or unsupported file content'));
          }

          // 2) Virus scan. If ClamAV is down this throws -> upload rejected (fail closed)
          const { isInfected, viruses } = await scanFile(buffer, file.originalname);
          if (isInfected) {
            const err = new Error('Malware detected in uploaded file');
            err.code = 'MALWARE_DETECTED';
            err.viruses = viruses;
            return fail(err);
          }

          // 3) Clean -> hand the same bytes to the real storage (your repo path logic)
          storage._handleFile(
            req,
            { ...file, stream: Readable.from(buffer) },
            cb
          );
        } catch (err) {
          logger.error('Upload scan error:', err);
          fail(new Error('Could not verify uploaded file'));
        }
      });
    },

    _removeFile(req, file, cb) {
      storage._removeFile(req, file, cb);
    },
  };
}