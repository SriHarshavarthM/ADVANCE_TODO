import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    title: {
        type: String,
        required: [true, 'Please provide a task title'],
        maxlength: [200, 'Title cannot be more than 200 characters'],
        trim: true
    },
    description: {
        type: String,
        maxlength: [2000, 'Description cannot be more than 2000 characters']
    },
    priority: {
        type: String,
        enum: ['low', 'medium', 'high', 'urgent'],
        default: 'medium'
    },
    category: {
        type: String,
        maxlength: 50
    },
    tags: {
        type: [String],
        default: []
    },
    status: {
        type: String,
        enum: ['pending', 'in-progress', 'completed', 'archived'],
        default: 'pending'
    },
    dueDate: {
        type: Date
    },
    completedAt: {
        type: Date
    },
    planningType: {
        type: String,
        enum: ['daily', 'monthly', 'yearly', 'custom'],
        default: 'daily'
    },
    cycleId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PlanningCycle'
    },
    isRecurring: {
        type: Boolean,
        default: false
    },
    recurrence: {
        type: mongoose.Schema.Types.Mixed,
        default: null
    },
    reminder: {
        enabled: {
            type: Boolean,
            default: false
        },
        time: {
            type: Date,
            default: null
        }
    }
}, {
    timestamps: true
});

// Compound indexes for better query performance
taskSchema.index({ userId: 1, status: 1 });
taskSchema.index({ userId: 1, dueDate: 1 });
taskSchema.index({ userId: 1, planningType: 1 });

// Set completedAt when status changes to completed
taskSchema.pre('save', function (next) {
    if (this.isModified('status') && this.status === 'completed' && !this.completedAt) {
        this.completedAt = new Date();
    }
    next();
});

const Task = mongoose.model('Task', taskSchema);

export default Task;
