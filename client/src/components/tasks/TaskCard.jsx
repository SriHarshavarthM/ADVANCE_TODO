import { useState } from 'react';
import { Check, Calendar, Tag, Flag, Trash2, Edit2 } from 'lucide-react';
import { format } from 'date-fns';

const TaskCard = ({ task, onToggleStatus, onEdit, onDelete }) => {
    const [isHovered, setIsHovered] = useState(false);

    const isCompleted = task.status === 'completed';

    const priorityColors = {
        urgent: 'priority-urgent',
        high: 'priority-high',
        medium: 'priority-medium',
        low: 'priority-low'
    };

    const handleToggle = () => {
        const newStatus = isCompleted ? 'pending' : 'completed';
        onToggleStatus(task.id, newStatus);
    };

    return (
        <div
            className={`task-card ${isCompleted ? 'completed' : ''}`}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <button
                className={`task-checkbox ${isCompleted ? 'checked' : ''}`}
                onClick={handleToggle}
                aria-label={isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
            >
                {isCompleted && <Check size={14} />}
            </button>

            <div className="task-content">
                <h4 className="task-title">{task.title}</h4>

                {task.description && (
                    <p style={{
                        fontSize: '0.875rem',
                        color: 'var(--text-muted)',
                        marginBottom: 'var(--space-sm)',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                    }}>
                        {task.description}
                    </p>
                )}

                <div className="task-meta">
                    {task.priority && (
                        <span className={`priority-badge ${priorityColors[task.priority]}`}>
                            <Flag size={10} style={{ marginRight: 4 }} />
                            {task.priority}
                        </span>
                    )}

                    {task.dueDate && (
                        <span className="task-meta-item">
                            <Calendar size={14} />
                            {format(new Date(task.dueDate), 'MMM d, yyyy')}
                        </span>
                    )}

                    {task.category && (
                        <span className="tag">
                            <Tag size={10} style={{ marginRight: 4 }} />
                            {task.category}
                        </span>
                    )}

                    {Array.isArray(task.tags) && task.tags.length > 0 && (
                        task.tags.slice(0, 2).map(tag => (
                            <span key={tag} className="tag">{tag}</span>
                        ))
                    )}
                </div>
            </div>

            <div className="task-actions" style={{ opacity: isHovered ? 1 : 0 }}>
                <button
                    className="btn btn-ghost btn-icon btn-sm"
                    onClick={() => onEdit(task)}
                    aria-label="Edit task"
                >
                    <Edit2 size={16} />
                </button>
                <button
                    className="btn btn-ghost btn-icon btn-sm"
                    onClick={() => onDelete(task.id)}
                    aria-label="Delete task"
                    style={{ color: 'var(--error)' }}
                >
                    <Trash2 size={16} />
                </button>
            </div>
        </div>
    );
};

export default TaskCard;
