import express from 'express';
import {
  getRanksOverview,
  getRanksList,
  createRank,
  updateRank,
  deleteRank,
  getAchievementsList,
  createAchievement,
  duplicateAchievement,
  updateAchievement,
  deleteAchievement,
  getRankRules,
  saveRankRule,
  duplicateRankRule,
  getAchievementRules,
} from '../../controllers/admin/rankController.js';
import { isLoggedIn, isAdmin } from '../../middlewares/authMiddleware.js';

const router = express.Router();

// Protect all admin rank & achievement routes with JWT auth + RoleID 1 check
router.use(isLoggedIn, isAdmin);

// Overview KPIs, distribution, rank progression & recent achievements
router.get('/overview', getRanksOverview);

// Achievement Management (must come before /:rankId param routes)
router.get('/achievements', getAchievementsList);
router.post('/achievements', createAchievement);
router.post('/achievements/:achievementId/duplicate', duplicateAchievement);
router.put('/achievements/:achievementId', updateAchievement);
router.delete('/achievements/:achievementId', deleteAchievement);

// Rank Rules Configuration
router.get('/rank-rules', getRankRules);
router.post('/rank-rules', saveRankRule);
router.post('/rank-rules/:rankId/duplicate', duplicateRankRule);

// Achievement Rules Configuration
router.get('/achievement-rules', getAchievementRules);

// Rank Management CRUD
router.get('/', getRanksList);
router.post('/', createRank);
router.put('/:rankId', updateRank);
router.delete('/:rankId', deleteRank);

export default router;
