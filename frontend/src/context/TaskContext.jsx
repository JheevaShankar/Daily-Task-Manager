import { createContext, useState, useContext, useEffect } from 'react';
import { tasksAPI } from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';
import { useSocket } from './SocketContext';

const TaskContext = createContext(null);

export const useTask = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTask must be used within a TaskProvider');
  }
  return context;
};

export const TaskProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { emitTaskCreated, emitTaskUpdate, emitTaskDeleted } = useSocket();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    overdueTasks: 0,
  });
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all',
    priority: 'all',
    search: '',
    sortBy: 'createdAt',
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalTasks: 0,
  });

  // Fetch tasks when filters change or user logs in
  useEffect(() => {
    if (isAuthenticated) {
      fetchTasks();
      fetchStats();
    }
  }, [isAuthenticated, filters]);

  const fetchTasks = async (page = 1) => {
    setLoading(true);
    try {
      const response = await tasksAPI.getTasks({
        ...filters,
        page,
        limit: 10,
      });
      setTasks(response.data.data);
      setPagination(response.data.pagination || {
        currentPage: 1,
        totalPages: 1,
        totalTasks: 0,
      });
    } catch (error) {
      console.error('Error fetching tasks:', error);
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await tasksAPI.getStats();
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const createTask = async (taskData) => {
    try {
      const response = await tasksAPI.createTask(taskData);
      const newTask = response.data.data;
      setTasks([newTask, ...tasks]);
      fetchStats();
      
      // Emit socket event for real-time updates
      if (emitTaskCreated) {
        emitTaskCreated(newTask);
      }
      
      toast.success('Task created successfully!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create task';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const updateTask = async (id, taskData) => {
    try {
      const response = await tasksAPI.updateTask(id, taskData);
      const updatedTask = response.data.data;
      setTasks(tasks.map((task) => (task._id === id ? updatedTask : task)));
      fetchStats();
      
      // Emit socket event for real-time updates
      if (emitTaskUpdate) {
        emitTaskUpdate(updatedTask);
      }
      
      toast.success('Task updated successfully!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update task';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const deleteTask = async (id) => {
    try {
      const taskToDelete = tasks.find(task => task._id === id);
      await tasksAPI.deleteTask(id);
      setTasks(tasks.filter((task) => task._id !== id));
      fetchStats();
      
      // Emit socket event for real-time updates
      if (emitTaskDeleted && taskToDelete) {
        emitTaskDeleted(taskToDelete.title);
      }
      
      toast.success('Task deleted successfully!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete task';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const reorderTasks = async (reorderedTasks) => {
    const oldTasks = [...tasks];
    setTasks(reorderedTasks);
    
    try {
      const tasksToUpdate = reorderedTasks.map((task, index) => ({
        id: task._id,
        order: index,
      }));
      await tasksAPI.reorderTasks({ tasks: tasksToUpdate });
    } catch (error) {
      setTasks(oldTasks);
      toast.error('Failed to reorder tasks');
    }
  };

  const updateFilters = (newFilters) => {
    setFilters({ ...filters, ...newFilters });
  };

  const value = {
    tasks,
    stats,
    loading,
    filters,
    pagination,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    reorderTasks,
    updateFilters,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
};
