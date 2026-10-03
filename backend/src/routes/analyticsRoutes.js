import { Router } from 'express';
import { getAnalyticsOverview, getRecurringIssues, getHostelHeatmap } from '../controllers/analyticsController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/overview', getAnalyticsOverview);
router.get('/recurring-issues', getRecurringIssues);
router.get('/heatmap', getHostelHeatmap);

export default router;
