import NodeClam from 'clamscan';
import { Readable } from 'stream';
import logger from '../utils/logger.js';

let clamPromise;

function getScanner() {
  if (!clamPromise) {
    clamPromise = new NodeClam()
      .init({
        removeInfected: false,
        debugMode: false,
        clamdscan: {
          host: process.env.CLAMAV_HOST,
          port: Number(process.env.CLAMAV_PORT),
          timeout: 60000,
          active: true,
        },
        preference: 'clamdscan',
      })
      .catch((err) => {
        clamPromise = undefined; // allow retry on the next upload
        throw err;
      });
  }
  return clamPromise;
}

/**
 * Scan a file buffer with ClamAV.
 * Throws if the scanner is unreachable (callers must treat that as "reject").
 * @param {Buffer} buffer
 * @param {string} [name] - only used for logging
 * @returns {Promise<{ isInfected: boolean, viruses: string[] }>}
 */
export async function scanFile(buffer, name = 'upload') {
  const clam = await getScanner();
  const { isInfected, viruses } = await clam.scanStream(Readable.from(buffer));

  if (isInfected) {
    logger.error(`Malware detected in "${name}": ${(viruses || []).join(', ')}`);
  }
  return { isInfected: !!isInfected, viruses: viruses || [] };
}