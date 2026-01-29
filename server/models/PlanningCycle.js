import mongoose from 'mongoose';

const planningCycleSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    name: {
        type: String,
        required: [true, 'Please provide a cycle name'],
        maxlength: [100, 'Name cannot be more than 100 characters'],
        trim: true
    },
    description: {
        type: String,
        maxlength: 500
    },
    startDate: {
        type: Date,
        required: true
    },
    endDate: {
        type: Date,
        required: true
    },
    cycleType: {
        type: String,
        enum: ['weekly', 'daily', 'monthly', 'custom'],
        default: 'weekly'
    },
    totalUnits: {
        type: Number,
        required: true,
        min: 1,
        max: 365
    },
    progress: {
        type: [{
            unitNumber: Number,
            completed: Boolean,
            completedAt: Date,
            notes: String
        }],
        default: []
    },
    status: {
        type: String,
        enum: ['active', 'completed', 'paused', 'cancelled'],
        default: 'active'
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for completion percentage
planningCycleSchema.virtual('completionPercentage').get(function () {
    const progress = this.progress || [];
    if (progress.length === 0) return 0;
    const completed = progress.filter(p => p.completed).length;
    const totalUnits = this.totalUnits || progress.length;
    return Math.round((completed / totalUnits) * 100);
});

const PlanningCycle = mongoose.model('PlanningCycle', planningCycleSchema);

export default PlanningCycle;
