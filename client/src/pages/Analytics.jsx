import { useState, useEffect } from 'react';
import {
    TrendingUp,
    TrendingDown,
    Target,
    Clock,
    CheckCircle2,
    BarChart3
} from 'lucide-react';
import {
    AreaChart,
    Area,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend
} from 'recharts';
import { analyticsApi } from '../services/api';
import Loader from '../components/common/Loader';

const Analytics = () => {
    const [stats, setStats] = useState(null);
    const [trends, setTrends] = useState(null);
    const [score, setScore] = useState(null);
    const [loading, setLoading] = useState(true);
    const [trendPeriod, setTrendPeriod] = useState('week');

    useEffect(() => {
        loadAnalytics();
    }, []);

    useEffect(() => {
        loadTrends();
    }, [trendPeriod]);

    const loadAnalytics = async () => {
        try {
            setLoading(true);
            const [summaryRes, trendsRes, scoreRes] = await Promise.all([
                analyticsApi.getSummary(),
                analyticsApi.getTrends('week'),
                analyticsApi.getScore()
            ]);
            setStats(summaryRes.data.data);
            setTrends(trendsRes.data.data);
            setScore(scoreRes.data.data);
        } catch (error) {
            console.error('Failed to load analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadTrends = async () => {
        try {
            const res = await analyticsApi.getTrends(trendPeriod);
            setTrends(res.data.data);
        } catch (error) {
            console.error('Failed to load trends:', error);
        }
    };

    if (loading) {
        return <Loader fullPage />;
    }

    const priorityData = [
        { name: 'Urgent', value: stats?.tasksByPriority?.urgent || 0, color: '#ef4444' },
        { name: 'High', value: stats?.tasksByPriority?.high || 0, color: '#f97316' },
        { name: 'Medium', value: stats?.tasksByPriority?.medium || 0, color: '#eab308' },
        { name: 'Low', value: stats?.tasksByPriority?.low || 0, color: '#22c55e' }
    ].filter(item => item.value > 0);

    const statusData = [
        { name: 'Pending', value: stats?.tasksByStatus?.pending || 0, color: '#64748b' },
        { name: 'In Progress', value: stats?.tasksByStatus?.['in-progress'] || 0, color: '#3b82f6' },
        { name: 'Completed', value: stats?.tasksByStatus?.completed || 0, color: '#10b981' }
    ].filter(item => item.value > 0);

    const getScoreColor = (score) => {
        if (score >= 80) return 'var(--success)';
        if (score >= 60) return 'var(--accent-primary)';
        if (score >= 40) return 'var(--warning)';
        return 'var(--error)';
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Analytics</h1>
                    <p className="page-subtitle">
                        Track your productivity and performance over time.
                    </p>
                </div>
            </div>

            {/* Productivity Score Card */}
            <div className="card" style={{ marginBottom: 'var(--space-lg)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xl)' }}>
                    <div style={{
                        width: 140,
                        height: 140,
                        borderRadius: 'var(--radius-full)',
                        background: `conic-gradient(${getScoreColor(score?.score || 0)} ${(score?.score || 0) * 3.6}deg, var(--bg-tertiary) 0deg)`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative'
                    }}>
                        <div style={{
                            width: 110,
                            height: 110,
                            borderRadius: 'var(--radius-full)',
                            background: 'var(--bg-card)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexDirection: 'column'
                        }}>
                            <span style={{
                                fontSize: '2.5rem',
                                fontWeight: 700,
                                color: getScoreColor(score?.score || 0)
                            }}>
                                {score?.score || 0}
                            </span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                Score
                            </span>
                        </div>
                    </div>

                    <div style={{ flex: 1 }}>
                        <h3 style={{ marginBottom: 'var(--space-md)' }}>Productivity Score</h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-md)' }}>
                            Based on your task completion and on-time delivery over the last 30 days.
                        </p>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-lg)' }}>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', marginBottom: 4 }}>
                                    <CheckCircle2 size={16} style={{ color: 'var(--success)' }} />
                                    <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Completion Rate</span>
                                </div>
                                <span style={{ fontSize: '1.5rem', fontWeight: 600 }}>{score?.completionRate || 0}%</span>
                            </div>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', marginBottom: 4 }}>
                                    <Clock size={16} style={{ color: 'var(--accent-primary)' }} />
                                    <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>On-Time Rate</span>
                                </div>
                                <span style={{ fontSize: '1.5rem', fontWeight: 600 }}>{score?.onTimeRate || 0}%</span>
                            </div>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', marginBottom: 4 }}>
                                    <Target size={16} style={{ color: 'var(--warning)' }} />
                                    <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Total Completed</span>
                                </div>
                                <span style={{ fontSize: '1.5rem', fontWeight: 600 }}>{score?.completedTasks || 0}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-lg)', marginBottom: 'var(--space-lg)' }}>
                {/* Completion Trend */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Completion Trend</h3>
                        <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                            {['week', 'month', 'year'].map(period => (
                                <button
                                    key={period}
                                    className={`btn btn-sm ${trendPeriod === period ? 'btn-primary' : 'btn-secondary'}`}
                                    onClick={() => setTrendPeriod(period)}
                                >
                                    {period.charAt(0).toUpperCase() + period.slice(1)}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div style={{ height: 300 }}>
                        {trends?.completionTrend && trends.completionTrend.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={trends.completionTrend}>
                                    <defs>
                                        <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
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
                                            return trendPeriod === 'year'
                                                ? date.toLocaleDateString('en-US', { month: 'short' })
                                                : date.toLocaleDateString('en-US', { weekday: 'short' });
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
                                        fill="url(#colorTrend)"
                                        strokeWidth={2}
                                        name="Tasks Completed"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="empty-state">
                                <BarChart3 size={48} style={{ color: 'var(--text-muted)', opacity: 0.5 }} />
                                <p style={{ color: 'var(--text-muted)' }}>No data available for this period</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Priority Distribution */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Tasks by Priority</h3>
                    </div>
                    <div style={{ height: 300 }}>
                        {priorityData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={priorityData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {priorityData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{
                                            background: 'var(--bg-secondary)',
                                            border: '1px solid var(--border-color)',
                                            borderRadius: 'var(--radius-md)'
                                        }}
                                    />
                                    <Legend
                                        verticalAlign="bottom"
                                        formatter={(value) => <span style={{ color: 'var(--text-secondary)' }}>{value}</span>}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="empty-state">
                                <p style={{ color: 'var(--text-muted)' }}>No tasks to display</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Bottom Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
                {/* Status Distribution */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Tasks by Status</h3>
                    </div>
                    <div style={{ height: 250 }}>
                        {statusData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={statusData} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                                    <XAxis type="number" stroke="var(--text-muted)" fontSize={12} />
                                    <YAxis dataKey="name" type="category" stroke="var(--text-muted)" fontSize={12} width={80} />
                                    <Tooltip
                                        contentStyle={{
                                            background: 'var(--bg-secondary)',
                                            border: '1px solid var(--border-color)',
                                            borderRadius: 'var(--radius-md)'
                                        }}
                                    />
                                    <Bar dataKey="value" name="Tasks" radius={[0, 4, 4, 0]}>
                                        {statusData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="empty-state">
                                <p style={{ color: 'var(--text-muted)' }}>No tasks to display</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Top Categories */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Top Categories</h3>
                    </div>
                    <div style={{ padding: 'var(--space-md) 0' }}>
                        {stats?.tasksByCategory && stats.tasksByCategory.length > 0 ? (
                            stats.tasksByCategory.map((cat, index) => (
                                <div
                                    key={cat.category || index}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: 'var(--space-md) 0',
                                        borderBottom: index < stats.tasksByCategory.length - 1 ? '1px solid var(--divider)' : 'none'
                                    }}
                                >
                                    <span style={{ color: 'var(--text-primary)' }}>{cat.category || 'Uncategorized'}</span>
                                    <span style={{
                                        background: 'var(--accent-gradient)',
                                        WebkitBackgroundClip: 'text',
                                        WebkitTextFillColor: 'transparent',
                                        fontWeight: 600
                                    }}>
                                        {cat.count} tasks
                                    </span>
                                </div>
                            ))
                        ) : (
                            <div className="empty-state" style={{ padding: 'var(--space-lg)' }}>
                                <p style={{ color: 'var(--text-muted)' }}>No categories yet. Add categories to your tasks!</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Analytics;
