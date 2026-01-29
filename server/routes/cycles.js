import express from 'express';
import {
    getCycles,
    getCycle,
    createCycle,
    updateCycle,
    deleteCycle,
    updateProgress,
    getCycleTemplates
} from '../controllers/cycleController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// Templates route (must be before :id route)
router.get('/templates', getCycleTemplates);

// Standard CRUD routes
router.route('/')
    .get(getCycles)
    .post(createCycle);

router.route('/:id')
    .get(getCycle)
    .put(updateCycle)
    .delete(deleteCycle);

router.patch('/:id/progress', updateProgress);

export default router;
