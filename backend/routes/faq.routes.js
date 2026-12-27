import { Router } from 'express';
import {
  getPublicFaqs,
  listAdminFaqs,
  upsertAdminFaq,
  setAdminFaqActive,
} from '../controllers/faq.controller.js';

const router = Router();

// Public
router.get('/api/faqs', getPublicFaqs);

// Admin (attach your auth / admin middleware here)
router.get('/api/admin/faqs', listAdminFaqs);
router.post('/api/admin/faqs', upsertAdminFaq);
router.put('/api/admin/faqs/:id', upsertAdminFaq);
router.patch('/api/admin/faqs/:id/active', setAdminFaqActive);

export default router;
