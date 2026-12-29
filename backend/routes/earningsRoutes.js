import express from 'express';
import { getMyEarnings, withdrawWallet, getCommissionRules } from '../controllers/earningsController.js';
import { isLoggedIn } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', isLoggedIn, getMyEarnings);
router.get('/rules', isLoggedIn, getCommissionRules);
router.post('/withdraw', isLoggedIn, withdrawWallet);

export default router;
