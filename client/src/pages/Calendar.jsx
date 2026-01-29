import { useState, useEffect } from 'react';
import {
    ChevronLeft,
    ChevronRight,
    Plus,
    Calendar as CalendarIcon
} from 'lucide-react';
import {
    format,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    addMonths,
    subMonths,
    eachDayOfInterval,
    isSameMonth,
    isSameDay,
    isToday
} from 'date-fns';
import { useTask } from '../contexts/TaskContext';
import Modal from '../components/common/Modal';
import TaskForm from '../components/tasks/TaskForm';
import Loader from '../components/common/Loader';

const Calendar = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [calendarTasks, setCalendarTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(null);
    const [showTaskModal, setShowTaskModal] = useState(false);

    const { fetchTasksByMonth, createTask } = useTask();

    useEffect(() => {
        loadCalendarTasks();
    }, [currentDate]);

    const loadCalendarTasks = async () => {
        setLoading(true);
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth() + 1;
        const tasks = await fetchTasksByMonth(year, month);
        setCalendarTasks(Array.isArray(tasks) ? tasks : []);
        setLoading(false);
    };

    const navigateMonth = (direction) => {
        setCurrentDate(direction === 'prev'
            ? subMonths(currentDate, 1)
            : addMonths(currentDate, 1)
        );
    };

    const goToToday = () => {
        setCurrentDate(new Date());
    };

    const handleDayClick = (day) => {
        setSelectedDate(day);
        setShowTaskModal(true);
    };

    const handleCreateTask = async (taskData) => {
        const result = await createTask({
            ...taskData,
            dueDate: selectedDate
        });
        if (result.success) {
            setShowTaskModal(false);
            loadCalendarTasks();
        }
    };

    // Generate calendar days
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const calendarStart = startOfWeek(monthStart);
    const calendarEnd = endOfWeek(monthEnd);

    const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

    const getTasksForDay = (day) => {
        return calendarTasks.filter(task =>
            task.dueDate && isSameDay(new Date(task.dueDate), day)
        );
    };

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Calendar</h1>
                    <p className="page-subtitle">
                        View and manage your tasks by date.
                    </p>
                </div>
            </div>

            {/* Calendar Navigation */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 'var(--space-lg)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                    <button
                        className="btn btn-secondary btn-icon"
                        onClick={() => navigateMonth('prev')}
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <h2 style={{ minWidth: 200, textAlign: 'center' }}>
                        {format(currentDate, 'MMMM yyyy')}
                    </h2>
                    <button
                        className="btn btn-secondary btn-icon"
                        onClick={() => navigateMonth('next')}
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
                <button className="btn btn-secondary" onClick={goToToday}>
                    <CalendarIcon size={18} />
                    Today
                </button>
            </div>

            {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-2xl)' }}>
                    <Loader size="lg" />
                </div>
            ) : (
                <div className="calendar-grid">
                    {/* Week day headers */}
                    {weekDays.map(day => (
                        <div key={day} className="calendar-header">
                            {day}
                        </div>
                    ))}

                    {/* Calendar days */}
                    {days.map(day => {
                        const dayTasks = getTasksForDay(day);
                        const isCurrentMonth = isSameMonth(day, currentDate);
                        const isTodayDate = isToday(day);

                        return (
                            <div
                                key={day.toISOString()}
                                className={`calendar-day ${isTodayDate ? 'today' : ''} ${!isCurrentMonth ? 'other-month' : ''}`}
                                onClick={() => handleDayClick(day)}
                            >
                                <div className={`calendar-day-number ${isTodayDate ? '' : ''}`}>
                                    {isTodayDate ? (
                                        <span style={{
                                            width: 28,
                                            height: 28,
                                            background: 'var(--accent-gradient)',
                                            color: 'white',
                                            borderRadius: 'var(--radius-full)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}>
                                            {format(day, 'd')}
                                        </span>
                                    ) : (
                                        format(day, 'd')
                                    )}
                                </div>
                                <div className="calendar-tasks">
                                    {dayTasks.slice(0, 3).map((task, index) => (
                                        <div
                                            key={task.id}
                                            className="calendar-task-dot"
                                            style={{
                                                background: task.status === 'completed'
                                                    ? 'var(--success)'
                                                    : task.priority === 'urgent'
                                                        ? 'var(--error)'
                                                        : task.priority === 'high'
                                                            ? 'var(--warning)'
                                                            : 'var(--accent-primary)'
                                            }}
                                            title={task.title}
                                        />
                                    ))}
                                    {dayTasks.length > 3 && (
                                        <span style={{
                                            fontSize: '0.625rem',
                                            color: 'var(--text-muted)'
                                        }}>
                                            +{dayTasks.length - 3} more
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Task Modal */}
            <Modal
                isOpen={showTaskModal}
                onClose={() => setShowTaskModal(false)}
                title={`Add Task for ${selectedDate ? format(selectedDate, 'MMMM d, yyyy') : ''}`}
            >
                <TaskForm
                    task={{ dueDate: selectedDate }}
                    onSubmit={handleCreateTask}
                    onCancel={() => setShowTaskModal(false)}
                />
            </Modal>
        </div>
    );
};

export default Calendar;
