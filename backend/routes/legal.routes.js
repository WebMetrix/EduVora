import { Router } from 'express';
import {
  getPublicLegalBySlug,
  listAdminLegalDocuments,
  upsertAdminLegalDocument,
  setAdminLegalDocumentActive,
} from '../controllers/legal.controller.js';

const router = Router();

// Public
router.get('/api/legal/:slug', getPublicLegalBySlug);

// Admin (attach your auth / admin middleware here)
router.get('/api/admin/legal', listAdminLegalDocuments);
router.post('/api/admin/legal', upsertAdminLegalDocument);
router.put('/api/admin/legal/:id', upsertAdminLegalDocument);
router.patch('/api/admin/legal/:id/active', setAdminLegalDocumentActive);

export default router;