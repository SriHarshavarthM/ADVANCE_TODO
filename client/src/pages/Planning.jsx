import { useState, useEffect } from 'react';
import { Plus, Target, Calendar, CheckCircle2, Play, Pause, Trash2 } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { cyclesApi } from '../services/api';
import Modal from '../components/common/Modal';
import Loader from '../components/common/Loader';

const Planning = () => {
    const [cycles, setCycles] = useState([]);
    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        startDate: '',
        cycleType: 'weekly',
        totalUnits: 52
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [cyclesRes, templatesRes] = await Promise.all([
                cyclesApi.getAll(),
                cyclesApi.getTemplates()
            ]);
            setCycles(cyclesRes.data.data);
            setTemplates(templatesRes.data.data);
        } catch (error) {
            console.error('Failed to load planning data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleTemplateSelect = (template) => {
        setSelectedTemplate(template);
        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + template.durationDays);

        setFormData({
            name: template.name,
            description: template.description,
            startDate: format(startDate, 'yyyy-MM-dd'),
            cycleType: template.cycleType,
            totalUnits: template.totalUnits
        });
        setShowCreateModal(true);
    };

    const handleCreateCycle = async (e) => {
        e.preventDefault();
        try {
            const endDate = new Date(formData.startDate);
            if (formData.cycleType === 'weekly') {
                endDate.setDate(endDate.getDate() + (formData.totalUnits * 7));
            } else {
                endDate.setDate(endDate.getDate() + formData.totalUnits);
            }

            await cyclesApi.create({
                ...formData,
                endDate
            });
            setShowCreateModal(false);
            setFormData({
                name: '',
                description: '',
                startDate: '',
                cycleType: 'weekly',
                totalUnits: 52
            });
            loadData();
        } catch (error) {
            console.error('Failed to create cycle:', error);
        }
    };

    const handleUpdateProgress = async (cycleId, unitNumber, completed) => {
        try {
            await cyclesApi.updateProgress(cycleId, { unitNumber, completed });
            loadData();
        } catch (error) {
            console.error('Failed to update progress:', error);
        }
    };

    const handleDeleteCycle = async (id) => {
        if (window.confirm('Are you sure you want to delete this planning cycle?')) {
            try {
                await cyclesApi.delete(id);
                loadData();
            } catch (error) {
                console.error('Failed to delete cycle:', error);
            }
        }
    };

    const handleUpdateStatus = async (id, status) => {
        try {
            await cyclesApi.update(id, { status });
            loadData();
        } catch (error) {
            console.error('Failed to update status:', error);
        }
    };

    if (loading) {
        return <Loader fullPage />;
    }

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Planning Cycles</h1>
                    <p className="page-subtitle">
                        Track your long-term goals with structured planning cycles.
                    </p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
                    <Plus size={20} />
                    New Cycle
                </button>
            </div>

            {/* Templates Section */}
            <div style={{ marginBottom: 'var(--space-xl)' }}>
                <h3 style={{ marginBottom: 'var(--space-md)' }}>Quick Start Templates</h3>
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                    gap: 'var(--space-md)'
                }}>
                    {templates.map((template, index) => (
                        <div
                            key={index}
                            className="card"
                            style={{ cursor: 'pointer' }}
                            onClick={() => handleTemplateSelect(template)}
                        >
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 'var(--space-md)',
                                marginBottom: 'var(--space-sm)'
                            }}>
                                <div style={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: 'var(--radius-md)',
                                    background: 'var(--accent-gradient)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <Target size={20} color="white" />
                                </div>
                                <h4>{template.name}</h4>
                            </div>
                            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                {template.description}
                            </p>
                            <div style={{
                                display: 'flex',
                                gap: 'var(--space-md)',
                                marginTop: 'var(--space-md)',
                                fontSize: '0.75rem',
                                color: 'var(--text-secondary)'
                            }}>
                                <span>{template.totalUnits} {template.cycleType === 'weekly' ? 'weeks' : 'days'}</span>
                                <span>•</span>
                                <span>{template.durationDays} days</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Active Cycles */}
            <h3 style={{ marginBottom: 'var(--space-md)' }}>Your Cycles</h3>

            {cycles.length === 0 ? (
                <div className="empty-state">
                    <Target size={64} style={{ color: 'var(--text-muted)', opacity: 0.5 }} />
                    <h3 className="empty-state-title">No planning cycles yet</h3>
                    <p className="empty-state-text">
                        Start a new cycle to track your long-term goals and build lasting habits.
                    </p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                    {cycles.map(cycle => {
                        const completedUnits = Array.isArray(cycle.progress) ? cycle.progress.filter(p => p.completed).length : 0;
                        const percentage = Math.round((completedUnits / cycle.totalUnits) * 100);
                        const daysRemaining = differenceInDays(new Date(cycle.endDate), new Date());

                        return (
                            <div key={cycle.id} className="card">
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'flex-start',
                                    marginBottom: 'var(--space-md)'
                                }}>
                                    <div>
                                        <h3 style={{ marginBottom: 'var(--space-xs)' }}>{cycle.name}</h3>
                                        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                            {cycle.description}
                                        </p>
                                    </div>
                                    <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                                        {cycle.status === 'active' ? (
                                            <button
                                                className="btn btn-ghost btn-icon btn-sm"
                                                onClick={() => handleUpdateStatus(cycle.id, 'paused')}
                                                title="Pause"
                                            >
                                                <Pause size={16} />
                                            </button>
                                        ) : cycle.status === 'paused' ? (
                                            <button
                                                className="btn btn-ghost btn-icon btn-sm"
                                                onClick={() => handleUpdateStatus(cycle.id, 'active')}
                                                title="Resume"
                                            >
                                                <Play size={16} />
                                            </button>
                                        ) : null}
                                        <button
                                            className="btn btn-ghost btn-icon btn-sm"
                                            onClick={() => handleDeleteCycle(cycle.id)}
                                            style={{ color: 'var(--error)' }}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>

                                <div style={{
                                    display: 'flex',
                                    gap: 'var(--space-lg)',
                                    marginBottom: 'var(--space-md)',
                                    fontSize: '0.875rem',
                                    color: 'var(--text-secondary)'
                                }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                        <Calendar size={14} />
                                        {format(new Date(cycle.startDate), 'MMM d, yyyy')} - {format(new Date(cycle.endDate), 'MMM d, yyyy')}
                                    </span>
                                    <span>•</span>
                                    <span>{daysRemaining > 0 ? `${daysRemaining} days remaining` : 'Completed'}</span>
                                    <span>•</span>
                                    <span style={{
                                        color: cycle.status === 'active'
                                            ? 'var(--success)'
                                            : cycle.status === 'paused'
                                                ? 'var(--warning)'
                                                : 'var(--text-muted)'
                                    }}>
                                        {cycle.status.charAt(0).toUpperCase() + cycle.status.slice(1)}
                                    </span>
                                </div>

                                {/* Progress Bar */}
                                <div style={{ marginBottom: 'var(--space-md)' }}>
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        marginBottom: 'var(--space-xs)',
                                        fontSize: '0.875rem'
                                    }}>
                                        <span>{completedUnits} of {cycle.totalUnits} {cycle.cycleType === 'weekly' ? 'weeks' : 'days'}</span>
                                        <span style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>{percentage}%</span>
                                    </div>
                                    <div style={{
                                        height: 8,
                                        background: 'var(--bg-tertiary)',
                                        borderRadius: 'var(--radius-full)',
                                        overflow: 'hidden'
                                    }}>
                                        <div style={{
                                            height: '100%',
                                            width: `${percentage}%`,
                                            background: 'var(--accent-gradient)',
                                            borderRadius: 'var(--radius-full)',
                                            transition: 'width 0.3s ease'
                                        }} />
                                    </div>
                                </div>

                                {/* Progress Grid */}
                                <div style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 4
                                }}>
                                    {Array.isArray(cycle.progress) && cycle.progress.slice(0, 52).map((unit) => (
                                        <button
                                            key={unit.unitNumber}
                                            onClick={() => handleUpdateProgress(cycle.id, unit.unitNumber, !unit.completed)}
                                            style={{
                                                width: 24,
                                                height: 24,
                                                borderRadius: 'var(--radius-sm)',
                                                border: 'none',
                                                cursor: 'pointer',
                                                background: unit.completed ? 'var(--success)' : 'var(--bg-tertiary)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                transition: 'all 0.2s ease'
                                            }}
                                            title={`${cycle.cycleType === 'weekly' ? 'Week' : 'Day'} ${unit.unitNumber}`}
                                        >
                                            {unit.completed && <CheckCircle2 size={12} color="white" />}
                                        </button>
                                    ))}
                                    {cycle.totalUnits > 52 && (
                                        <span style={{
                                            fontSize: '0.75rem',
                                            color: 'var(--text-muted)',
                                            alignSelf: 'center',
                                            marginLeft: 'var(--space-sm)'
                                        }}>
                                            +{cycle.totalUnits - 52} more
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Create Cycle Modal */}
            <Modal
                isOpen={showCreateModal}
                onClose={() => {
                    setShowCreateModal(false);
                    setSelectedTemplate(null);
                }}
                title="Create Planning Cycle"
            >
                <form onSubmit={handleCreateCycle}>
                    <div className="form-group" style={{ marginBottom: 'var(--space-md)' }}>
                        <label className="form-label">Cycle Name</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="form-input"
                            placeholder="e.g., 52-Week Fitness Challenge"
                            required
                        />
                    </div>

                    <div className="form-group" style={{ marginBottom: 'var(--space-md)' }}>
                        <label className="form-label">Description</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="form-textarea"
                            placeholder="What's your goal for this cycle?"
                            rows={3}
                        />
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: 'var(--space-md)',
                        marginBottom: 'var(--space-md)'
                    }}>
                        <div className="form-group">
                            <label className="form-label">Start Date</label>
                            <input
                                type="date"
                                value={formData.startDate}
                                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                className="form-input"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Cycle Type</label>
                            <select
                                value={formData.cycleType}
                                onChange={(e) => setFormData({ ...formData, cycleType: e.target.value })}
                                className="form-select"
                            >
                                <option value="daily">Daily</option>
                                <option value="weekly">Weekly</option>
                                <option value="monthly">Monthly</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: 'var(--space-lg)' }}>
                        <label className="form-label">
                            Total {formData.cycleType === 'weekly' ? 'Weeks' : formData.cycleType === 'monthly' ? 'Months' : 'Days'}
                        </label>
                        <input
                            type="number"
                            value={formData.totalUnits}
                            onChange={(e) => setFormData({ ...formData, totalUnits: parseInt(e.target.value) || 1 })}
                            className="form-input"
                            min={1}
                            max={365}
                            required
                        />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-md)' }}>
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => setShowCreateModal(false)}
                        >
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                            Create Cycle
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Planning;
