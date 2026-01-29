import { useState, useEffect } from 'react';

const TaskForm = ({ task, onSubmit, onCancel }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        priority: 'medium',
        category: '',
        tags: '',
        dueDate: '',
        planningType: 'daily',
        isRecurring: false,
        recurrencePattern: 'daily',
        recurrenceInterval: 1
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (task) {
            setFormData({
                title: task.title || '',
                description: task.description || '',
                priority: task.priority || 'medium',
                category: task.category || '',
                tags: Array.isArray(task.tags) ? task.tags.join(', ') : (task.tags || ''),
                dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
                planningType: task.planningType || 'daily',
                isRecurring: task.isRecurring || false,
                recurrencePattern: task.recurrence?.pattern || 'daily',
                recurrenceInterval: task.recurrence?.interval || 1
            });
        }
    }, [task]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.title.trim()) {
            newErrors.title = 'Title is required';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!validate()) return;

        const taskData = {
            title: formData.title.trim(),
            description: formData.description.trim(),
            priority: formData.priority,
            category: formData.category.trim(),
            tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
            dueDate: formData.dueDate || null,
            planningType: formData.planningType,
            isRecurring: formData.isRecurring
        };

        if (formData.isRecurring) {
            taskData.recurrence = {
                pattern: formData.recurrencePattern,
                interval: parseInt(formData.recurrenceInterval) || 1
            };
        }

        onSubmit(taskData);
    };

    return (
        <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="form-label">Title *</label>
                <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="What needs to be done?"
                    autoFocus
                />
                {errors.title && <span className="form-error">{errors.title}</span>}
            </div>

            <div className="form-group" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="form-label">Description</label>
                <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className="form-textarea"
                    placeholder="Add more details..."
                    rows={3}
                />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>
                <div className="form-group">
                    <label className="form-label">Priority</label>
                    <select
                        name="priority"
                        value={formData.priority}
                        onChange={handleChange}
                        className="form-select"
                    >
                        <option value="low">Low</option>
                        <option value="medium">Medium</option>
                        <option value="high">High</option>
                        <option value="urgent">Urgent</option>
                    </select>
                </div>

                <div className="form-group">
                    <label className="form-label">Planning Type</label>
                    <select
                        name="planningType"
                        value={formData.planningType}
                        onChange={handleChange}
                        className="form-select"
                    >
                        <option value="daily">Daily</option>
                        <option value="monthly">Monthly</option>
                        <option value="yearly">Yearly</option>
                        <option value="custom">Custom Cycle</option>
                    </select>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>
                <div className="form-group">
                    <label className="form-label">Category</label>
                    <input
                        type="text"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="form-input"
                        placeholder="e.g., Work, Personal"
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">Due Date</label>
                    <input
                        type="date"
                        name="dueDate"
                        value={formData.dueDate}
                        onChange={handleChange}
                        className="form-input"
                    />
                </div>
            </div>

            <div className="form-group" style={{ marginBottom: 'var(--space-md)' }}>
                <label className="form-label">Tags (comma separated)</label>
                <input
                    type="text"
                    name="tags"
                    value={formData.tags}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="e.g., important, review, meeting"
                />
            </div>

            <div className="form-group" style={{ marginBottom: 'var(--space-md)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', cursor: 'pointer' }}>
                    <input
                        type="checkbox"
                        name="isRecurring"
                        checked={formData.isRecurring}
                        onChange={handleChange}
                        style={{ width: 18, height: 18 }}
                    />
                    <span className="form-label" style={{ marginBottom: 0 }}>Recurring task</span>
                </label>
            </div>

            {formData.isRecurring && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)', marginBottom: 'var(--space-md)', padding: 'var(--space-md)', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                    <div className="form-group">
                        <label className="form-label">Repeat every</label>
                        <input
                            type="number"
                            name="recurrenceInterval"
                            value={formData.recurrenceInterval}
                            onChange={handleChange}
                            className="form-input"
                            min={1}
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Period</label>
                        <select
                            name="recurrencePattern"
                            value={formData.recurrencePattern}
                            onChange={handleChange}
                            className="form-select"
                        >
                            <option value="daily">Day(s)</option>
                            <option value="weekly">Week(s)</option>
                            <option value="monthly">Month(s)</option>
                            <option value="yearly">Year(s)</option>
                        </select>
                    </div>
                </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-md)', marginTop: 'var(--space-lg)' }}>
                <button type="button" className="btn btn-secondary" onClick={onCancel}>
                    Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                    {task ? 'Update Task' : 'Create Task'}
                </button>
            </div>
        </form>
    );
};

export default TaskForm;
