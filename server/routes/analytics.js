import express from 'express';
import {
    getSummary,
    getTrends,
    getProductivityScore
} from '../controllers/analyticsController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/summary', getSummary);
router.get('/trends', getTrends);
router.get('/score', getProductivityScore);

export default router;
