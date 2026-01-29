import { Search, Filter } from 'lucide-react';

const TaskFilters = ({ filters, onChange }) => {
    const handleChange = (key, value) => {
        onChange({ ...filters, [key]: value });
    };

    return (
        <div style={{
            display: 'flex',
            gap: 'var(--space-md)',
            flexWrap: 'wrap',
            marginBottom: 'var(--space-lg)'
        }}>
            <div style={{ flex: 1, minWidth: 200, maxWidth: 320 }}>
                <div style={{ position: 'relative' }}>
                    <Search
                        size={18}
                        style={{
                            position: 'absolute',
                            left: 12,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: 'var(--text-muted)'
                        }}
                    />
                    <input
                        type="text"
                        placeholder="Search tasks..."
                        value={filters.search || ''}
                        onChange={(e) => handleChange('search', e.target.value)}
                        className="form-input"
                        style={{ paddingLeft: 40 }}
                    />
                </div>
            </div>

            <select
                value={filters.status || ''}
                onChange={(e) => handleChange('status', e.target.value)}
                className="form-select"
                style={{ width: 140 }}
            >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
            </select>

            <select
                value={filters.priority || ''}
                onChange={(e) => handleChange('priority', e.target.value)}
                className="form-select"
                style={{ width: 140 }}
            >
                <option value="">All Priority</option>
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
            </select>

            <select
                value={filters.planningType || ''}
                onChange={(e) => handleChange('planningType', e.target.value)}
                className="form-select"
                style={{ width: 140 }}
            >
                <option value="">All Types</option>
                <option value="daily">Daily</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
                <option value="custom">Custom</option>
            </select>

            <select
                value={filters.sortBy || 'createdAt'}
                onChange={(e) => handleChange('sortBy', e.target.value)}
                className="form-select"
                style={{ width: 140 }}
            >
                <option value="createdAt">Newest</option>
                <option value="dueDate">Due Date</option>
                <option value="priority">Priority</option>
                <option value="title">Title</option>
            </select>
        </div>
    );
};

export default TaskFilters;
