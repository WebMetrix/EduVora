import amqp from 'amqplib';
import { randomUUID } from 'crypto';
import logger from './logger.js';

/**
 * Publishes a Celery v2 protocol task onto RabbitMQ (`chapter_audio_jobs`)
 * consumed by `audiobook-worker` (`worker.tasks.process_chapter_pdf`).
 */
export const enqueueChapterAudioJob = async ({
    job_id,
    course_id,
    course_title,
    chapter_number = 1,
    chapter_title,
    source_pdf_path,
    voice = null,
    rate = null,
}) => {
    const rabbitUrl = process.env.RabbitMQ_AMQP_URI;
    const queue = process.env.CELERY_AUDIO_QUEUE || 'chapter_audio_jobs';

    if (!rabbitUrl) {
        logger.warn('[AudiobookQueue] RABBITMQ_URL is not configured; job remains QUEUED in DB.');
        return { enqueued: false, error: 'RABBITMQ_URL is not configured' };
    }

    let conn;
    let ch;
    try {
        conn = await amqp.connect(rabbitUrl);
        ch = await conn.createChannel();
        await ch.assertQueue(queue, { durable: true });

        const taskId = randomUUID();
        const kwargs = {
            job_id: String(job_id),
            course_id: Number(course_id) || 1,
            course_title: String(course_title || 'EduVora Course'),
            chapter_number: Number(chapter_number) || 1,
            chapter_title: String(chapter_title || 'Chapter 1'),
            source_pdf_path: String(source_pdf_path),
            ...(voice ? { voice } : {}),
            ...(rate ? { rate } : {}),
        };

        const body = JSON.stringify([
            [],
            kwargs,
            { callbacks: null, errbacks: null, chain: null, chord: null },
        ]);

        ch.sendToQueue(queue, Buffer.from(body), {
            persistent: true,
            contentType: 'application/json',
            contentEncoding: 'utf-8',
            headers: {
                lang: 'py',
                task: 'worker.tasks.process_chapter_pdf',
                id: taskId,
                root_id: String(job_id),
            },
        });

        logger.info(`[AudiobookQueue] Enqueued worker.tasks.process_chapter_pdf job_id=${job_id} pdf="${source_pdf_path}"`);
        return { enqueued: true, taskId };
    } catch (error) {
        logger.error(`[AudiobookQueue] Failed to enqueue job_id=${job_id}: ${error.message}`);
        return { enqueued: false, error: error.message };
    } finally {
        try {
            if (ch) await ch.close();
        } catch {
            // ignore close errors
        }
        try {
            if (conn) await conn.close();
        } catch {
            // ignore close errors
        }
    }
};
