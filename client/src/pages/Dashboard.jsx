import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    CheckCircle2,
    Clock,
    AlertTriangle,
    Target,
    TrendingUp,
    Plus,
    ArrowRight
} from 'lucide-react';
import { analyticsApi } from '../services/api';
import { useTask } from '../contexts/TaskContext';
import TaskCard from '../components/tasks/TaskCard';
import Modal from '../components/common/Modal';
import TaskForm from '../components/tasks/TaskForm';
import Loader from '../components/common/Loader';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [trends, setTrends] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showTaskModal, setShowTaskModal] = useState(false);

    const { tasks, fetchTodaysTasks, createTask, updateTaskStatus, deleteTask } = useTask();

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            setLoading(true);
            const [summaryRes, trendsRes] = await Promise.all([
                analyticsApi.getSummary(),
                analyticsApi.getTrends('week')
            ]);
            setStats(summaryRes.data.data);
            setTrends(trendsRes.data.data);
            await fetchTodaysTasks();
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTask = async (taskData) => {
        const result = await createTask(taskData);
        if (result.success) {
            setShowTaskModal(false);
            loadDashboardData();
        }
    };

    const handleToggleStatus = async (id, status) => {
        await updateTaskStatus(id, status);
        loadDashboardData();
    };

    const handleDeleteTask = async (id) => {
        if (window.confirm('Are you sure you want to delete this task?')) {
            await deleteTask(id);
            loadDashboardData();
        }
    };

    if (loading) {
        return <Loader fullPage />;
    }

    const statCards = [
        {
            icon: CheckCircle2,
            label: 'Completed Today',
            value: stats?.completedToday || 0,
            color: 'var(--success)'
        },
        {
            icon: Clock,
            label: 'Pending Tasks',
            value: stats?.pendingTasks || 0,
            color: 'var(--warning)'
        },
        {
            icon: AlertTriangle,
            label: 'Overdue',
            value: stats?.overdueTasks || 0,
            color: 'var(--error)'
        },
        {
            icon: Target,
            label: 'Active Cycles',
            value: stats?.activeCycles || 0,
            color: 'var(--accent-primary)'
        }
    ];

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Dashboard</h1>
                    <p className="page-subtitle">Welcome back! Here's your productivity overview.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowTaskModal(true)}>
                    <Plus size={20} />
                    Add Task
                </button>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
                {statCards.map((stat, index) => (
                    <div key={index} className="stat-card">
                        <div
                            className="stat-icon"
                            style={{ background: stat.color }}
                        >
                            <stat.icon size={24} />
                        </div>
                        <div className="stat-content">
                            <h3>{stat.label}</h3>
                            <p className="stat-value">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Main Content Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
                {/* Today's Tasks */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Today's Tasks</h3>
                        <Link
                            to="/tasks"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 4,
                                fontSize: '0.875rem'
                            }}
                        >
                            View all <ArrowRight size={16} />
                        </Link>
                    </div>
                    <div className="task-list">
                        {tasks.length === 0 ? (
                            <div className="empty-state" style={{ padding: 'var(--space-lg)' }}>
                                <CheckCircle2 size={48} style={{ color: 'var(--text-muted)', opacity: 0.5 }} />
                                <p style={{ color: 'var(--text-muted)', marginTop: 'var(--space-md)' }}>
                                    No tasks for today. Great job or time to add some!
                                </p>
                            </div>
                        ) : (
                            tasks.slice(0, 5).map(task => (
                                <TaskCard
                                    key={task.id}
                                    task={task}
                                    onToggleStatus={handleToggleStatus}
                                    onEdit={() => { }}
                                    onDelete={handleDeleteTask}
                                />
                            ))
                        )}
                    </div>
                </div>

                {/* Completion Trend */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Weekly Progress</h3>
                        <TrendingUp size={20} style={{ color: 'var(--accent-primary)' }} />
                    </div>
                    <div style={{ height: 280 }}>
                        {trends?.completionTrend && trends.completionTrend.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={trends.completionTrend}>
                                    <defs>
                                        <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#667eea" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#667eea" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                                    <XAxis
                                        dataKey="date"
                                        stroke="var(--text-muted)"
                                        fontSize={12}
                                        tickFormatter={(value) => {
                                            const date = new Date(value);
                                            return date.toLocaleDateString('en-US', { weekday: 'short' });
                                        }}
                                    />
                                    <YAxis stroke="var(--text-muted)" fontSize={12} />
                                    <Tooltip
                                        contentStyle={{
                                            background: 'var(--bg-secondary)',
                                            border: '1px solid var(--border-color)',
                                            borderRadius: 'var(--radius-md)'
                                        }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="count"
                                        stroke="#667eea"
                                        fill="url(#colorCompleted)"
                                        strokeWidth={2}
                                        name="Completed"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="empty-state">
                                <p style={{ color: 'var(--text-muted)' }}>
                                    Complete some tasks to see your progress!
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Quick Stats Row */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 'var(--space-md)',
                marginTop: 'var(--space-lg)'
            }}>
                <div className="card" style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--success)' }}>
                        {stats?.completedThisWeek || 0}
                    </p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                        Completed This Week
                    </p>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
                        {stats?.completedThisMonth || 0}
                    </p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                        Completed This Month
                    </p>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--warning)' }}>
                        {stats?.tasksByPriority?.high || 0}
                    </p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                        High Priority Tasks
                    </p>
                </div>
                <div className="card" style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--error)' }}>
                        {stats?.tasksByPriority?.urgent || 0}
                    </p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                        Urgent Tasks
                    </p>
                </div>
            </div>

            {/* Task Modal */}
            <Modal
                isOpen={showTaskModal}
                onClose={() => setShowTaskModal(false)}
                title="Create New Task"
            >
                <TaskForm
                    onSubmit={handleCreateTask}
                    onCancel={() => setShowTaskModal(false)}
                />
            </Modal>
        </div>
    );
};

export default Dashboard;
