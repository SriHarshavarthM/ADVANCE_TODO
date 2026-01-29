import { createContext, useContext, useState, useCallback } from 'react';
import api from '../services/api';

const TaskContext = createContext(null);

export const useTask = () => {
    const context = useContext(TaskContext);
    if (!context) {
        throw new Error('useTask must be used within a TaskProvider');
    }
    return context;
};

export const TaskProvider = ({ children }) => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [pagination, setPagination] = useState({
        page: 1,
        pages: 1,
        total: 0
    });

    const fetchTasks = useCallback(async (filters = {}) => {
        try {
            setLoading(true);
            setError(null);
            const response = await api.get('/tasks', { params: filters });
            setTasks(response.data.data);
            setPagination({
                page: response.data.page,
                pages: response.data.pages,
                total: response.data.total
            });
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch tasks');
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchTodaysTasks = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await api.get('/tasks/today');
            setTasks(response.data.data);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch today\'s tasks');
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchTasksByMonth = useCallback(async (year, month) => {
        try {
            setLoading(true);
            setError(null);
            const response = await api.get(`/tasks/calendar/${year}/${month}`);
            return response.data.data;
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch calendar tasks');
            return [];
        } finally {
            setLoading(false);
        }
    }, []);

    const createTask = async (taskData) => {
        try {
            setError(null);
            const response = await api.post('/tasks', taskData);
            setTasks(prev => [response.data.data, ...prev]);
            return { success: true, data: response.data.data };
        } catch (err) {
            const message = err.response?.data?.error || 'Failed to create task';
            setError(message);
            return { success: false, error: message };
        }
    };

    const updateTask = async (id, taskData) => {
        try {
            setError(null);
            const response = await api.put(`/tasks/${id}`, taskData);
            setTasks(prev => prev.map(task =>
                task.id === id ? response.data.data : task
            ));
            return { success: true, data: response.data.data };
        } catch (err) {
            const message = err.response?.data?.error || 'Failed to update task';
            setError(message);
            return { success: false, error: message };
        }
    };

    const deleteTask = async (id) => {
        try {
            setError(null);
            await api.delete(`/tasks/${id}`);
            setTasks(prev => prev.filter(task => task.id !== id));
            return { success: true };
        } catch (err) {
            const message = err.response?.data?.error || 'Failed to delete task';
            setError(message);
            return { success: false, error: message };
        }
    };

    const updateTaskStatus = async (id, status) => {
        try {
            setError(null);
            const response = await api.patch(`/tasks/${id}/status`, { status });
            setTasks(prev => prev.map(task =>
                task.id === id ? response.data.data : task
            ));
            return { success: true, data: response.data.data };
        } catch (err) {
            const message = err.response?.data?.error || 'Failed to update task status';
            setError(message);
            return { success: false, error: message };
        }
    };

    const value = {
        tasks,
        loading,
        error,
        pagination,
        fetchTasks,
        fetchTodaysTasks,
        fetchTasksByMonth,
        createTask,
        updateTask,
        deleteTask,
        updateTaskStatus
    };

    return (
        <TaskContext.Provider value={value}>
            {children}
        </TaskContext.Provider>
    );
};

export default TaskContext;
