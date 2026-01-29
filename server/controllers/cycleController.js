import PlanningCycle from '../models/PlanningCycle.js';

// @desc    Get all planning cycles for user
// @route   GET /api/cycles
// @access  Private
export const getCycles = async (req, res, next) => {
    try {
        const { status, cycleType } = req.query;

        const query = { userId: req.user.id };
        if (status) query.status = status;
        if (cycleType) query.cycleType = cycleType;

        const cycles = await PlanningCycle.find(query).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: cycles.length,
            data: cycles
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single planning cycle
// @route   GET /api/cycles/:id
// @access  Private
export const getCycle = async (req, res, next) => {
    try {
        const cycle = await PlanningCycle.findOne({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!cycle) {
            return res.status(404).json({
                success: false,
                error: 'Planning cycle not found'
            });
        }

        res.status(200).json({
            success: true,
            data: cycle
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create planning cycle
// @route   POST /api/cycles
// @access  Private
export const createCycle = async (req, res, next) => {
    try {
        req.body.userId = req.user.id;

        // Initialize progress array based on totalUnits
        if (req.body.totalUnits) {
            req.body.progress = Array.from({ length: req.body.totalUnits }, (_, i) => ({
                unitNumber: i + 1,
                completed: false
            }));
        }

        const cycle = await PlanningCycle.create(req.body);

        res.status(201).json({
            success: true,
            data: cycle
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update planning cycle
// @route   PUT /api/cycles/:id
// @access  Private
export const updateCycle = async (req, res, next) => {
    try {
        let cycle = await PlanningCycle.findOne({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!cycle) {
            return res.status(404).json({
                success: false,
                error: 'Planning cycle not found'
            });
        }

        // Prevent changing userId
        delete req.body.userId;

        Object.assign(cycle, req.body);
        await cycle.save();

        res.status(200).json({
            success: true,
            data: cycle
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete planning cycle
// @route   DELETE /api/cycles/:id
// @access  Private
export const deleteCycle = async (req, res, next) => {
    try {
        const cycle = await PlanningCycle.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!cycle) {
            return res.status(404).json({
                success: false,
                error: 'Planning cycle not found'
            });
        }

        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update cycle progress (mark unit as complete)
// @route   PATCH /api/cycles/:id/progress
// @access  Private
export const updateProgress = async (req, res, next) => {
    try {
        const { unitNumber, completed, notes } = req.body;

        if (!unitNumber) {
            return res.status(400).json({
                success: false,
                error: 'Please provide a unit number'
            });
        }

        const cycle = await PlanningCycle.findOne({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!cycle) {
            return res.status(404).json({
                success: false,
                error: 'Planning cycle not found'
            });
        }

        // Find and update the progress entry
        const progressIndex = cycle.progress.findIndex(p => p.unitNumber === unitNumber);

        if (progressIndex === -1) {
            return res.status(400).json({
                success: false,
                error: 'Invalid unit number'
            });
        }

        cycle.progress[progressIndex].completed = completed !== undefined ? completed : true;
        cycle.progress[progressIndex].completedAt = completed ? new Date() : null;
        if (notes !== undefined) {
            cycle.progress[progressIndex].notes = notes;
        }

        // Check if all units are completed
        const allCompleted = cycle.progress.every(p => p.completed);
        if (allCompleted) {
            cycle.status = 'completed';
        }

        await cycle.save();

        res.status(200).json({
            success: true,
            data: cycle
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get preset cycle templates
// @route   GET /api/cycles/templates
// @access  Private
export const getCycleTemplates = async (req, res, next) => {
    try {
        const templates = [
            {
                name: '52-Week Challenge',
                description: 'A year-long weekly challenge to build consistent habits',
                cycleType: 'weekly',
                totalUnits: 52,
                durationDays: 365
            },
            {
                name: '365-Day Challenge',
                description: 'Daily commitment for an entire year',
                cycleType: 'daily',
                totalUnits: 365,
                durationDays: 365
            },
            {
                name: '30-Day Sprint',
                description: 'Intensive monthly focus on a single goal',
                cycleType: 'daily',
                totalUnits: 30,
                durationDays: 30
            },
            {
                name: '12-Week Year',
                description: 'Quarterly planning with weekly checkpoints',
                cycleType: 'weekly',
                totalUnits: 12,
                durationDays: 84
            },
            {
                name: '100-Day Project',
                description: 'Focused daily practice for 100 days',
                cycleType: 'daily',
                totalUnits: 100,
                durationDays: 100
            }
        ];

        res.status(200).json({
            success: true,
            data: templates
        });
    } catch (error) {
        next(error);
    }
};
