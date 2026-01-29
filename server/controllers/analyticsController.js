import Task from '../models/Task.js';
import PlanningCycle from '../models/PlanningCycle.js';

// @desc    Get productivity summary
// @route   GET /api/analytics/summary
// @access  Private
export const getSummary = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const thisWeekStart = new Date(today);
        thisWeekStart.setDate(today.getDate() - today.getDay());

        const thisMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);

        // Total tasks by status
        const tasksByStatusAgg = await Task.aggregate([
            { $match: { userId: req.user._id } },
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        const tasksByStatus = {};
        tasksByStatusAgg.forEach(item => {
            tasksByStatus[item._id] = item.count;
        });

        // Tasks completed today
        const completedToday = await Task.countDocuments({
            userId,
            status: 'completed',
            completedAt: { $gte: today }
        });

        // Tasks completed this week
        const completedThisWeek = await Task.countDocuments({
            userId,
            status: 'completed',
            completedAt: { $gte: thisWeekStart }
        });

        // Tasks completed this month
        const completedThisMonth = await Task.countDocuments({
            userId,
            status: 'completed',
            completedAt: { $gte: thisMonthStart }
        });

        // Pending tasks
        const pendingTasks = await Task.countDocuments({
            userId,
            status: { $in: ['pending', 'in-progress'] }
        });

        // Overdue tasks
        const overdueTasks = await Task.countDocuments({
            userId,
            status: { $in: ['pending', 'in-progress'] },
            dueDate: { $lt: today }
        });

        // Active planning cycles
        const activeCycles = await PlanningCycle.countDocuments({
            userId,
            status: 'active'
        });

        // Tasks by priority
        const tasksByPriorityAgg = await Task.aggregate([
            { $match: { userId: req.user._id, status: { $ne: 'completed' } } },
            { $group: { _id: '$priority', count: { $sum: 1 } } }
        ]);

        const tasksByPriority = {};
        tasksByPriorityAgg.forEach(item => {
            tasksByPriority[item._id] = item.count;
        });

        // Tasks by category (top 5)
        const tasksByCategory = await Task.aggregate([
            { $match: { userId: req.user._id, category: { $ne: null, $ne: '' } } },
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 5 }
        ]);

        res.status(200).json({
            success: true,
            data: {
                tasksByStatus,
                completedToday,
                completedThisWeek,
                completedThisMonth,
                pendingTasks,
                overdueTasks,
                activeCycles,
                tasksByPriority,
                tasksByCategory: tasksByCategory.map(item => ({
                    category: item._id,
                    count: item.count
                }))
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get completion trends
// @route   GET /api/analytics/trends
// @access  Private
export const getTrends = async (req, res, next) => {
    try {
        const { period = 'week' } = req.query;
        const userId = req.user.id;

        let startDate = new Date();
        let dateFormat;

        switch (period) {
            case 'week':
                startDate.setDate(startDate.getDate() - 7);
                dateFormat = '%Y-%m-%d';
                break;
            case 'month':
                startDate.setMonth(startDate.getMonth() - 1);
                dateFormat = '%Y-%m-%d';
                break;
            case 'year':
                startDate.setFullYear(startDate.getFullYear() - 1);
                dateFormat = '%Y-%m';
                break;
            default:
                startDate.setDate(startDate.getDate() - 7);
                dateFormat = '%Y-%m-%d';
        }

        // Completion trend
        const completionTrend = await Task.aggregate([
            {
                $match: {
                    userId: req.user._id,
                    status: 'completed',
                    completedAt: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: { $dateToString: { format: dateFormat, date: '$completedAt' } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Tasks created trend
        const creationTrend = await Task.aggregate([
            {
                $match: {
                    userId: req.user._id,
                    createdAt: { $gte: startDate }
                }
            },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        res.status(200).json({
            success: true,
            data: {
                period,
                completionTrend,
                creationTrend
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get productivity score
// @route   GET /api/analytics/score
// @access  Private
export const getProductivityScore = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        // Get completion rate
        const totalTasks = await Task.countDocuments({
            userId,
            createdAt: { $gte: thirtyDaysAgo }
        });

        const completedTasks = await Task.countDocuments({
            userId,
            status: 'completed',
            createdAt: { $gte: thirtyDaysAgo }
        });

        const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

        // Get on-time completion rate
        const tasksWithDueDate = await Task.find({
            userId,
            status: 'completed',
            dueDate: { $ne: null },
            completedAt: { $ne: null },
            createdAt: { $gte: thirtyDaysAgo }
        });

        const onTimeCompletions = tasksWithDueDate.filter(task =>
            new Date(task.completedAt) <= new Date(task.dueDate)
        ).length;

        const onTimeRate = tasksWithDueDate.length > 0
            ? (onTimeCompletions / tasksWithDueDate.length) * 100
            : 100;

        // Calculate overall score (weighted average)
        const score = Math.round((completionRate * 0.6) + (onTimeRate * 0.4));

        res.status(200).json({
            success: true,
            data: {
                score,
                completionRate: Math.round(completionRate),
                onTimeRate: Math.round(onTimeRate),
                totalTasks,
                completedTasks,
                period: '30 days'
            }
        });
    } catch (error) {
        next(error);
    }
};
