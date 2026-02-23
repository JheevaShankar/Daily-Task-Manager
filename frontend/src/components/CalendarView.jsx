import { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { motion, AnimatePresence } from 'framer-motion';
import { useTask } from '../context/TaskContext';
import toast from 'react-hot-toast';

const CalendarView = () => {
  const { tasks, updateTask } = useTask();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [tasksForDate, setTasksForDate] = useState([]);

  useEffect(() => {
    filterTasksForDate(selectedDate);
  }, [selectedDate, tasks]);

  const filterTasksForDate = (date) => {
    const filtered = tasks.filter((task) => {
      const taskDate = new Date(task.dueDate);
      return (
        taskDate.getDate() === date.getDate() &&
        taskDate.getMonth() === date.getMonth() &&
        taskDate.getFullYear() === date.getFullYear()
      );
    });
    setTasksForDate(filtered);
  };

  const getTileContent = ({ date, view }) => {
    if (view === 'month') {
      const tasksOnDate = tasks.filter((task) => {
        const taskDate = new Date(task.dueDate);
        return (
          taskDate.getDate() === date.getDate() &&
          taskDate.getMonth() === date.getMonth() &&
          taskDate.getFullYear() === date.getFullYear()
        );
      });

      if (tasksOnDate.length > 0) {
        return (
          <div className="flex gap-1 justify-center mt-1">
            {tasksOnDate.slice(0, 3).map((task, index) => (
              <div
                key={task._id}
                className={`w-1.5 h-1.5 rounded-full ${
                  task.priority === 'High'
                    ? 'bg-red-500'
                    : task.priority === 'Medium'
                    ? 'bg-yellow-500'
                    : 'bg-green-500'
                }`}
              />
            ))}
            {tasksOnDate.length > 3 && (
              <span className="text-xs text-slate-400">+{tasksOnDate.length - 3}</span>
            )}
          </div>
        );
      }
    }
    return null;
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High':
        return 'bg-red-500/20 border-red-500/30';
      case 'Medium':
        return 'bg-yellow-400/20 border-yellow-400/30';
      case 'Low':
        return 'bg-green-500/20 border-green-500/30';
      default:
        return 'bg-slate-700 border-slate-600';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
        return 'text-green-400';
      case 'In Progress':
        return 'text-sky-400';
      case 'Pending':
        return 'text-slate-400';
      default:
        return 'text-slate-400';
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await updateTask(taskId, { status: newStatus });
      toast.success('Task status updated');
    } catch (error) {
      toast.error('Failed to update task status');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Calendar */}
      <div className="lg:col-span-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-800 border border-slate-700 rounded-2xl shadow-sm p-6"
        >
          <h2 className="text-2xl font-bold mb-4 text-white">
            Task Calendar
          </h2>
          <div className="calendar-container">
            <Calendar
              onChange={setSelectedDate}
              value={selectedDate}
              tileContent={getTileContent}
              className="w-full border-none rounded-lg bg-slate-800 text-white"
            />
          </div>
          <div className="mt-4 flex gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-slate-400">High Priority</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <span className="text-slate-400">Medium Priority</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-slate-400">Low Priority</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Tasks for Selected Date */}
      <div className="lg:col-span-1">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-slate-800 border border-slate-700 rounded-2xl shadow-sm p-6"
        >
          <h3 className="text-lg font-semibold mb-4 text-white">
            Tasks on {selectedDate.toLocaleDateString()}
          </h3>
          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            <AnimatePresence>
              {tasksForDate.length === 0 ? (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center text-slate-400 py-8"
                >
                  No tasks for this date
                </motion.p>
              ) : (
                tasksForDate.map((task, index) => (
                  <motion.div
                    key={task._id}
                    initial={{ opacity: 0, y: 20, rotateX: -15 }}
                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                    exit={{ opacity: 0, y: -20, rotateX: 15 }}
                    transition={{ 
                      delay: index * 0.1,
                      type: "spring",
                      stiffness: 100
                    }}
                    whileHover={{ 
                      y: -5, 
                      scale: 1.02,
                      rotateY: 5,
                      transition: { duration: 0.3 }
                    }}
                    className={`p-4 rounded-lg border-2 ${getPriorityColor(task.priority)} 
                               shadow-sm hover:shadow-md transition-all duration-200`}
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-white">
                        {task.title}
                      </h4>
                      <span className={`text-xs font-medium ${getStatusColor(task.status)}`}>
                        {task.status}
                      </span>
                    </div>
                    {task.description && (
                      <p className="text-sm text-slate-400 mb-2">
                        {task.description}
                      </p>
                    )}
                    <div className="flex gap-2 flex-wrap">
                      {task.tags.map((tag, i) => (
                        <span
                          key={i}
                          className="text-xs px-2 py-1 bg-slate-700 rounded text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 flex gap-2">
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task._id, e.target.value)}
                        className="text-xs px-2 py-1 border border-slate-600 rounded bg-slate-700 text-slate-200"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CalendarView;
