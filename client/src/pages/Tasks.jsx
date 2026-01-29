import { useState, useEffect, useCallback } from 'react';
import { Plus, ClipboardList } from 'lucide-react';
import { useTask } from '../contexts/TaskContext';
import TaskCard from '../components/tasks/TaskCard';
import TaskForm from '../components/tasks/TaskForm';
import TaskFilters from '../components/tasks/TaskFilters';
import Modal from '../components/common/Modal';
import Loader from '../components/common/Loader';

const Tasks = () => {
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [filters, setFilters] = useState({
        search: '',
        status: '',
        priority: '',
        planningType: '',
        sortBy: 'createdAt'
    });

    const {
        tasks,
        loading,
        pagination,
        fetchTasks,
        createTask,
        updateTask,
        deleteTask,
        updateTaskStatus
    } = useTask();

    const loadTasks = useCallback(() => {
        const params = {};
        if (filters.search) params.search = filters.search;
        if (filters.status) params.status = filters.status;
        if (filters.priority) params.priority = filters.priority;
        if (filters.planningType) params.planningType = filters.planningType;
        if (filters.sortBy) params.sortBy = filters.sortBy;

        fetchTasks(params);
    }, [filters, fetchTasks]);

    useEffect(() => {
        const debounce = setTimeout(loadTasks, 500);
        return () => clearTimeout(debounce);
    }, [loadTasks]);

    const handleCreateTask = async (taskData) => {
        const result = await createTask(taskData);
        if (result.success) {
            setShowTaskModal(false);
        }
    };

    const handleUpdateTask = async (taskData) => {
        if (!editingTask) return;
        const result = await updateTask(editingTask.id, taskData);
        if (result.success) {
            setEditingTask(null);
            setShowTaskModal(false);
        }
    };

    const handleToggleStatus = async (id, status) => {
        await updateTaskStatus(id, status);
    };

    const handleEdit = (task) => {
        setEditingTask(task);
        setShowTaskModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this task?')) {
            await deleteTask(id);
        }
    };

    const handleCloseModal = () => {
        setShowTaskModal(false);
        setEditingTask(null);
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Tasks</h1>
                    <p className="page-subtitle">
                        Manage all your tasks in one place. {pagination.total} total tasks.
                    </p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowTaskModal(true)}>
                    <Plus size={20} />
                    Add Task
                </button>
            </div>

            <TaskFilters filters={filters} onChange={setFilters} />

            {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-2xl)' }}>
                    <Loader size="lg" />
                </div>
            ) : tasks.length === 0 ? (
                <div className="empty-state">
                    <ClipboardList className="empty-state-icon" />
                    <h3 className="empty-state-title">No tasks found</h3>
                    <p className="empty-state-text">
                        {filters.search || filters.status || filters.priority
                            ? 'Try adjusting your filters to find what you\'re looking for.'
                            : 'Get started by creating your first task!'}
                    </p>
                    {!filters.search && !filters.status && !filters.priority && (
                        <button
                            className="btn btn-primary"
                            style={{ marginTop: 'var(--space-lg)' }}
                            onClick={() => setShowTaskModal(true)}
                        >
                            <Plus size={20} />
                            Create Task
                        </button>
                    )}
                </div>
            ) : (
                <div className="task-list">
                    {tasks.map(task => (
                        <TaskCard
                            key={task.id}
                            task={task}
                            onToggleStatus={handleToggleStatus}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            )}

            {/* Pagination */}
            {pagination.pages > 1 && (
                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: 'var(--space-sm)',
                    marginTop: 'var(--space-xl)'
                }}>
                    {Array.from({ length: pagination.pages }, (_, i) => (
                        <button
                            key={i + 1}
                            className={`btn ${pagination.page === i + 1 ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                            onClick={() => fetchTasks({ ...filters, page: i + 1 })}
                        >
                            {i + 1}
                        </button>
                    ))}
                </div>
            )}

            {/* Task Modal */}
            <Modal
                isOpen={showTaskModal}
                onClose={handleCloseModal}
                title={editingTask ? 'Edit Task' : 'Create New Task'}
            >
                <TaskForm
                    task={editingTask}
                    onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
                    onCancel={handleCloseModal}
                />
            </Modal>
        </div>
    );
};

export default Tasks;
